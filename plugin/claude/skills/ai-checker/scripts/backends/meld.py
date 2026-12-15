"""Local MELD backend (odeveloper/meld, MIT)."""

from __future__ import annotations

from importlib.util import find_spec, module_from_spec, spec_from_file_location
from pathlib import Path
from typing import Any


MODEL_ID = "odeveloper/meld"
REQUIRED_MODULES = ("torch", "transformers", "huggingface_hub")
MELD_RESOURCE_PATH = Path(__file__).resolve().parents[2] / "resources" / "meld.md"


class BackendError(RuntimeError):
    """Base error with a CLI exit code."""

    exit_code: int = 1


class BackendNotInstalledError(BackendError):
    exit_code = 2


class WeightsNotCachedError(BackendError):
    exit_code = 3


def missing_modules() -> list[str]:
    return [name for name in REQUIRED_MODULES if find_spec(name) is None]


def _resolve_device(torch: Any, requested: str) -> str:
    if requested == "auto":
        if torch.cuda.is_available():
            return "cuda"
        mps = getattr(torch.backends, "mps", None)
        if mps is not None and mps.is_available():
            return "mps"
        return "cpu"
    if requested == "cuda":
        if not torch.cuda.is_available():
            raise BackendError("CUDA requested, but torch.cuda.is_available() is False. Try --device cpu.")
        return "cuda"
    if requested == "mps":
        mps = getattr(torch.backends, "mps", None)
        if mps is None or not mps.is_available():
            raise BackendError("MPS requested, but torch.backends.mps.is_available() is False. Try --device cpu.")
        return "mps"
    if requested == "cpu":
        return "cpu"
    raise BackendError(f"Unsupported device {requested!r}; expected cpu, cuda, mps, or auto.")


def resolve_snapshot(model_id: str = MODEL_ID, *, allow_download: bool = False) -> Path:
    missing = missing_modules()
    if missing:
        raise BackendNotInstalledError(
            f"meld backend missing Python packages: {', '.join(missing)}. See {MELD_RESOURCE_PATH}."
        )
    from huggingface_hub import snapshot_download

    try:
        model_dir = snapshot_download(model_id, local_files_only=not allow_download)
    except Exception as exc:
        if not allow_download:
            raise WeightsNotCachedError(
                f"{model_id} weights are not cached locally (~4 GB download). "
                "Ask the user before running with --download."
            ) from exc
        raise BackendError(f"Failed to download {model_id}: {exc}") from exc
    return Path(model_dir)


def status(*, model_id: str = MODEL_ID, allow_download: bool = False) -> dict[str, Any]:
    missing = missing_modules()
    if missing:
        raise BackendNotInstalledError(
            f"meld backend missing Python packages: {', '.join(missing)}. See {MELD_RESOURCE_PATH}."
        )
    import torch

    model_dir = resolve_snapshot(model_id, allow_download=allow_download)
    mps = getattr(torch.backends, "mps", None)
    return {
        "backend": "meld",
        "model_id": model_id,
        "cache": str(model_dir),
        "cuda": bool(torch.cuda.is_available()),
        "mps": bool(mps is not None and mps.is_available()),
    }


def _snap_to_words(text: str, start: int, end: int) -> tuple[int, int]:
    """Expand subword token offsets to full word boundaries."""
    while start > 0 and not text[start - 1].isspace():
        start -= 1
    while end < len(text) and not text[end].isspace():
        end += 1
    return start, end


def _flagged_phrases(
    scorer: Any,
    text: str,
    *,
    limit: int = 4,
    window: int = 4,
    floor: float = 0.5,
) -> list[str]:
    """Return up to `limit` non-overlapping high-scoring spans from MELD's per-token scores."""
    import torch

    enc = scorer.tok(
        text,
        return_tensors="pt",
        return_offsets_mapping=True,
        truncation=True,
        max_length=512,
    )
    offsets = enc.pop("offset_mapping")[0].tolist()
    with torch.no_grad():
        _, c_tok, _ = scorer.model.token_scores(
            enc["input_ids"].to(scorer.device),
            enc["attention_mask"].to(scorer.device),
        )
    scores = c_tok[0].cpu().tolist()
    spans: list[tuple[float, int, int, str]] = []
    for i in range(1, max(2, len(scores) - window)):
        start, _ = offsets[i]
        _, end = offsets[min(i + window - 1, len(offsets) - 2)]
        if end <= start:
            continue
        start, end = _snap_to_words(text, start, end)
        phrase = text[start:end].strip(" \t\r\n()[]{}:;,.")
        avg = sum(scores[i : i + window]) / window
        if avg >= floor and len(phrase) >= 6 and any(ch.isalpha() for ch in phrase):
            spans.append((avg, start, end, phrase))
    spans.sort(reverse=True)
    picked: list[str] = []
    used: list[tuple[int, int]] = []
    for _, start, end, phrase in spans:
        if any(not (end <= u_start or start >= u_end) for u_start, u_end in used):
            continue
        used.append((start, end))
        picked.append(phrase)
        if len(picked) >= limit:
            break
    return picked


class MeldBackend:
    """Loaded MELD scorer ready for whole-document and per-paragraph calls."""

    def __init__(self, *, device: str = "cpu", model_id: str = MODEL_ID, allow_download: bool = False):
        model_dir = resolve_snapshot(model_id, allow_download=allow_download)
        import torch

        self.device = _resolve_device(torch, device)
        self.model_id = model_id
        script_path = model_dir / "meld.py"
        if not script_path.is_file():
            raise BackendError(f"Expected {script_path} inside cached {model_id} snapshot.")
        spec = spec_from_file_location("_ai_checker_meld", script_path)
        if spec is None or spec.loader is None:
            raise BackendError(f"Could not load MELD scorer module from {script_path}.")
        module = module_from_spec(spec)
        spec.loader.exec_module(module)
        scorer = module.Scorer(str(model_dir), device="cpu")
        if self.device == "cuda":
            # Cast backbone only; MELD's scoring head expects float32.
            scorer.model.backbone.to(dtype=torch.bfloat16)
            scorer.device = torch.device("cuda")
            scorer.model.to(scorer.device)
        elif self.device == "mps":
            scorer.device = torch.device("mps")
            scorer.model.to(scorer.device)
        self._scorer = scorer

    def flagged_phrases(self, text: str) -> list[str]:
        import torch

        try:
            return _flagged_phrases(self._scorer, text)
        except torch.cuda.OutOfMemoryError as exc:
            raise BackendError("CUDA out of memory while running MELD. Retry with --device cpu.") from exc

    def score(self, text: str, *, with_phrases: bool = False) -> dict[str, Any]:
        import torch

        try:
            result = self._scorer.score(text, batch_size=1)
            phrases = (
                _flagged_phrases(self._scorer, text)
                if with_phrases and (result.get("flagged") or result.get("p_ai", 0.0) >= 0.5)
                else []
            )
        except torch.cuda.OutOfMemoryError as exc:
            raise BackendError("CUDA out of memory while running MELD. Retry with --device cpu.") from exc
        return {
            "score": float(result["score"]),
            "p_ai": float(result["p_ai"]),
            "flagged": bool(result.get("flagged", result["p_ai"] >= 0.5)),
            "truncated": bool(result.get("truncated", False)),
            "n_tokens": int(result.get("n_tokens", 0)),
            "flagged_phrases": phrases,
        }

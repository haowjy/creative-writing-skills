# MELD Backend

Local English AI detector ([`odeveloper/meld`](https://huggingface.co/odeveloper/meld), MIT, [arXiv:2605.06903](https://arxiv.org/abs/2605.06903)) on a 1B ModernBERT encoder ([`jhu-clsp/ettin-encoder-1b`](https://huggingface.co/jhu-clsp/ettin-encoder-1b)). Runs offline once cached; prose stays on-machine.

## Footprint (State Before Installing)

- **Disk:** ~4 GB weights + PyTorch/transformers (~300 MB CPU-only, ~2 GB+ CUDA, ~500 MB macOS).
- **Memory:** ~4–6 GB RAM (or VRAM).
- **Speed:** ~50s cold on CPU (longer on long chapters); seconds on GPU.

## Install

Keep the venv outside the project and skill folder so updates don't wipe it and projects share one install. `ai_check.py` auto-checks `~/.local/share/ai-checker/venv` (override via `AI_CHECKER_VENV` or `venv` in `~/.config/ai-checker/config.toml`).

Linux (CPU-only):

```bash
uv venv ~/.local/share/ai-checker/venv --python 3.12
uv pip install --python ~/.local/share/ai-checker/venv \
  --index-url https://download.pytorch.org/whl/cpu \
  --extra-index-url https://pypi.org/simple \
  torch transformers huggingface_hub
```

macOS, Windows (CPU), or Linux (CUDA) — PyPI default (on Windows with CUDA, add `--index-url https://download.pytorch.org/whl/cu128 --extra-index-url https://pypi.org/simple`):

```bash
uv venv ~/.local/share/ai-checker/venv --python 3.12
uv pip install --python ~/.local/share/ai-checker/venv \
  torch transformers huggingface_hub
```

Download weights once (respects `HF_HOME` / `HF_HUB_CACHE`), then verify offline (use `python` instead of `python3` on Windows):

```bash
python3 <skill-folder>/scripts/ai_check.py --download --status
python3 <skill-folder>/scripts/ai_check.py --status
```

Only if the user asks for a global command on POSIX: symlink `scripts/ai_check.py` to `~/.local/bin/ai-checker`.

## Limits and Flags

- **Scope:** MELD scores surface phrasing distributions; it cannot judge ideas, structure, or craft. Dense technical prose can read well at high scores, and low scores still miss AI prose.
- **Device:** defaults to `--device cpu` to avoid GPU contention; pass `--device cuda`, `mps`, or `auto` when free.
- **Length:** less reliable under ~100 words; whole-doc score caps at 16,384 tokens (~12k words, noted when truncated). Per-paragraph scoring covers the full draft (skipping paragraphs under `--min-words`, default 40) with per-paragraph 512-token `flagged_phrases`.
- **Cache:** export `HF_HOME` or `HF_HUB_CACHE` to reuse existing cached weights.

## Sources

- Chenjun Li, Cheng Wan, Haomiao Chen, Johannes C. Paetzold, *MELD: Multi-Task Equilibrated Learning Detector for AI-Generated Text* ([arXiv:2605.06903](https://arxiv.org/abs/2605.06903))
- [`odeveloper/meld`](https://huggingface.co/odeveloper/meld) (MIT) · [`jhu-clsp/ettin-encoder-1b`](https://huggingface.co/jhu-clsp/ettin-encoder-1b)

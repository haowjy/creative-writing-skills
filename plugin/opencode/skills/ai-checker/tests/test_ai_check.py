"""Offline unit tests for ai_check.py (stdlib only, no PyTorch required)."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
import venv
from pathlib import Path


SCRIPTS_DIR = Path(__file__).resolve().parents[1] / "scripts"
CLI_PATH = SCRIPTS_DIR / "ai_check.py"
sys.path.insert(0, str(SCRIPTS_DIR))

import ai_check  # noqa: E402


class FakeBackend:
    """Deterministic stand-in for MeldBackend."""

    def __init__(self, scores: dict[str, tuple[float, list[str]]], *, truncated: bool = False):
        self.scores = scores
        self.truncated = truncated
        self.score_calls: list[str] = []
        self.phrase_calls: list[str] = []

    def _lookup(self, text: str) -> tuple[float, list[str]]:
        for needle, val in self.scores.items():
            if needle in text:
                return val
        return (0.2, [])

    def score(self, text: str, *, with_phrases: bool = False) -> dict:
        self.score_calls.append(text)
        p_ai, phrases = self._lookup(text)
        return {
            "score": 2.0 if p_ai >= 0.5 else -1.5,
            "p_ai": p_ai,
            "flagged": p_ai >= 0.5,
            "truncated": self.truncated,
            "n_tokens": len(text.split()),
            "flagged_phrases": phrases if with_phrases and p_ai >= 0.5 else [],
        }

    def flagged_phrases(self, text: str) -> list[str]:
        self.phrase_calls.append(text)
        _, phrases = self._lookup(text)
        return phrases


class ExtractProseTests(unittest.TestCase):
    def test_strips_non_prose_and_preserves_line_numbers(self) -> None:
        sample = """---
title: Chapter One
---

# Chapter One

<!-- draft comment
spanning two lines -->

First paragraph with [a link](https://example.com) and **bold** text plus ![img](a.png).

```python
print("ignore code")
```

| Col | Val |
|---|---|
| a | 1 |

"Dialogue stays intact," Mara said, watching the pier.

<details>
<summary>Appendix</summary>

Hidden appendix prose that should be excluded by default.
</details>
"""
        paras = ai_check.extract_prose(sample)
        self.assertEqual(len(paras), 2)
        self.assertEqual(paras[0].line, 10)
        self.assertEqual(paras[0].text, "First paragraph with a link and bold text plus .")
        self.assertEqual(paras[1].line, 20)
        self.assertEqual(paras[1].text, '"Dialogue stays intact," Mara said, watching the pier.')

        with_details = ai_check.extract_prose(sample, include_details=True)
        self.assertEqual(len(with_details), 3)
        self.assertIn("Hidden appendix prose", with_details[2].text)

        # Windows CRLF frontmatter and paragraphs extract identically.
        crlf_paras = ai_check.extract_prose(sample.replace("\n", "\r\n"))
        self.assertEqual([(p.line, p.text) for p in crlf_paras], [(p.line, p.text) for p in paras])

    def test_splits_list_items_and_snaps_subword_phrases(self) -> None:
        bullets = "- First bullet item.\n- Second bullet item\n  continued on next line.\n"
        paras = ai_check.extract_prose(bullets)
        self.assertEqual(len(paras), 2)
        self.assertEqual(paras[0].line, 1)
        self.assertEqual(paras[0].text, "First bullet item.")
        self.assertEqual(paras[1].line, 2)
        self.assertEqual(paras[1].text, "Second bullet item continued on next line.")

        text = "confirms synthetic cadence; never warp clarity"
        # Subword offsets starting at "ence" and ending at "warp" should snap to full words.
        start = text.index("ence")
        end = text.index("warp") + 4
        s, e = ai_check.meld_backend._snap_to_words(text, start, end)
        self.assertEqual(text[s:e], "cadence; never warp")


class RunCheckTests(unittest.TestCase):
    def test_ranks_paragraphs_and_calls_phrases_only_for_flagged_top(self) -> None:
        p1 = "Alpha paragraph " + " ".join(["word"] * 45)
        p2 = "Beta paragraph " + " ".join(["word"] * 45)
        p3 = "Gamma paragraph " + " ".join(["word"] * 45)
        raw = f"{p1}\n\n{p2}\n\n{p3}\n"

        backend = FakeBackend(
            {
                "Beta": (0.94, ["weight of unspoken", "something quieter"]),
                "Gamma": (0.72, ["for the first time"]),
                "Alpha": (0.18, ["should not appear"]),
            }
        )
        payload = ai_check.run_check(
            raw,
            backend_obj=backend,
            backend_name="meld",
            device="cpu",
            top=2,
            show_all=False,
            min_words=40,
            include_details=False,
        )
        self.assertFalse(payload["short_input_warning"])
        self.assertEqual(len(payload["paragraphs"]), 2)
        self.assertEqual(payload["paragraphs"][0]["p_ai"], 0.94)
        self.assertEqual(payload["paragraphs"][0]["flagged_phrases"], ["weight of unspoken", "something quieter"])
        self.assertEqual(payload["paragraphs"][1]["p_ai"], 0.72)
        # Whole + 3 paragraphs scored once; flagged_phrases called only for top 2 flagged paragraphs.
        self.assertEqual(len(backend.score_calls), 4)
        self.assertEqual(len(backend.phrase_calls), 2)

        text_out = ai_check._format_text_report(payload)
        self.assertIn("p_ai=0.940", text_out)
        self.assertIn("weight of unspoken", text_out)
        self.assertNotIn("16k-token cap", text_out)

        trunc_backend = FakeBackend({"Beta": (0.94, [])}, truncated=True)
        trunc_payload = ai_check.run_check(
            raw,
            backend_obj=trunc_backend,
            backend_name="meld",
            device="cpu",
            top=1,
            show_all=False,
            min_words=40,
            include_details=False,
        )
        self.assertTrue(trunc_payload["whole"]["truncated"])
        self.assertIn("16k-token cap", ai_check._format_text_report(trunc_payload))

    def test_short_input_warning_and_empty_prose(self) -> None:
        backend = FakeBackend({})
        short_payload = ai_check.run_check(
            "Just a short paragraph with ten words in total here.",
            backend_obj=backend,
            backend_name="meld",
            device="cpu",
            top=5,
            show_all=False,
            min_words=40,
            include_details=False,
        )
        self.assertTrue(short_payload["short_input_warning"])
        self.assertEqual(short_payload["paragraphs"], [])

        empty_payload = ai_check.run_check(
            "# Heading Only\n\n| a | b |\n",
            backend_obj=backend,
            backend_name="meld",
            device="cpu",
            top=5,
            show_all=False,
            min_words=40,
            include_details=False,
        )
        self.assertEqual(empty_payload["prose_words"], 0)
        self.assertIsNone(empty_payload["whole"])


class CliSubprocessTests(unittest.TestCase):
    def test_dry_run_extract_json_and_missing_venv_exit_2(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            draft = Path(tmp) / "draft.md"
            draft.write_text("# Title\n\nOne clear sentence of prose.\n", encoding="utf-8")

            res = subprocess.run(
                [sys.executable, str(CLI_PATH), "--dry-run-extract", "--json", str(draft)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(res.returncode, 0, res.stderr)
            data = json.loads(res.stdout)
            self.assertEqual(data["prose_words"], 5)
            self.assertEqual(data["paragraph_count"], 1)

            # Force a nonexistent venv and guard against host site-packages having torch by checking --status
            # when pointed at a missing venv (only assert exit 2 if current python lacks torch).
            env = os.environ.copy()
            env["AI_CHECKER_VENV"] = str(Path(tmp) / "no-such-venv")
            env["AI_CHECKER_CONFIG"] = str(Path(tmp) / "no-config.toml")
            status_res = subprocess.run(
                [sys.executable, str(CLI_PATH), "--status"],
                capture_output=True,
                text=True,
                env=env,
                check=False,
            )
            if ai_check.meld_backend.missing_modules():
                self.assertEqual(status_res.returncode, 2)
                self.assertIn("not installed", status_res.stderr)
                self.assertNotIn("Traceback", status_res.stderr)

    def test_reexec_into_external_venv_and_status_codes(self) -> None:
        if not ai_check.meld_backend.missing_modules():
            self.skipTest("host Python already has MELD dependencies installed")
        with tempfile.TemporaryDirectory() as tmp:
            venv_dir = Path(tmp) / "fake-venv"
            venv.EnvBuilder(with_pip=False, symlinks=(os.name != "nt")).create(venv_dir)
            venv_py = ai_check._venv_python(venv_dir)
            self.assertTrue(venv_py.is_file())

            # Locate the fake venv's site-packages and drop minimal stubs for torch/transformers/huggingface_hub.
            site_dir = Path(
                subprocess.check_output(
                    [str(venv_py), "-c", "import sysconfig; print(sysconfig.get_path('purelib'))"],
                    text=True,
                ).strip()
            )
            (site_dir / "transformers.py").write_text("", encoding="utf-8")
            (site_dir / "torch.py").write_text(
                "class cuda:\n"
                "    @staticmethod\n"
                "    def is_available(): return False\n"
                "class backends:\n"
                "    class mps:\n"
                "        @staticmethod\n"
                "        def is_available(): return False\n",
                encoding="utf-8",
            )
            (site_dir / "huggingface_hub.py").write_text(
                "import os\n"
                "def snapshot_download(model_id, local_files_only=True):\n"
                "    if os.environ.get('FAKE_CACHE_READY') == '1':\n"
                "        return '/fake/cache/meld'\n"
                "    raise FileNotFoundError('not cached')\n",
                encoding="utf-8",
            )

            base_env = os.environ.copy()
            base_env["AI_CHECKER_VENV"] = str(venv_dir)
            base_env["AI_CHECKER_CONFIG"] = str(Path(tmp) / "no-config.toml")

            # Missing cache -> exit 3 after real re-exec into venv_py.
            miss_res = subprocess.run(
                [sys.executable, str(CLI_PATH), "--status"],
                capture_output=True,
                text=True,
                env=base_env,
                check=False,
            )
            self.assertEqual(miss_res.returncode, 3, miss_res.stderr)
            self.assertIn("--download", miss_res.stderr)
            self.assertNotIn("Traceback", miss_res.stderr)

            # Cached -> exit 0 and reports the venv's Python executable.
            ready_env = {**base_env, "FAKE_CACHE_READY": "1"}
            ok_res = subprocess.run(
                [sys.executable, str(CLI_PATH), "--status", "--json"],
                capture_output=True,
                text=True,
                env=ready_env,
                check=False,
            )
            self.assertEqual(ok_res.returncode, 0, ok_res.stderr)
            info = json.loads(ok_res.stdout)
            self.assertEqual(info["backend"], "meld")
            self.assertEqual(Path(info["cache"]), Path("/fake/cache/meld"))
            self.assertEqual(Path(info["python"]).parent.resolve(), venv_py.parent.resolve())


if __name__ == "__main__":
    unittest.main()

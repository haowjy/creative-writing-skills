#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["curl_cffi>=0.7.0", "trafilatura>=1.12.0", "certifi", "lxml", "markdownify>=1.0.0"]
# ///
"""Fetch a URL as markdown, rendering JavaScript only when the page needs it.

Methods, in escalation order. A block, or a page with almost no text, moves to the next
one, and a short plain page is rendered too in case it was only a shell; `--strategy` picks the STARTING method.
WFETCH_ORDER, in the environment or ~/.config/webfetch/env, changes the order; a name left out is off:
  http      curl_cffi (Chrome TLS impersonation)       fast, no JS; `fast` starts here
  browser   headless Chromium via Playwright           runs JS; per-site profile persists
  stealth   FlareSolverr                               solves Cloudflare challenges
  jina      r.jina.ai                                  free; different IP and renders JS
  tinyfish  api.fetch.tinyfish.ai                      only with a key; different IP and renders JS

Usage:
  fetch <url> [--strategy auto|fast|browser|stealth|jina|tinyfish] [--min-chars N]
              [--raw] [--json] [--no-cache] [--max-age S] [--min-interval S]
  fetch --gc
"""
from __future__ import annotations

import argparse
import fcntl
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
from urllib.parse import urlsplit

import warnings

warnings.filterwarnings("ignore", message="SOCKS support")  # urllib3 noise on every run

import certifi
import trafilatura
from curl_cffi import requests as cr
from lxml import etree
from lxml import html as lxml_html
from markdownify import markdownify

MIN_CHARS = 400
# trafilatura keeps over half of an article's visible text, but on lists, indexes and
# storefronts it can keep one stray link. Below this share, convert the whole page.
MIN_COVERAGE = 0.3
# A JavaScript app often serves a short shell (title, description, menu) that reads like a
# page. Render anything shorter than this too, and keep whichever is longer.
SHELL_CHARS = 2000
CACHE_DIR = os.path.join(
    os.environ.get("XDG_CACHE_HOME", os.path.join(os.path.expanduser("~"), ".cache")),
    "webfetch",
)
CONFIG_ENV = os.path.join(
    os.environ.get("XDG_CONFIG_HOME", os.path.join(os.path.expanduser("~"), ".config")),
    "webfetch",
    "env",
)
DEFAULT_MAX_AGE = 86400
DEFAULT_MIN_INTERVAL = 1.0
RETENTION = int(os.environ.get("WEBFETCH_RETENTION_DAYS", "7")) * 86400
MAX_CACHE_MB = int(os.environ.get("WEBFETCH_MAX_MB", "500"))
GC_INTERVAL = 3600
RENDER_JS = os.path.join(os.path.dirname(os.path.realpath(__file__)), "render.cjs")

METHODS = ("http", "browser", "stealth", "jina", "tinyfish")
# Hosts whose terms forbid automated website downloads and that block them. Stealth and
# TinyFish would work around that block, so they are never tried here.
NO_STEALTH = (
    "arxiv.org", "ncbi.nlm.nih.gov", "europepmc.org",
    "reddit.com", "redd.it", "x.com", "twitter.com",
)
STRATEGIES = ("auto", "fast", *METHODS[1:])

CF_MARKERS = (
    "just a moment",
    "cf-chl",
    "__cf_chl",
    "attention required",
    "checking your browser",
    "enable javascript and cookies",
    "ddos protection by",
    "please enable js",
    "verify you are human",
    "blocked by network security",
)
# Login walls and script errors served as a page. Ordinary articles use these phrases
# too, so they count only when there is little other text.
WALL_CHARS = 2500
WALL_MARKERS = (
    "something went wrong",
    "javascript is disabled in this browser",
    "accounts are required to access old reddit",
)


def log(*a):
    print(*a, file=sys.stderr)


def _config_value(key: str) -> str | None:
    val = os.environ.get(key)
    if val:
        return val
    try:
        with open(CONFIG_ENV, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == key:
                    v = v.strip()
                    if len(v) >= 2 and v[0] == v[-1] and v[0] in ("'", '"'):
                        v = v[1:-1]
                    return v or None
    except OSError:
        return None
    return None


def _key(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:32]


def cache_read(url, max_age):
    try:
        with open(os.path.join(CACHE_DIR, "pages", _key(url) + ".json")) as f:
            data = json.load(f)
    except (OSError, ValueError):
        return None
    if "method" not in data:  # ignore entries from the old rung-based format
        return None
    data["age"] = time.time() - data.get("ts", 0)
    return data if data["age"] <= max_age else None


def cache_write(url, result):
    d = os.path.join(CACHE_DIR, "pages")
    os.makedirs(d, exist_ok=True)
    path = os.path.join(d, _key(url) + ".json")
    with open(path + ".tmp", "w") as f:
        json.dump(
            {
                "url": url,
                "ts": time.time(),
                "strategy": result["strategy"],
                "method": result["method"],
                "status": result["status"],
                "text": result["text"],
                "html": result["html"],
            },
            f,
        )
    os.replace(path + ".tmp", path)


def throttle(host, min_interval):
    """Cross-process per-host spacing: sleep so consecutive fetches to the same
    host are >= min_interval apart. State is a timestamp file guarded by flock."""
    if min_interval <= 0 or not host:
        return
    d = os.path.join(CACHE_DIR, "hosts")
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, _key(host)), "a+") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.seek(0)
        try:
            last = float(f.read().strip() or 0)
        except ValueError:
            last = 0.0
        wait = min_interval - (time.time() - last)
        if wait > 0:
            log(f"[throttle] {host}: waiting {wait:.1f}s (per-host {min_interval:g}s)")
            time.sleep(wait)
        f.seek(0)
        f.truncate()
        f.write(str(time.time()))
        f.flush()
        fcntl.flock(f, fcntl.LOCK_UN)


def _dir_size(path):
    total = 0
    for root, _dirs, files in os.walk(path):
        for name in files:
            try:
                total += os.path.getsize(os.path.join(root, name))
            except OSError:
                pass
    return total


def _evict_older_than(d, cutoff, recurse=False):
    if not os.path.isdir(d):
        return 0
    removed = 0
    for name in os.listdir(d):
        p = os.path.join(d, name)
        try:
            if os.path.getmtime(p) > cutoff:
                continue
            if recurse and os.path.isdir(p):
                shutil.rmtree(p)
            else:
                os.remove(p)
            removed += 1
        except OSError:
            pass
    return removed


def gc(force=False):
    """Drop stale cache entries and enforce a total size budget. Runs at most
    hourly unless --gc forces it."""
    marker = os.path.join(CACHE_DIR, ".gc")
    now = time.time()
    if not force:
        try:
            if now - os.path.getmtime(marker) < GC_INTERVAL:
                return
        except OSError:
            pass

    cutoff = now - RETENTION
    removed = (
        _evict_older_than(os.path.join(CACHE_DIR, "pages"), cutoff)
        + _evict_older_than(os.path.join(CACHE_DIR, "hosts"), cutoff)
        + _evict_older_than(os.path.join(CACHE_DIR, "profiles"), cutoff, recurse=True)
    )

    # Size budget: drop the oldest entries (pages first, then profiles) until under.
    budget = MAX_CACHE_MB * 1024 * 1024
    if _dir_size(CACHE_DIR) > budget:
        for sub, recurse in (("pages", False), ("profiles", True)):
            d = os.path.join(CACHE_DIR, sub)
            if not os.path.isdir(d):
                continue
            try:
                entries = sorted(os.listdir(d), key=lambda n: os.path.getmtime(os.path.join(d, n)))
            except OSError:
                continue
            for name in entries:
                if _dir_size(CACHE_DIR) <= budget:
                    break
                p = os.path.join(d, name)
                try:
                    if recurse and os.path.isdir(p):
                        shutil.rmtree(p)
                    else:
                        os.remove(p)
                    removed += 1
                except OSError:
                    pass

    os.makedirs(CACHE_DIR, exist_ok=True)
    try:
        with open(marker, "w") as f:
            f.write(str(now))
    except OSError:
        pass
    if removed:
        log(f"[gc] removed {removed} stale cache entr{'y' if removed == 1 else 'ies'}")


# Page furniture, not content. Hidden elements go too: they hold menus and dialogs.
FURNITURE = (
    "//script|//style|//noscript|//template|//svg|//head|//iframe|//nav|//footer|//aside"
    "|//*[@role='navigation']|//*[@hidden]|//*[@aria-hidden='true']|//comment()"
)


def page_body(html: str):
    """The page's element tree without its furniture, or None if it can't be parsed."""
    try:
        tree = lxml_html.document_fromstring(
            html.encode("utf-8", "replace"), parser=lxml_html.HTMLParser(encoding="utf-8")
        )
    except (etree.LxmlError, ValueError):
        return None
    for el in tree.xpath(FURNITURE):
        if el.getparent() is not None:
            el.drop_tree()
    return tree


def extract(html: str) -> str:
    if not html:
        return ""
    article = (
        trafilatura.extract(
            html,
            output_format="markdown",
            include_links=True,
            include_comments=False,
            favor_precision=True,
        )
        or ""
    )
    body = page_body(html)
    if body is None:
        return article
    visible = " ".join(body.text_content().split())
    if len(article) >= MIN_COVERAGE * len(visible):
        return article
    try:
        page = markdownify(
            etree.tostring(body, encoding="unicode", method="html"), strip=["img"], heading_style="ATX"
        )
    except RecursionError:  # absurdly deep markup
        return visible
    page = re.sub(r"[ \t]+\n", "\n", page)
    return re.sub(r"\n{3,}", "\n\n", page).strip()


def classify(status, html, text, min_chars=MIN_CHARS, raw=False) -> str:
    """Decide what a method's result means. Only a *block* warrants escalation;
    a dead link or a server error will not be fixed by trying another method."""
    if status in (404, 410):
        return "dead"
    if status in (401, 403, 429):
        return "blocked"
    # The text's opening too: a hosted reader returns no HTML, and inlined styles can push a
    # block page's message far down it.
    low = ((html or "")[:50000] + text[:500]).lower()
    if any(m in low for m in CF_MARKERS):
        return "blocked"
    if len(text) < WALL_CHARS and any(m in text.lower() for m in WALL_MARKERS):
        return "blocked"
    if status and status >= 500:
        return "error"
    if raw:  # --raw wants the body itself; a short extraction is not a failure
        return "ok"
    body = text.strip()
    if not body:
        return "empty"
    return "thin" if len(body) < min_chars else "ok"


def browser_profile(url):
    host = urlsplit(url).netloc or "default"
    safe = "".join(c if c.isalnum() or c in ".-" else "_" for c in host)
    return os.path.join(CACHE_DIR, "profiles", safe)


def browser_available() -> bool:
    try:
        return subprocess.run(
            ["node", RENDER_JS, "--check"], capture_output=True, timeout=25
        ).returncode == 0
    except Exception:  # noqa: BLE001
        return False


def run_http(url):
    r = cr.get(url, impersonate="chrome", timeout=30, allow_redirects=True, verify=certifi.where())
    kind = r.headers.get("content-type", "").split(";")[0].strip().lower()
    if not kind or "html" in kind:
        return r.status_code, r.text, extract(r.text)
    if kind.startswith("text/") or kind.endswith(("json", "xml", "yaml", "javascript")):
        return r.status_code, None, r.text  # already text: nothing to extract or render
    raise RuntimeError(f"not a text page ({kind})")


def run_browser(url):
    profile = browser_profile(url)
    os.makedirs(profile, exist_ok=True)
    p = subprocess.run(
        ["node", RENDER_JS, url, profile, "45000"], capture_output=True, text=True, timeout=120
    )
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError((p.stderr or "render failed").strip().splitlines()[-1][:200])
    status = None
    for line in p.stderr.splitlines():
        if line.startswith("status="):
            try:
                status = int(line.split("=", 1)[1])
            except ValueError:
                pass
    return status, p.stdout, extract(p.stdout)


def run_stealth(url, base):
    r = cr.post(
        base.rstrip("/") + "/v1",
        json={"cmd": "request.get", "url": url, "maxTimeout": 60000},
        timeout=120,
    )
    data = r.json()
    if data.get("status") != "ok":
        raise RuntimeError(data.get("message", "unknown flaresolverr error"))
    html = data["solution"]["response"]
    return 200, html, extract(html)


def run_jina(url):
    # NOTE: no Chrome impersonation here. r.jina.ai sits behind Cloudflare, which
    # blocks curl_cffi's impersonated TLS fingerprint but allows a plain client.
    headers = {"x-respond-with": "markdown"}
    key = _config_value("JINA_API_KEY")
    if key:
        headers["Authorization"] = f"Bearer {key}"
    r = cr.get("https://r.jina.ai/" + url, headers=headers, timeout=60)
    if "AbuseAlleviationError" in r.text:
        raise RuntimeError("domain blocked by Jina")
    # Jina answers 200 whatever the page did, and reports the page's own status in the text.
    m = re.search(r"^Warning: Target URL returned error (\d{3})", r.text[:2000], re.M)
    return int(m[1]) if m else r.status_code, None, r.text


def method_order() -> list[str]:
    value = _config_value("WFETCH_ORDER")
    if not value:
        return list(METHODS)
    order = [m.strip() for m in value.split(",") if m.strip()]
    unknown = [m for m in order if m not in METHODS]
    if unknown or not order:
        sys.exit(f"error: WFETCH_ORDER has unknown method {unknown} (known: {', '.join(METHODS)})")
    return order


def tinyfish_key() -> str | None:
    key = _config_value("TINYFISH_API_KEY")
    if key:
        return key
    try:  # where `tinyfish auth set` saves it
        with open(os.path.expanduser("~/.tinyfish/config.json"), encoding="utf-8") as f:
            return json.load(f).get("api_key")
    except (OSError, ValueError, AttributeError):
        return None


def run_tinyfish(url, key):
    r = cr.post(
        "https://api.fetch.tinyfish.ai",
        headers={"X-API-Key": key},
        json={"urls": [url], "format": "markdown"},
        timeout=150,
    )
    if r.status_code != 200:  # our request failed, not the page
        raise RuntimeError(f"TinyFish returned {r.status_code}")
    data = r.json()
    if not data.get("results"):
        err = (data.get("errors") or [{}])[0]
        raise RuntimeError(f"TinyFish: {err.get('error', 'no result')}")
    return 200, None, data["results"][0].get("text") or ""


def flaresolverr_reachable(base) -> bool:
    try:
        cr.get(base.rstrip("/") + "/", timeout=3)
        return True
    except Exception:  # noqa: BLE001
        return False


def emit(res, a, cached=False):
    if a.json:
        print(
            json.dumps(
                {
                    "url": res["url"],
                    "strategy": res.get("strategy"),
                    "method": res.get("method"),
                    "status": res.get("status"),
                    "chars": len(res["text"]),
                    "cached": cached,
                },
                indent=2,
            )
        )
    elif a.raw:
        print(res["html"] if res.get("html") is not None else res["text"])
    else:
        print(res["text"])


def main() -> int:
    ap = argparse.ArgumentParser(description="Fetch a URL as markdown, rendering JS when the page needs it.")
    ap.add_argument("url", nargs="?")
    ap.add_argument("--gc", action="store_true", help="evict stale cache entries and exit")
    ap.add_argument("--strategy", choices=STRATEGIES, default="auto",
                    help="starting method (default auto = first in WFETCH_ORDER, normally http; browser forces rendering)")
    ap.add_argument("--min-chars", type=int, default=MIN_CHARS)
    ap.add_argument("--raw", action="store_true", help="print raw HTML instead of extracted text")
    ap.add_argument("--json", action="store_true", help="emit JSON metadata instead of text")
    ap.add_argument("--no-cache", action="store_true", help="bypass the content cache (read and write)")
    ap.add_argument("--max-age", type=int, default=DEFAULT_MAX_AGE, help="cache TTL in seconds")
    ap.add_argument("--min-interval", type=float, default=DEFAULT_MIN_INTERVAL,
                    help="min seconds between fetches to the same host (0 disables)")
    a = ap.parse_args()

    if a.gc:
        gc(force=True)
        return 0
    if not a.url:
        ap.error("a URL is required")

    fsvr = _config_value("FLARESOLVERR_URL") or "http://localhost:8191"

    gc()

    # An explicit --strategy asks for a specific method, so do not serve a cached
    # result that came from a different one.
    if not a.no_cache and a.strategy == "auto":
        hit = cache_read(a.url, a.max_age)
        if hit is not None:
            log(f"[cache] hit: {a.url} ({hit['age']:.0f}s old, {hit.get('method')})")
            emit(hit, a, cached=True)
            return 0

    throttle(urlsplit(a.url).netloc, a.min_interval)

    order = method_order()
    start = {"auto": order[0], "fast": "http"}.get(a.strategy, a.strategy)
    if a.strategy == "browser" and not browser_available():
        log("[browser] Playwright unavailable -- starting at http")
        start = "http"
    methods = order[order.index(start):] if start in order else [start]

    tf_key = tinyfish_key()
    runners = {
        "http": lambda: run_http(a.url),
        "browser": lambda: run_browser(a.url),
        "stealth": lambda: run_stealth(a.url, fsvr),
        "jina": lambda: run_jina(a.url),
        "tinyfish": lambda: run_tinyfish(a.url, tf_key),
    }

    result = {"url": a.url, "strategy": a.strategy, "method": None, "status": None, "text": "", "html": None}
    blocked = False
    short = None  # a plain fetch that may be only a page's shell

    host = urlsplit(a.url).hostname or ""
    no_stealth = any(host == h or host.endswith("." + h) for h in NO_STEALTH)

    for name in methods:
        if short and name not in ("browser", "stealth"):
            continue
        if name in ("stealth", "tinyfish") and no_stealth:
            log(f"[{name}] not used on {host}: its terms forbid it (see /webfetch for other ways in, or report blocked)")
            continue
        if name == "stealth" and not flaresolverr_reachable(fsvr):
            log("[stealth] FlareSolverr not reachable (skipping)")
            continue
        if name == "tinyfish" and not tf_key:
            log("[tinyfish] no API key (skipping)")
            continue
        try:
            status, html, text = runners[name]()
        except Exception as e:  # noqa: BLE001
            log(f"[{name}] failed: {type(e).__name__}: {e}")
            continue
        log(f"[{name}] http={status} html={len(html or '')}b text={len(text)}b")
        if name == "http":
            # Plain text and JSON are complete at any length. HTML must hold real text even
            # for --raw, or a page's unrendered shell would pass for the page.
            verdict = classify(status, html, text, min_chars=1 if html is None else a.min_chars)
        else:
            verdict = classify(status, html, text, min_chars=a.min_chars, raw=a.raw)
        if name == "http" and verdict == "ok" and html is not None and len(text) < SHELL_CHARS:
            log("[http] short -- rendering it too")
            short = {"method": name, "status": status, "text": text, "html": html}
            continue
        if short and verdict != "blocked" and len(text) <= len(short["text"]):
            break
        # Some sites answer 5xx only to clients that aren't browsers.
        if verdict == "dead" or (verdict == "error" and name != "http"):
            log(f"[{name}] {verdict} -- not escalating (another method cannot fix it)")
            return 2
        if verdict == "blocked":
            blocked = True
        # Accept real content, and thin text from a renderer -- but only if we never
        # hit a block: a thin result *after* a block is a stub, not the page.
        elif verdict == "ok" or (verdict == "thin" and name != "http" and not blocked):
            result.update(method=name, status=status, text=text, html=html)
            break
        log(f"[{name}] {verdict} -- escalating")

    if result["method"] is None and short:
        log("[http] kept: rendering found no more")
        result.update(short)
    if result["method"] is None:
        log("all methods failed -- see /webfetch for agent-reach and archives")
        return 2

    if not a.no_cache:
        cache_write(a.url, result)
    emit(result, a, cached=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())

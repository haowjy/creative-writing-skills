#!/usr/bin/env python3
"""
Deterministic surface prose and per-speaker dialogue statistics for English /
Latin-script markdown files with double-quoted dialogue.

Usage (Python 3 standard library only):
    python3 <style-creator folder>/scripts/style_stats.py <file.md> [more.md ...]
    python3 <style-creator folder>/scripts/style_stats.py --voices <file.md> [more.md ...]
"""

from __future__ import annotations

import argparse
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path


WORD_RE = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)?")
CJK_RE = re.compile(r"[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]")
ABBREV_RE = re.compile(
    r"\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e)\.",
    re.IGNORECASE,
)
SENTENCE_SPLIT_RE = re.compile(
    r"([.!?][\"”'’)\]]*)\s+(?=(?:[A-Z\"“(\[]))"
)
QUOTED_SPAN_RE = re.compile(r'["“]([^"”]+)["”]')
CONTRACTION_RE = re.compile(
    r"\b(?:[A-Za-z]+['’](?:t|re|ve|ll|d|m)|(?:it|that|there|here|what|who|where|when|why|how|he|she|let)['’]s)\b",
    re.IGNORECASE,
)
LY_ADVERB_RE = re.compile(r"\b[a-z]{3,}ly\b")
LY_NON_ADVERBS = {
    "only",
    "early",
    "family",
    "friendly",
    "likely",
    "lovely",
    "lonely",
    "ugly",
    "holy",
    "daily",
    "reply",
    "supply",
    "apply",
    "belly",
    "alley",
    "rally",
    "jolly",
    "silly",
    "chilly",
    "deadly",
    "elderly",
    "ghostly",
    "heavenly",
    "lively",
    "manly",
    "monthly",
    "nightly",
    "orderly",
    "timely",
    "weekly",
    "yearly",
    "curly",
    "burly",
    "surly",
    "ghastly",
    "costly",
    "italy",
    "july",
    "lily",
    "emily",
    "billy",
    "kelly",
    "molly",
    "polly",
    "sally",
    "wally",
}

COORD_OPENERS = {"and", "but", "so", "or", "yet", "nor"}
SUBORD_OPENERS = {
    "because",
    "although",
    "though",
    "while",
    "when",
    "if",
    "after",
    "before",
    "since",
    "until",
    "as",
    "once",
    "unless",
    "whereas",
}
PRONOUN_OPENERS = {
    "i",
    "we",
    "you",
    "he",
    "she",
    "they",
    "it",
    "my",
    "our",
    "your",
    "his",
    "her",
    "their",
    "its",
}
ARTICLE_OPENERS = {"the", "a", "an", "this", "that", "these", "those"}
PREP_OPENERS = {
    "in",
    "on",
    "at",
    "to",
    "from",
    "with",
    "by",
    "for",
    "of",
    "into",
    "over",
    "under",
    "through",
    "between",
    "around",
    "across",
    "behind",
    "beneath",
    "beside",
    "against",
    "without",
    "within",
    "during",
    "toward",
    "towards",
    "near",
    "past",
    "down",
    "up",
    "out",
    "off",
    "inside",
    "outside",
    "along",
    "among",
    "upon",
}

PRONOUN_GROUPS = {
    "1st person (I/me/my/we/us/our)": {
        "i",
        "me",
        "my",
        "mine",
        "myself",
        "we",
        "us",
        "our",
        "ours",
        "ourselves",
    },
    "2nd person (you/your)": {"you", "your", "yours", "yourself", "yourselves"},
    "3rd person (he/she/they/it)": {
        "he",
        "him",
        "his",
        "himself",
        "she",
        "her",
        "hers",
        "herself",
        "they",
        "them",
        "their",
        "theirs",
        "themselves",
        "it",
        "its",
        "itself",
    },
}

SPEECH_VERBS = (
    "said|asked|replied|answered|whispered|muttered|snapped|shouted|yelled|"
    "called|added|continued|laughed|sighed|groaned|barked|hissed|growled|"
    "murmured|blurted|cut in|interrupted|told|warned|demanded|insisted|"
    "admitted|offered|agreed|protested|grumbled|drawled|scoffed"
)
# Matches unambiguous "Name said" or "said Name" outside quotes on the same paragraph.
TAG_AFTER_RE = re.compile(
    rf"\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:{SPEECH_VERBS})\b"
)
TAG_BEFORE_RE = re.compile(
    rf"\b(?:{SPEECH_VERBS})\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b"
)
STOPWORDS = {
    "the",
    "a",
    "an",
    "and",
    "or",
    "but",
    "if",
    "then",
    "that",
    "this",
    "these",
    "those",
    "to",
    "of",
    "in",
    "on",
    "at",
    "for",
    "with",
    "by",
    "from",
    "as",
    "is",
    "am",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "can",
    "may",
    "might",
    "must",
    "not",
    "no",
    "yes",
    "so",
    "just",
    "like",
    "about",
    "out",
    "up",
    "down",
    "into",
    "over",
    "what",
    "who",
    "when",
    "where",
    "why",
    "how",
    "all",
    "one",
    "two",
    "there",
    "here",
    "now",
    "they",
    "them",
    "their",
    "you",
    "your",
    "she",
    "her",
    "he",
    "him",
    "his",
    "we",
    "our",
    "us",
    "it",
    "its",
    "me",
    "my",
    "i",
    "i'm",
    "i've",
    "i'll",
    "i'd",
    "don't",
    "didn't",
    "won't",
    "can't",
    "isn't",
    "aren't",
    "wasn't",
    "weren't",
    "that's",
    "it's",
    "you're",
    "we're",
    "they're",
}
NON_NAMES = {
    "He",
    "She",
    "They",
    "It",
    "We",
    "You",
    "I",
    "The",
    "A",
    "An",
    "And",
    "But",
    "Then",
    "When",
    "While",
    "After",
    "Before",
    "If",
    "Not",
    "No",
    "Yes",
    "His",
    "Her",
    "Their",
    "My",
    "Our",
    "Your",
    "Someone",
    "Nobody",
    "Everybody",
    "Anyone",
    "Man",
    "Woman",
    "Boy",
    "Girl",
    "Voice",
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Deterministic L1 prose & per-speaker voice metrics for markdown."
    )
    parser.add_argument("files", nargs="+", help="One or more markdown files to analyze")
    parser.add_argument(
        "--voices",
        action="store_true",
        help="Also report per-speaker dialogue metrics and voice-sound-alike warnings",
    )
    parser.add_argument(
        "--min-lines",
        type=int,
        default=5,
        help="Minimum attributed dialogue lines per speaker for --voices (default: 5)",
    )
    return parser.parse_args()


def clean_markdown(raw: str) -> str:
    lines = raw.splitlines()
    start = 0
    if lines and lines[0].strip() == "---":
        for idx in range(1, len(lines)):
            if lines[idx].strip() == "---":
                start = idx + 1
                break

    kept: list[str] = []
    in_fence = False
    for line in lines[start:]:
        if line.strip().startswith("```"):
            in_fence = not in_fence
            continue
        if not in_fence:
            kept.append(line)

    text = "\n".join(kept)
    text = re.sub(r"<!--.*?-->|%%.*?%%", "", text, flags=re.DOTALL)
    text = re.sub(r"^#{1,6}\s*.*$", "", text, flags=re.MULTILINE)
    text = re.sub(r"^\s*([-*_])\s*\1\s*\1[\s\-*_]*$", "", text, flags=re.MULTILINE)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    text = re.sub(r"\*([^*]+)\*", r"\1", text)
    text = re.sub(r"_([^_]+)_", r"\1", text)
    return text


def get_words(text: str) -> list[str]:
    return [m.group(0).replace("’", "'").lower() for m in WORD_RE.finditer(text)]


def get_paragraphs(text: str) -> list[str]:
    return [chunk.strip() for chunk in re.split(r"\n\s*\n", text) if chunk.strip()]


def get_sentences(text: str) -> list[str]:
    flattened = " ".join(line.strip() for line in text.splitlines() if line.strip())
    # Protect common honorifics/abbreviations and first-person dialogue tags ("Wait!" I said.)
    protected = ABBREV_RE.sub(lambda m: m.group(0)[:-1] + "\u0000", flattened)
    i_tag_verbs = "|".join(sorted(SPEECH_VERBS))
    protected = re.sub(
        rf"([!?][\"”])\s+(I\s+(?:{i_tag_verbs})\b)",
        lambda m: f"{m.group(1)}\u0001{m.group(2)}",
        protected,
    )
    marked = SENTENCE_SPLIT_RE.sub(lambda m: m.group(1) + "\u0002", protected)
    parts = [s.strip() for s in marked.split("\u0002") if s.strip()]
    return [s.replace("\u0000", ".").replace("\u0001", " ") for s in parts]


def percentile(values: list[int], pct: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    idx = (len(ordered) - 1) * pct
    lo = int(idx)
    hi = min(lo + 1, len(ordered) - 1)
    frac = idx - lo
    return ordered[lo] * (1 - frac) + ordered[hi] * frac


def mattr(word_list: list[str], window: int = 500) -> float:
    if not word_list:
        return 0.0
    if len(word_list) <= window:
        return len(set(word_list)) / len(word_list)
    counts = Counter(word_list[:window])
    total = len(counts) / window
    steps = len(word_list) - window
    for i in range(steps):
        leaving = word_list[i]
        entering = word_list[i + window]
        counts[leaving] -= 1
        if counts[leaving] == 0:
            del counts[leaving]
        counts[entering] += 1
        total += len(counts) / window
    return total / (steps + 1)


def is_bare_dialogue_para(para: str) -> bool:
    stripped = para.strip()
    if not QUOTED_SPAN_RE.search(stripped):
        return False
    outside = QUOTED_SPAN_RE.sub("", stripped)
    return len(get_words(outside)) == 0


def print_prose_stats(label: str, prose: str) -> None:
    paras = get_paragraphs(prose)
    sents = get_sentences(prose)
    all_words = get_words(prose)
    total_words = len(all_words)

    print("==========================================")
    print(f"  Style Stats: {label}")
    print("==========================================")
    print()

    cjk_chars = len(CJK_RE.findall(prose))
    if cjk_chars > 0 and (total_words == 0 or cjk_chars > total_words * 2):
        print(
            "  Warning: CJK/non-Latin text detected. style_stats.py measures "
            "English/Latin-script prose with double-quoted dialogue; read "
            "rhythm and dialogue balance directly from the samples."
        )
        return

    if not total_words:
        print("  (no prose words found)")
        return

    sent_lengths = [len(get_words(s)) for s in sents if get_words(s)]
    para_lengths = [len(get_words(p)) for p in paras if get_words(p)]
    single_sent_paras = sum(1 for p in paras if len(get_sentences(p)) == 1)

    print("## Corpus & Sentence Spread")
    print(f"  Words:              {total_words:,}")
    if total_words < 1000:
        print("  Sample warning:     <1,000 words (too thin for stable voice extraction)")
    elif total_words < 2000:
        print("  Sample note:        1,000-2,000 words (provisional baseline)")
    if sent_lengths:
        short_pct = sum(1 for n in sent_lengths if n <= 7) / len(sent_lengths) * 100
        long_pct = sum(1 for n in sent_lengths if n >= 25) / len(sent_lengths) * 100
        stdev = statistics.pstdev(sent_lengths) if len(sent_lengths) > 1 else 0.0
        print(f"  Sentences:          {len(sent_lengths):,}")
        print(
            f"  Sentence length:    mean {statistics.fmean(sent_lengths):.1f}w | "
            f"median {statistics.median(sent_lengths):.1f}w | "
            f"std {stdev:.1f}w | range {min(sent_lengths)}-{max(sent_lengths)}w"
        )
        print(f"  Short (<=7w) / Long (>=25w): {short_pct:.0f}% / {long_pct:.0f}%")
    if para_lengths:
        print(
            f"  Paragraphs:         {len(para_lengths):,} | "
            f"median {statistics.median(para_lengths):.1f}w | "
            f"p90 {percentile(para_lengths, 0.9):.1f}w | "
            f"single-sentence {(single_sent_paras / len(paras)) * 100:.0f}%"
        )
    print()

    # Dialogue share & bare-dialogue run
    quoted_words = sum(len(get_words(m.group(1))) for m in QUOTED_SPAN_RE.finditer(prose))
    dialogue_paras = sum(1 for p in paras if QUOTED_SPAN_RE.search(p))
    max_bare_run = 0
    cur_bare = 0
    for p in paras:
        if is_bare_dialogue_para(p):
            cur_bare += 1
            max_bare_run = max(max_bare_run, cur_bare)
        else:
            cur_bare = 0

    print("## Dialogue & Narration Balance")
    print(f"  Quoted word share:  {(quoted_words / total_words) * 100:.1f}%")
    if paras:
        print(f"  Paragraphs w/quote: {(dialogue_paras / len(paras)) * 100:.0f}%")
    print(f"  Longest bare run:   {max_bare_run} consecutive untagged dialogue paragraphs")
    print()

    # Openers (separating coordinating connectives vs subordinators)
    opener_counts: Counter[str] = Counter()
    coord_words: Counter[str] = Counter()
    ing_openers = 0
    total_openers = 0
    for s in sents:
        m = WORD_RE.search(s)
        if not m:
            continue
        w = m.group(0).replace("’", "'").lower()
        total_openers += 1
        if w in COORD_OPENERS:
            opener_counts["coord"] += 1
            coord_words[w] += 1
        elif w in SUBORD_OPENERS:
            opener_counts["subord"] += 1
        elif w in PRONOUN_OPENERS:
            opener_counts["pronoun"] += 1
        elif w in ARTICLE_OPENERS:
            opener_counts["article"] += 1
        elif w in PREP_OPENERS:
            opener_counts["prep"] += 1
        else:
            opener_counts["other"] += 1
        if len(w) > 4 and w.endswith("ing"):
            ing_openers += 1

    print("## Sentence Openers")
    if total_openers:
        top_coords = ", ".join(f"{k}:{v}" for k, v in coord_words.most_common(5)) or "none"
        print(
            f"  Coordinating (And/But/So/Or/Yet): {opener_counts['coord']} "
            f"({opener_counts['coord'] / total_openers * 100:.1f}%) [{top_coords}]"
        )
        print(
            f"  Subordinating (When/If/As/...):   {opener_counts['subord']} "
            f"({opener_counts['subord'] / total_openers * 100:.1f}%)"
        )
        print(
            f"  Pronouns:                         {opener_counts['pronoun']} "
            f"({opener_counts['pronoun'] / total_openers * 100:.1f}%)"
        )
        print(
            f"  Articles/Demonstratives:          {opener_counts['article']} "
            f"({opener_counts['article'] / total_openers * 100:.1f}%)"
        )
        print(
            f"  Prepositions (In/On/At/...):      {opener_counts['prep']} "
            f"({opener_counts['prep'] / total_openers * 100:.1f}%)"
        )
        print(
            f"  Other (names/verbs/adverbs):      {opener_counts['other']} "
            f"({opener_counts['other'] / total_openers * 100:.1f}%)"
        )
        print(
            f"  -ing participial openers:         {ing_openers} "
            f"({ing_openers / total_openers * 100:.1f}%)"
        )
    print()

    # Punctuation per 1k words
    per_1k = 1000.0 / total_words
    em_dashes = len(re.findall(r"—|--", prose))
    semicolons = prose.count(";")
    colons = prose.count(":")
    questions = prose.count("?")
    exclaims = prose.count("!")
    ellipses = len(re.findall(r"…|\.\.\.", prose))
    parens = prose.count("(")

    print("## Punctuation (per 1,000 words)")
    print(f"  Em-dashes (—/--):   {em_dashes * per_1k:.1f}  ({em_dashes} raw)")
    print(f"  Semicolons (;):     {semicolons * per_1k:.1f}  ({semicolons} raw)")
    print(f"  Colons (:):         {colons * per_1k:.1f}  ({colons} raw)")
    print(f"  Questions (?):      {questions * per_1k:.1f}  ({questions} raw)")
    print(f"  Exclamations (!):   {exclaims * per_1k:.1f}  ({exclaims} raw)")
    print(f"  Ellipses (…/...):   {ellipses * per_1k:.1f}  ({ellipses} raw)")
    print(f"  Parentheses (():    {parens * per_1k:.1f}  ({parens} raw)")
    print()

    # Voice-retention / drift signals
    contractions = len(CONTRACTION_RE.findall(prose))
    ly_adverbs = sum(
        1 for w in all_words if LY_ADVERB_RE.fullmatch(w) and w not in LY_NON_ADVERBS
    )
    ing_after_comma = len(re.findall(r",\s+[a-z]{3,}ing\b", prose))
    word_counts = Counter(all_words)

    print("## Register, Contractions & Drift Markers")
    print(f"  Contractions/100w:  {(contractions / total_words) * 100:.2f}  ({contractions} raw)")
    print(f"  -ly adverbs/1k:     {ly_adverbs * per_1k:.1f}  ({ly_adverbs} raw)")
    print(f"  ', ...-ing' tails/1k: {ing_after_comma * per_1k:.1f}  ({ing_after_comma} raw)")
    print(f"  MATTR (500w TTR):   {mattr(all_words, 500):.3f}")
    for group_label, vocab in PRONOUN_GROUPS.items():
        cnt = sum(word_counts[v] for v in vocab)
        print(f"  {group_label:<32} {cnt:>5} ({(cnt / total_words) * 100:.1f}%)")
    print()


def extract_speaker_by_tag(outside_text: str) -> str | None:
    candidates: list[str] = []
    if re.search(rf"\bI\s+(?:{SPEECH_VERBS})\b", outside_text):
        candidates.append("Narrator (I)")
    for regex in (TAG_AFTER_RE, TAG_BEFORE_RE):
        for m in regex.finditer(outside_text):
            name = m.group(1).strip()
            first = name.split()[0]
            if first not in NON_NAMES:
                candidates.append(name)
    unique = set(candidates)
    if len(unique) == 1:
        return next(iter(unique))
    return None


def print_voice_stats(prose: str, min_lines: int) -> None:
    paras = get_paragraphs(prose)
    speaker_lines: dict[str, list[str]] = defaultdict(list)
    unattributed_paras: list[tuple[str, str]] = []
    total_quoted_paras = 0

    for p in paras:
        quotes = QUOTED_SPAN_RE.findall(p)
        if not quotes:
            continue
        total_quoted_paras += 1
        outside = QUOTED_SPAN_RE.sub(" ", p)
        joined_quotes = " ".join(quotes)
        speaker = extract_speaker_by_tag(outside)
        if speaker:
            speaker_lines[speaker].append(joined_quotes)
        else:
            unattributed_paras.append((outside, joined_quotes))

    # Second pass: attribute single-character action beats only when exactly one
    # already-confirmed speaker name appears in the paragraph's narration.
    known_names = [s for s in speaker_lines if s != "Narrator (I)"]
    unattributed = 0
    for outside, joined_quotes in unattributed_paras:
        hits = [
            name
            for name in known_names
            if re.search(rf"\b{re.escape(name)}\b", outside)
        ]
        if len(hits) == 1 and not re.search(r"\bI\b", outside):
            speaker_lines[hits[0]].append(joined_quotes)
        else:
            unattributed += 1

    print("## Per-Speaker Dialogue Separation (--voices)")
    print(
        f"  Attributed paragraphs: {total_quoted_paras - unattributed}/{total_quoted_paras} "
        f"(unattributed skipped, never guessed)"
    )

    eligible = {s: lines for s, lines in speaker_lines.items() if len(lines) >= min_lines}
    if not eligible:
        print(f"  (no speaker reached >= {min_lines} unambiguously attributed dialogue paragraphs)")
        print()
        return

    all_speaker_words: dict[str, Counter[str]] = {}
    all_speaker_totals: dict[str, int] = {}
    cast_word_counts: Counter[str] = Counter()
    cast_total_words = 0
    metrics: dict[str, dict[str, float]] = {}

    for speaker, lines in sorted(eligible.items(), key=lambda item: -len(item[1])):
        joined = " ".join(lines)
        w_list = get_words(joined)
        s_list = get_sentences(joined)
        s_lens = [len(get_words(s)) for s in s_list if get_words(s)]
        mean_len = statistics.fmean(s_lens) if s_lens else 0.0
        contr = (len(CONTRACTION_RE.findall(joined)) / len(w_list) * 100) if w_list else 0.0
        q_pct = (sum(1 for l in lines if "?" in l) / len(lines)) * 100
        e_pct = (sum(1 for l in lines if "!" in l) / len(lines)) * 100

        content_counts = Counter(w for w in w_list if w not in STOPWORDS and len(w) >= 3)
        all_speaker_words[speaker] = content_counts
        all_speaker_totals[speaker] = max(len(w_list), 1)
        cast_word_counts.update(content_counts)
        cast_total_words += len(w_list)

        metrics[speaker] = {
            "lines": float(len(lines)),
            "mean_len": mean_len,
            "contr": contr,
            "q_pct": q_pct,
            "e_pct": e_pct,
        }

    print()
    for speaker, m in metrics.items():
        other_total = max(cast_total_words - all_speaker_totals[speaker], 1)
        sigs: list[tuple[float, str, int]] = []
        for word, cnt in all_speaker_words[speaker].items():
            if cnt < 2:
                continue
            sp_rate = cnt / all_speaker_totals[speaker]
            other_cnt = cast_word_counts[word] - cnt
            other_rate = other_cnt / other_total
            ratio = sp_rate / other_rate if other_rate > 0 else 99.0
            if ratio > 2.0:
                sigs.append((ratio, word, cnt))
        sigs.sort(key=lambda item: (-item[2], -item[0], item[1]))
        sig_str = ", ".join(f"{w}({c})" for _, w, c in sigs[:6]) or "none"
        print(
            f"  - {speaker:<16} {int(m['lines']):>3} lines | "
            f"sent {m['mean_len']:>4.1f}w | contr {m['contr']:>4.1f}/100w | "
            f"? {m['q_pct']:>4.0f}% | ! {m['e_pct']:>4.0f}% | sig: {sig_str}"
        )

    # Heuristic voice-sound-alike collision check (inspired by danjdewhurst/story-skills)
    names = list(metrics.keys())
    collisions: list[str] = []
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            a, b = metrics[names[i]], metrics[names[j]]
            if (
                abs(a["mean_len"] - b["mean_len"]) < 1.5
                and abs(a["contr"] - b["contr"]) < 1.5
                and abs(a["q_pct"] - b["q_pct"]) < 10.0
                and abs(a["e_pct"] - b["e_pct"]) < 10.0
            ):
                collisions.append(f"{names[i]} <-> {names[j]}")

    print()
    if collisions:
        print("  voice-sound-alike warnings (check with cover-the-tags):")
        for pair in collisions:
            print(f"    * {pair}")
    else:
        print("  voice-sound-alike warnings: none")
    print()


def main() -> int:
    args = parse_args()
    chunks: list[str] = []
    labels: list[str] = []
    for raw_path in args.files:
        path = Path(raw_path)
        if not path.is_file():
            print(f"File not found: {path}", file=sys.stderr)
            return 1
        chunks.append(clean_markdown(path.read_text(encoding="utf-8", errors="ignore")))
        labels.append(path.name)

    combined = "\n\n".join(chunks)
    label = labels[0] if len(labels) == 1 else f"{len(labels)} files ({labels[0]} ... {labels[-1]})"
    print_prose_stats(label, combined)
    if args.voices:
        print_voice_stats(combined, args.min_lines)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

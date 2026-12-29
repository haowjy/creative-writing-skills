#!/usr/bin/env python3
"""Count sentence rhythm, dialogue, word choice and nearby repetition in
Markdown prose. English only; Python 3 standard library only.

Usage:
    python3 <style-creator folder>/scripts/style_stats.py <file.md> [more.md ...]
    python3 <style-creator folder>/scripts/style_stats.py --voices <file.md> [more.md ...]

Several files give one report on all of them, then a line per file.

Counting rules:
- Left out: front matter, comments, fenced code, headings, tables, images, a
  leading [Notes](...) line, link addresses. Link labels count.
- Words: "don't" is one word, "half-open" is two, a number is one.
- A sentence ends at . ! ? or an ellipsis, plus any closing quotes, when a new
  sentence follows, and at the end of every paragraph. Titles and initials
  ("Mr. Hale", "J. R. Hale") don't end one. "Stop!" Hale said. is one sentence.
- Dialogue is text in double or single quotes, whichever the prose uses, whose
  closing quote follows punctuation or comes before a dash. Quoted titles and
  single words are not dialogue.
- --voices uses only tags that name the speaker ("Hale said", "said Hale",
  "I said"). It never works out who "he" is or who speaks an untagged line.

When it can't read something, it prints "not measured" or a "Check:" line.
"""

from __future__ import annotations

import argparse
import html
import re
import statistics
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from itertools import groupby
from pathlib import Path

# Raise this when a change to the rules moves the numbers, so a saved baseline
# shows that it needs recounting.
RULES = 2

# ---------- word lists ----------


def vocab(text: str) -> frozenset[str]:
    return frozenset(text.split())


PRONOUNS = {
    "I/me/my": vocab("i me my mine myself"),
    "we/us/our": vocab("we us our ours ourselves"),
    "you/your": vocab("you your yours yourself yourselves"),
    "he/him/his": vocab("he him his himself"),
    "she/her": vocab("she her hers herself"),
    "they/them": vocab("they them their theirs themselves themself"),
    "it/its": vocab("it its itself"),
}
ALL_PRONOUNS = frozenset().union(*PRONOUNS.values())
COORDINATORS = vocab("and but so or yet nor")
OPENERS = {
    "pronoun": ALL_PRONOUNS,
    "the/a/this/that": vocab("the a an this that these those"),
    "and/but/so/or": COORDINATORS,
    "when/if/as": vocab(
        "because although though while when if after before since until as once unless whereas"
    ),
    "preposition": vocab(
        "in on at to from with by for of into over under through between around across behind "
        "beneath beside against without within during toward towards near past down up out off "
        "inside outside along among upon"
    ),
}
FUNCTION_WORDS = ALL_PRONOUNS.union(*OPENERS.values()) | vocab(
    "is am are was were be been being have has had do does did will would could should can may "
    "might must not no yes just like about what who whom whose which where why how all one two "
    "there here now then than too very some any every each other another own same such only "
    "even ever never still again back also well more most much many"
)
# Too common in fiction for a reader to hear as an echo.
UNHEARD = FUNCTION_WORDS | vocab(
    "said asked nothing something anything everything someone anyone everyone nobody everybody "
    "somebody anybody always maybe going really around"
)
NOT_ADVERBS = vocab(
    "only early family friendly unfriendly likely unlikely lovely lonely ugly holy daily reply "
    "supply apply imply comply multiply belly rally tally jolly folly silly chilly hilly deadly "
    "elderly ghostly heavenly lively manly monthly nightly orderly timely weekly yearly curly "
    "burly surly ghastly costly homely godly worldly scholarly cowardly stately measly woolly "
    "bodily melancholy butterfly dragonfly assembly anomaly monopoly bully jelly gully sully "
    "italy july lily emily billy kelly molly polly sally wally"
)
NOT_PARTICIPLES = vocab(
    "nothing something anything everything during morning evening thing string spring bring "
    "sling sting swing cling fling king ring sing wing ceiling darling sibling wedding building"
)
TITLES = (
    "Mr|Mrs|Ms|Mx|Dr|Prof|St|Mt|Capt|Lt|Sgt|Cpl|Pvt|Maj|Col|Gen|Cmdr|Rev|Hon|Fr|Gov|Sen|Rep|"
    "Insp|Supt|Messrs|Mme|Mlle"
)
NOT_NAMES = FUNCTION_WORDS | vocab(
    "someone anyone everyone nobody everybody somebody anybody man woman boy girl voice voices "
    "nothing something suddenly finally later once"
) | vocab(TITLES.lower().replace("|", " "))

# ---------- patterns ----------

LETTER = r"[^\W\d_]"
WORD_RE = re.compile(rf"{LETTER}+(?:['’]{LETTER}+)*|\d+(?:[.,:]\d+)*")
CJK_RE = re.compile(r"[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]")
CONTRACTION_RE = re.compile(
    r"\b(?:\w+(?:['’]\w+)?['’](?:t|re|ve|ll|d|m)"
    r"|(?:it|that|there|here|what|who|where|when|why|how|he|she|let)['’]s)\b",
    re.IGNORECASE,
)
ING_TAIL_RE = re.compile(r",\s+([a-z]{2,}ing)\b")
PUNCTUATION = {
    "em-dash": re.compile(r"—|(?<!-)--(?!-)|(?<=\s)–(?=\s)"),
    "semicolon": re.compile(r";"),
    "colon": re.compile(r":(?!\d)"),
    "?": re.compile(r"\?"),
    "!": re.compile(r"!"),
    "ellipsis": re.compile(r"…|\.{3,}|\.(?: \.){2,}"),
    "parenthesis": re.compile(r"\("),
}

TITLE_END_RE = re.compile(rf"\b(?:{TITLES})$")
ABBREVIATION_END_RE = re.compile(r"\b(?:etc|vs|approx|vol|ch|inc|ltd|co|dept|a\.m|p\.m|Jr|Sr)$")
NEVER_LAST_RE = re.compile(r"\b(?:e\.g|i\.e|cf)$", re.IGNORECASE)
INITIAL_END_RE = re.compile(r"(?:^|[^\w'’])(?:[A-HJ-Z]|(?:[A-Z]\.)+[A-Z])$")
SENTENCE_END_RE = re.compile(
    r"(?P<mark>[.!?…]+(?: \.)*)(?P<close>[\"”'’)\]]*)\s+(?=[\"“'‘’(\[—–]*(?P<next>\w))"
)

SPEECH_VERBS = (
    r"sa(?:id|ys)|ask(?:ed|s)|repl(?:ied|ies)|answer(?:ed|s)|whisper(?:ed|s)|mutter(?:ed|s)|"
    r"snap(?:ped|s)|shout(?:ed|s)|yell(?:ed|s)|call(?:ed|s)|add(?:ed|s)|continue[ds]|"
    r"laugh(?:ed|s)|sigh(?:ed|s)|groan(?:ed|s)|bark(?:ed|s)|hiss(?:ed|es)|growl(?:ed|s)|"
    r"murmur(?:ed|s)|blurt(?:ed|s)|cuts? in|interrupt(?:ed|s)|t(?:old|ells)|warn(?:ed|s)|"
    r"demand(?:ed|s)|insist(?:ed|s)|admit(?:ted|s)|offer(?:ed|s)|agree[ds]|protest(?:ed|s)|"
    r"grumble[ds]|drawl(?:ed|s)|scoff(?:ed|s)|cr(?:ied|ies)|scream(?:ed|s)|explain(?:ed|s)|"
    r"repeat(?:ed|s)|suggest(?:ed|s)|announce[ds]|mumble[ds]|exclaim(?:ed|s)|declare[ds]"
)
NAME_WORD = r"(?:[A-Z]['’])?[A-ZÀ-ÖØ-Þ]\w+"
NAME = rf"(?:(?:{TITLES})\.?\s+)?{NAME_WORD}(?:[ -]{NAME_WORD})?"
SPEAKER = (
    rf"(?:I|[Hh]e|[Ss]he|[Tt]hey|[Ww]e|[Yy]ou|[Ii]t|{NAME}|"
    r"(?:[Tt]he|[Aa]n?|[Mm]y|[Hh]is|[Hh]er|[Tt]heir|[Oo]ur|[Yy]our)\s+[\w-]+(?:\s[\w-]+)?)"
)
SPEAKER_VERB = rf"\s+(?:\w+ly\s+)?(?:{SPEECH_VERBS})\b(?!\s+nothing\b)"
TAG_AFTER_RE = re.compile(
    rf"\s*[—–]?\s*(?:({SPEAKER}){SPEAKER_VERB}"
    rf"|(?:{SPEECH_VERBS})\s+({SPEAKER})\b(?!['’]s|\s+and\s+(?:I|[A-Z])))"
)
TAG_BEFORE_RE = re.compile(
    rf"(?:^|[.!?…,;]\s+|\b(?:and|then|but)\s+)({SPEAKER}){SPEAKER_VERB}[^.!?…]*[,:]\s*$"
)

# ---------- Markdown to paragraphs ----------


@dataclass
class Paragraph:
    text: str
    file: str
    line: int
    speech: list[tuple[int, int]] = field(default_factory=list)
    sentences: list[str] = field(default_factory=list)

    @property
    def spoken(self) -> str:
        """The spoken text, with a comma that closes a quote before a finished
        tag ("Sit," he said. "Eat.") read as the period it stands for."""
        parts: list[str] = []
        for i, (start, end) in enumerate(self.speech):
            inner = self.text[start:end].strip()
            following = self.speech[i + 1 : i + 2]
            if following and inner.endswith(","):
                if self.text[end + 1 : following[0][0] - 1].rstrip().endswith((".", "!", "?")):
                    inner = inner[:-1] + "."
            parts.append(inner)
        return " ".join(parts)

    @property
    def narration(self) -> str:
        parts, at = [], 0
        for start, end in self.speech:
            parts.append(self.text[at : start - 1])
            at = end + 1
        return " ".join([*parts, self.text[at:]])


SKIP = "\0"  # a line that held only something removed: neither text nor a blank line
FENCE_RE = re.compile(r"[ \t]{0,3}(`{3,}|~{3,})")
COMMENT_RE = re.compile(r"<!--.*?-->|%%.*?%%", re.DOTALL)


def prose_lines(raw: str) -> list[str]:
    """One entry per line of the file, so that line numbers still match."""
    lines = raw.splitlines()
    if len(lines) > 1 and lines[0].strip() == "---" and re.match(r"[\w-]+:", lines[1]):
        end = next((i for i, line in enumerate(lines[1:], 1) if line.strip() == "---"), None)
        if end:
            lines[: end + 1] = [""] * (end + 1)

    fence = ""
    for i, line in enumerate(lines):
        mark = FENCE_RE.match(line)
        if fence:
            if mark and mark[1].startswith(fence):
                fence = ""
            lines[i] = ""
        elif mark:
            fence, lines[i] = mark[1], ""

    text = COMMENT_RE.sub(lambda m: SKIP + ("\n" + SKIP) * m[0].count("\n"), "\n".join(lines))
    lines = [
        (line.replace(SKIP, "") if line.replace(SKIP, "").strip() else SKIP) if SKIP in line else line
        for line in text.split("\n")
    ]
    first = next((i for i, line in enumerate(lines) if line.strip(" \t" + SKIP)), None)
    if first is not None and re.fullmatch(r"\s*\[Notes\]\([^)]*\)\s*", lines[first]):
        lines[first] = SKIP
    return [strip_markup(line) for line in lines]


def strip_markup(line: str) -> str:
    if re.match(r"\s{0,3}#{1,6}(\s|$)|\s*\||\s*\[[^\]]+\]:\s|\s*=+\s*$|\s*([-*_~])(\s*\2){2,}\s*$", line):
        return ""
    line = re.sub(r"^\s*(?:>\s*)+", "", line)
    line = re.sub(r"^\s*(?:[-*+]|\d+[.)])\s+(?=\S)", "", line)
    line = re.sub(r"!\[[^\]]*\]\([^)]*\)|!\[\[[^\]]*\]\]|\[\^[^\]]+\]", "", line)
    line = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]+)\]\]", r"\1", line)
    line = re.sub(r"\[([^\]]+)\](?:\((?:[^()]|\([^()]*\))*\)|\[[^\]]*\])", r"\1", line)
    line = re.sub(r"</?[A-Za-z][^>]*>|<?https?://[^\s>]+>?", "", line)
    return html.unescape(line)


def strip_emphasis(text: str) -> str:
    text = re.sub(r"(?<!\\)(\*{1,3})(?=\S)(.+?)(?<=\S)(?<!\\)\1", r"\2", text)
    text = re.sub(r"(?<![\w\\])(_{1,3})(?=\S)(.+?)(?<=\S)\1(?!\w)", r"\2", text)
    return re.sub(r"\\([!-/:-@\[-`{-~])", r"\1", text)


def read_paragraphs(path: Path, notes: list[str]) -> list[Paragraph]:
    raw = path.read_text(encoding="utf-8-sig")
    lines = prose_lines(raw)
    text = "\n".join(lines)
    cjk = len(CJK_RE.findall(text))
    if cjk > len(words(text)):
        notes.append(f"{path.name} is mostly Chinese, Japanese or Korean, so it was not measured.")
        return []
    if cjk:
        notes.append(f"{path.name}: {cjk} Chinese, Japanese or Korean characters were not counted.")
    if any(re.search(r"<!--|-->|%%", line) for line in lines):
        notes.append(f"{path.name} has a comment that isn't closed; its text was counted as prose.")

    blocks: list[list[tuple[int, str]]] = []
    for blank, group in groupby(enumerate(lines, 1), key=lambda item: not item[1].strip()):
        kept = [(n, line) for n, line in group if line != SKIP]
        if not blank and kept:
            blocks.append(kept)

    # Pasted drafts often start each paragraph on a new line with no blank line
    # between. Wrapped text rarely ends a line where a sentence ends.
    inner_ends = [line for block in blocks for _, line in block[:-1]]
    sentence_ends = sum(bool(re.search(r"[.!?…—][\"”'’*_)]*\s*$", line)) for line in inner_ends)
    if len(inner_ends) >= 3 and sentence_ends > len(inner_ends) * 0.6:
        blocks = [[item] for block in blocks for item in block]
        notes.append(f"{path.name}: each line was read as a paragraph, because lines end where sentences do.")

    paragraphs = []
    for block in blocks:
        text = strip_emphasis(" ".join(line.strip() for _, line in block))
        if words(text):
            paragraphs.append(Paragraph(text, path.name, block[0][0]))
    return paragraphs


# ---------- words and sentences ----------


def words(text: str) -> list[str]:
    return [w.replace("’", "'").lower() for w in WORD_RE.findall(CJK_RE.sub(" ", text))]


def stem(word: str) -> str:
    """"i'd" counts as "i", "that's" as "that"."""
    return word.split("'")[0]


def ends_sentence(text: str, m: re.Match[str]) -> bool:
    before = text[max(0, m.start() - 24) : m.start()]
    following, closed = m["next"], m["close"]
    if m["mark"] == "." and not closed:
        if TITLE_END_RE.search(before) or NEVER_LAST_RE.search(before) or INITIAL_END_RE.search(before):
            return False
        if before.endswith(("No", "no")) and following.isdigit():
            return False
        if ABBREVIATION_END_RE.search(before):
            return following.isupper()
        return True
    if m["mark"] != "." and re.search(r"[\"”'’]", closed):
        tag = TAG_AFTER_RE.match(text, m.end())
        if tag and named_speaker(tag[1] or tag[2]):
            return False
    if not re.search(r"[!?]", m["mark"]) and m["mark"] != ".":
        stammer = re.search(r"\w+$", before)
        if stammer and re.match(rf"{re.escape(stammer[0])}\b", text[m.end() :], re.IGNORECASE):
            return False
    return following.isupper() or following.isdigit()


def split_sentences(text: str) -> list[str]:
    parts, at = [], 0
    for m in SENTENCE_END_RE.finditer(text):
        if ends_sentence(text, m):
            parts.append(text[at : m.end()].strip())
            at = m.end()
    parts.append(text[at:].strip())
    return [part for part in parts if words(part)]


# ---------- dialogue ----------

# Dropped-letter words that open with an apostrophe, not a quote.
ELISION_RE = re.compile(
    r"(?:em|til|cause|cos|coz|bout|round|n|im|er|ave|ad|ere|nuff|[Tt]is|[Tt]was|[Tt]were)\b|\d0s"
)
OTHER_MARKS_RE = re.compile(r"[«»„「『—–]")


def find_speech(text: str, single: bool, continues: bool) -> tuple[list[tuple[int, int]], bool]:
    """Spoken spans in one paragraph (without their quotes), and whether a quote
    has no partner. `continues` says the next paragraph opens with a quote, which
    is how a speech that runs on leaves this one open."""
    marks = "'‘’" if single else '"“”'
    spans: list[tuple[int, int]] = []
    start: int | None = None
    unmatched = False
    for i, char in enumerate(text):
        if char not in marks:
            continue
        prev, after = text[i - 1 : i], text[i + 1 : i + 2]
        opens = bool(after.strip()) and (not prev or prev.isspace() or prev in "([—–-\"“'‘")
        closes = bool(prev.strip()) and not after.isalnum()
        if opens and closes:
            opens = char in "“‘" or (char in "\"'" and after.isalnum())
        if single and opens:
            opens = char != "’" and not (i and ELISION_RE.match(text, i + 1))
        if opens:
            unmatched |= start is not None and not single
            start = i + 1
        elif closes or (start is not None and not single):
            punctuated = prev in ".,!?…—–-;:\"”'’" or after in ("—", "–") or text[i + 1 : i + 3] == "--"
            if single and not punctuated:
                continue  # an apostrophe ("the dogs' bowl") or a quoted word
            if start is None:
                unmatched = True
            elif punctuated:
                spans.append((start, i))
            start = None
    if start is not None:
        if continues:
            spans.append((start, len(text)))
        elif not single or start == 1:
            unmatched = True
    return spans, unmatched


def mark_speech(paragraphs: list[Paragraph], notes: list[str]) -> str | None:
    """Fill in each paragraph's speech. Returns the quote style, or None when
    dialogue can't be measured."""

    def scan(single: bool) -> list[tuple[list[tuple[int, int]], bool]]:
        marks = "'‘" if single else '"“'
        return [
            find_speech(p.text, single, i + 1 < len(paragraphs) and paragraphs[i + 1].text[0] in marks)
            for i, p in enumerate(paragraphs)
        ]

    def score(found: list[tuple[list[tuple[int, int]], bool]]) -> int:
        return sum(len(spans) + bool(spans and spans[0][0] == 1) for spans, _ in found)

    double, single = scan(False), scan(True)
    style = "single" if score(single) > score(double) else "double"
    main, other = (single, double) if style == "single" else (double, single)
    spoken = sum(bool(spans) for spans, _ in main)
    unmatched = [p for p, (_, bad) in zip(paragraphs, main) if bad]
    foreign = sum(bool(OTHER_MARKS_RE.match(p.text)) for p in paragraphs)
    if foreign >= 3 and foreign > spoken:
        notes.append(f"{foreign} paragraphs open with a dash or marks like « or „, which the script can't read as speech.")
        return None
    if unmatched and len(unmatched) > spoken * 0.2:
        notes.append(f"too many quotes have no partner to tell speech from narration ({places(unmatched)}).")
        return None
    if not spoken:
        notes.append("no quoted speech found. If characters speak here, the script can't read how it is marked.")
        return None

    if unmatched:
        notes.append(f"a quote has no partner, so dialogue there may be miscounted ({places(unmatched)}).")
    if foreign >= 3:
        notes.append(f"{foreign} paragraphs open with a dash or marks like « or „; any speech in them was not counted.")
    stray = [
        p
        for p, (spans, _), (others, _) in zip(paragraphs, main, other)
        if any(not any(a <= s < b for a, b in spans) for s, _ in others)
    ]
    if len(stray) >= 2:
        notes.append(f"the prose uses {style} quotes; speech in the other kind was not counted ({places(stray)}).")
    for paragraph, (spans, _) in zip(paragraphs, main):
        paragraph.speech = spans
    return style


def places(paragraphs: list[Paragraph]) -> str:
    several = len({p.file for p in paragraphs}) > 1
    shown = [f"{p.file}:{p.line}" if several else str(p.line) for p in paragraphs[:5]]
    more = f" and {len(paragraphs) - 5} more" if len(paragraphs) > 5 else ""
    return ("" if several else "line ") + ", ".join(shown) + more


def longest_bare_run(paragraphs: list[Paragraph]) -> int:
    runs = groupby(paragraphs, key=lambda p: (p.file, bool(p.speech) and not words(p.narration)))
    return max((len(list(run)) for (_, bare), run in runs if bare), default=0)


# ---------- report ----------


def percentile(values: list[int], share: float) -> float:
    ordered = sorted(values)
    at = (len(ordered) - 1) * share
    low = int(at)
    high = min(low + 1, len(ordered) - 1)
    return ordered[low] + (ordered[high] - ordered[low]) * (at - low)


def mattr(tokens: list[str], window: int = 500) -> float:
    counts = Counter(tokens[:window])
    total = len(counts)
    for leaving, entering in zip(tokens, tokens[window:]):
        counts[leaving] -= 1
        if not counts[leaving]:
            del counts[leaving]
        counts[entering] += 1
        total += len(counts)
    return total / (len(tokens) - window + 1) / window


def opener_kinds(sentences: list[str]) -> Counter[str]:
    kinds: Counter[str] = Counter()
    for sentence in sentences:
        first = stem(words(sentence)[0])
        kinds[next((kind for kind, group in OPENERS.items() if first in group), "other")] += 1
    return kinds


def name_words(sentences: list[str]) -> set[str]:
    """Words capitalized inside a sentence and never written in lowercase."""
    capitalized: set[str] = set()
    lowercase: set[str] = set()
    for sentence in sentences:
        for i, word in enumerate(WORD_RE.findall(sentence)):
            if word[0].islower():
                lowercase.add(word)
            elif i:
                capitalized.add(word.lower())
    return capitalized - lowercase


def repetitions(paragraphs: list[Paragraph], names: set[str], window: int) -> list[str]:
    found = []
    several = len({p.file for p in paragraphs}) > 1
    for file, group in groupby(paragraphs, key=lambda p: p.file):
        uses: dict[str, list[tuple[int, int]]] = defaultdict(list)
        for i, paragraph in enumerate(group):
            for word in words(paragraph.text):
                if len(word) >= 5 and word.isalpha() and word not in UNHEARD and word not in names:
                    uses[word].append((i, paragraph.line))
        for word, spots in uses.items():
            # Join uses into one cluster while any three in a row fit the window.
            clusters: list[list[tuple[int, int]]] = []
            for k in range(len(spots) - 2):
                if spots[k + 2][0] - spots[k][0] >= window:
                    continue
                if clusters and spots[k][0] <= clusters[-1][-1][0] and spots[k + 1] in clusters[-1]:
                    clusters[-1].append(spots[k + 2])
                else:
                    clusters.append(list(spots[k : k + 3]))
            for cluster in clusters:
                first, last = cluster[0][1], cluster[-1][1]
                where = f"line {first}" if first == last else f"lines {first}-{last}"
                found.append((-len(cluster), cluster[-1][0] - cluster[0][0], word, f"{file} {where}" if several else where))
    return [f"{word} {-count}x ({where})" for count, _, word, where in sorted(found)]


def pct(part: float, whole: float) -> str:
    return f"{part / whole * 100:.1f}%" if whole else "0.0%"


def report(label: str, paragraphs: list[Paragraph], notes: list[str], window: int) -> str | None:
    text = "\n\n".join(p.text for p in paragraphs)
    tokens = words(text)
    if not tokens:
        print("\n".join([f"{label}: no English prose to measure.", *(f"Check: {note}" for note in notes)]))
        return None
    english = len(tokens) < 50 or sum(stem(w) in FUNCTION_WORDS for w in tokens) > len(tokens) * 0.25
    if not english:
        notes.append("this doesn't read as English, so openers, word choice and pronouns were not measured.")

    style = mark_speech(paragraphs, notes)
    sentences = [s for p in paragraphs for s in p.sentences]
    lengths = [len(words(s)) for s in sentences]
    sizes = [len(words(p.text)) for p in paragraphs]
    total = len(tokens)

    print(f"{label}: {total:,} words, {len(lengths):,} sentences, {len(sizes):,} paragraphs (style_stats.py rules {RULES})")
    if total < 2000:
        notes.append(f"{'under 1,000' if total < 1000 else 'under 2,000'} words is a thin sample for a voice baseline.")
    for note in notes:
        print(f"Check: {note}")
    print(
        f"Sentences: mean {statistics.fmean(lengths):.1f}w, median {statistics.median(lengths):g}w, "
        f"std dev {statistics.pstdev(lengths):.1f}, range {min(lengths)}-{max(lengths)}w; "
        f"7w or less {pct(sum(n <= 7 for n in lengths), len(lengths))}, "
        f"25w or more {pct(sum(n >= 25 for n in lengths), len(lengths))}"
    )
    print(
        f"Paragraphs: median {statistics.median(sizes):g}w, 90th percentile {percentile(sizes, 0.9):.0f}w; "
        f"one sentence {pct(sum(len(p.sentences) == 1 for p in paragraphs), len(paragraphs))}"
    )
    if style:
        print(
            f"Dialogue ({style} quotes): {pct(sum(len(words(p.spoken)) for p in paragraphs), total)} of words, "
            f"{pct(sum(bool(p.speech) for p in paragraphs), len(paragraphs))} of paragraphs; "
            f"longest run with no narration {longest_bare_run(paragraphs)} paragraphs"
        )
    else:
        print("Dialogue: not measured")

    if english:
        kinds = opener_kinds(sentences)
        firsts = [words(s)[0] for s in sentences]
        print(
            "Sentence openers: "
            + ", ".join(f"{kind} {pct(kinds[kind], len(firsts))}" for kind in [*OPENERS, "other"])
            + f"; -ing word {pct(sum(map(is_participle, firsts)), len(firsts))}"
        )
    print(
        "Punctuation per 1,000 words: "
        + ", ".join(f"{name} {len(regex.findall(text)) / total * 1000:.1f}" for name, regex in PUNCTUATION.items())
    )
    names = name_words(sentences)
    if english:
        adverbs = sum(len(w) >= 5 and w.endswith("ly") and w not in NOT_ADVERBS and w not in names for w in tokens)
        tails = sum(is_participle(word) for word in ING_TAIL_RE.findall(text))
        variety = f"{mattr(tokens):.3f}" if total >= 500 else "not measured under 500 words"
        print(
            f"Word choice: contractions {len(CONTRACTION_RE.findall(text)) / total * 100:.1f} per 100 words, "
            f"-ly adverbs {adverbs / total * 1000:.1f} and \", ...ing\" {tails / total * 1000:.1f} per 1,000; "
            f"different words per 500: {variety}"
        )
        groups = {"all text": tokens}
        if style:
            groups["outside quotes"] = [w for p in paragraphs for w in words(p.narration)]
        for where, group in groups.items():
            counts = Counter(map(stem, group))
            print(
                f"Pronouns, {where}: "
                + ", ".join(f"{name} {pct(sum(counts[w] for w in forms), len(group))}" for name, forms in PRONOUNS.items())
            )
    repeated = repetitions(paragraphs, names, window)
    print(
        f"Repeated 3+ times within {window} paragraphs: "
        + (", ".join(repeated[:12]) or "none")
        + (f", and {len(repeated) - 12} more" if len(repeated) > 12 else "")
    )
    return style


def is_participle(word: str) -> bool:
    return len(word) > 4 and word.endswith("ing") and word not in NOT_PARTICIPLES


def print_per_file(paragraphs: list[Paragraph], style: str | None) -> None:
    print("\nPer file: words, sentence mean / median / std dev, dialogue share of words, pronoun openers")
    for file, group in groupby(paragraphs, key=lambda p: p.file):
        members = list(group)
        sentences = [s for p in members for s in p.sentences]
        lengths = [len(words(s)) for s in sentences]
        total = sum(len(words(p.text)) for p in members)
        spoken = pct(sum(len(words(p.spoken)) for p in members), total) if style else "not measured"
        print(
            f"  {file}: {total:,}, {statistics.fmean(lengths):.1f} / {statistics.median(lengths):g} / "
            f"{statistics.pstdev(lengths):.1f}, {spoken}, {pct(opener_kinds(sentences)['pronoun'], len(sentences))}"
        )


# ---------- voices ----------


def named_speaker(who: str) -> str | None:
    if who == "I":
        return "I (narrator)"
    name = re.sub(rf"^(?:{TITLES})\.?\s+", "", who)
    return who if name[0].isupper() and name.split()[0].lower() not in NOT_NAMES else None


def tagged_speakers(paragraph: Paragraph) -> set[str | None]:
    """Speakers the tags give; None stands for a pronoun or a description."""
    found: set[str | None] = set()
    at = 0
    for start, end in paragraph.speech:
        before = TAG_BEFORE_RE.search(paragraph.text[at : start - 1])
        if before:
            found.add(named_speaker(before[1]))
        if not paragraph.text[start:end].endswith("."):
            after = TAG_AFTER_RE.match(paragraph.text, end + 1)
            if after:
                found.add(named_speaker(after[1] or after[2]))
        at = end + 1
    return found


def print_voices(paragraphs: list[Paragraph], min_lines: int) -> None:
    lines: dict[str, list[str]] = defaultdict(list)
    spoken = unnamed = untagged = 0
    for paragraph in paragraphs:
        if not paragraph.speech:
            continue
        spoken += 1
        speakers = tagged_speakers(paragraph)
        if len(speakers) == 1 and None not in speakers:
            lines[speakers.pop()].append(paragraph.spoken)
        elif speakers:
            unnamed += 1
        else:
            untagged += 1

    named = spoken - unnamed - untagged
    print(
        f"\nVoices: {named} of {spoken} spoken paragraphs have a tag that names the speaker. Left out: {unnamed} "
        f'tagged only "he", "the woman" or two speakers, {untagged} with no tag.'
    )
    if named < spoken / 2:
        print("Check: these numbers cover less than half the dialogue. Judge the voices by reading the rest.")
    if len({p.file for p in paragraphs}) > 1 and "I (narrator)" in lines:
        print("Check: \"I\" is counted as one speaker across the files. Run each narrator's chapters separately.")

    measured: dict[str, tuple[float, float, float, float]] = {}
    vocabularies: dict[str, Counter[str]] = {}
    for speaker, said in sorted(lines.items(), key=lambda item: -len(item[1])):
        if len(said) < min_lines:
            continue
        tokens = [w for line in said for w in words(line)]
        lengths = [len(words(s)) for line in said for s in split_sentences(line)]
        if not lengths:
            continue
        vocabularies[speaker] = Counter(tokens)
        measured[speaker] = (
            statistics.fmean(lengths),
            sum(len(CONTRACTION_RE.findall(line)) for line in said) / len(tokens) * 100,
            sum("?" in line for line in said) / len(said) * 100,
            sum("!" in line for line in said) / len(said) * 100,
        )
    if not measured:
        print(f"No speaker is named on {min_lines} or more spoken paragraphs.")
        return

    for speaker, (length, contractions, asks, exclaims) in measured.items():
        own = vocabularies[speaker]
        rest = sum((c for s, c in vocabularies.items() if s != speaker), Counter())
        favorites = [
            f"{word} {count}x"
            for word, count in own.most_common()
            if count >= 2
            and len(word) >= 3
            and stem(word) not in FUNCTION_WORDS
            and "'" not in word
            and count / sum(own.values()) > 2 * rest[word] / max(sum(rest.values()), 1)
        ][:6]
        print(
            f"  {speaker}: {len(lines[speaker])} paragraphs, sentence mean {length:.1f}w, "
            f"contractions {contractions:.1f} per 100 words, with ? {asks:.0f}%, with ! {exclaims:.0f}%"
            + (f"; words the others use less: {', '.join(favorites)}" if favorites and len(measured) > 1 else "")
        )
    if len(measured) > 1:
        speakers = list(measured)
        alike = [
            f"{a} and {b}"
            for i, a in enumerate(speakers)
            for b in speakers[i + 1 :]
            if all(abs(x - y) < limit for x, y, limit in zip(measured[a], measured[b], (1.5, 1.5, 10, 10)))
        ]
        print(f"Close on all four numbers, so read them side by side: {'; '.join(alike) or 'none'}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("files", nargs="+", type=Path, help="Markdown files")
    parser.add_argument("--voices", action="store_true", help="also compare the speakers that dialogue tags name")
    parser.add_argument("--min-lines", type=int, default=5, help="named paragraphs a speaker needs for --voices (default 5)")
    parser.add_argument("--window", type=int, default=5, help="paragraphs to look for repeated words in (default 5)")
    args = parser.parse_args()
    if args.window < 1 or args.min_lines < 1:
        parser.error("--window and --min-lines must be 1 or more")

    notes: list[str] = []
    paragraphs: list[Paragraph] = []
    for path in args.files:
        try:
            paragraphs += read_paragraphs(path, notes)
        except OSError as error:
            print(f"Can't read {path}: {error.strerror}", file=sys.stderr)
            return 1
        except UnicodeDecodeError:
            print(f"Can't read {path}: it isn't UTF-8 text. Save it as UTF-8 and run again.", file=sys.stderr)
            return 1
    for paragraph in paragraphs:
        paragraph.sentences = split_sentences(paragraph.text)

    label = args.files[0].name if len(args.files) == 1 else f"{len(args.files)} files"
    style = report(label, paragraphs, notes, args.window)
    if len(args.files) > 1 and paragraphs:
        print_per_file(paragraphs, style)
    if args.voices and style:
        print_voices(paragraphs, args.min_lines)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

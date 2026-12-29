#!/usr/bin/env python3
"""Count sentence rhythm, dialogue, word choice and nearby repetition in
Markdown prose. English only; Python 3 standard library only.

Usage:
    python3 <style-creator folder>/scripts/style_stats.py <file.md> [more.md ...]
    python3 <style-creator folder>/scripts/style_stats.py --voices <file.md> [more.md ...]

Several files are each read on their own, then give one report on all of them
and a line per file.

Counting rules:
- Left out: front matter, comments, fenced code, # headings, tables, images, a
  leading [Notes](...) line, link addresses. Link labels count.
- Words: "don't" is one word, "half-open" is two, a number is one.
- A sentence ends at . ! ? or an ellipsis, plus any closing quotes, when a new
  sentence follows, at a quote cut off by a dash when one follows, and at the end
  of every paragraph. Titles ("Mr. Hale") don't end one. "Stop!" Hale said. is
  one sentence; a thought in italics, *Stop!* Hale thought. is two.
- Some ends can't be told: "Stop!" Hale begged. is one sentence and "Stop!" Hale
  ran. is two. After such a quote, a name and a speech verb go on the sentence
  and any other name starts one; an initial ("plan B. Hale ran") doesn't end one.
  The report counts these places and gives the range they leave open.
- Dialogue is text in double or single quotes, whichever the file uses more for
  speech, whose closing quote follows punctuation or comes before a dash. Quotes
  inside a quote are part of it. Other quoted titles and phrases are not dialogue.
- --voices counts a paragraph only when a tag that names one speaker ("Hale
  said", "said Hale", "I said") stands next to every quote in it. "Hale's father
  said" and "said Hale the baker" name nobody. It never works out who "he" is or
  who speaks an untagged line.

When it can't read something, it prints "not measured". A "Check:" line gives
the lines it may have read wrong.
"""

from __future__ import annotations

import argparse
import html
import re
import statistics
import sys
from bisect import bisect_left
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
MODALS = vocab("will would could should can may might must")
FUNCTION_WORDS = ALL_PRONOUNS.union(*OPENERS.values()) | MODALS | vocab(
    "is am are was were be been being have has had do does did not no yes just like about what who whom whose which where why how all one two "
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
# Capitalized before a speech verb, a modal can only be a name: "Will said".
NOT_NAMES = (FUNCTION_WORDS - MODALS) | vocab(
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
    r"(?P<mark>[.!?…]+(?: \.)*|[—–-]+(?=[\"”'’]))(?P<close>[\"”'’)\]]*)\s+"
    r"(?=(?:[\"“'‘’(\[—–…]|\.{3})*(?P<next>\w))"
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
NAME = (
    rf"(?:(?:{TITLES})\.?\s+)?{NAME_WORD}"
    rf"(?:[ -](?:(?:{TITLES})\.?\s+|(?!(?:{TITLES})\b)){NAME_WORD}){{0,2}}"
)
SPEAKER = (
    rf"(?:I|[Hh]e|[Ss]he|[Tt]hey|[Ww]e|[Yy]ou|[Ii]t|{NAME}|"
    r"(?:[Tt]he|[Aa]n?|[Mm]y|[Hh]is|[Hh]er|[Tt]heir|[Oo]ur|[Yy]our)\s+[\w-]+(?:\s[\w-]+)?)"
)
SUBJECT_VERB = rf"({SPEAKER})\s+(?:{SPEECH_VERBS})\b(?!\s+nothing\b)"
TAG_AFTER_RE = re.compile(
    rf"\s*[—–]?\s*(?:{SUBJECT_VERB}"
    rf"|(?:{SPEECH_VERBS})\s+({SPEAKER})(?=\s*(?:[.,:;!?—–]|$))(?!,\s+(?:and\b|[A-Z])))"
)
TOWARD = r"(?:\s+(?:to\s+)?[\w'’-]+)?"  # "softly", "Ben", "to him"
TAG_ENDS_RE = re.compile(rf"{TOWARD}\s*[.,:;—–]?\s*$")
TAG_BEFORE_RE = re.compile(rf"(?:^|[.!?…,;—–]|\b(?:then|but)\b)\s*{SUBJECT_VERB}{TOWARD}[,:]\s*$")
TAG_IS_ALL_RE = re.compile(r"\s*(?:[.,:;—–]|$)")
FIRST_WORD_RE = re.compile(rf"({LETTER}+)(?:['’]{LETTER}+)?(?=\s+[a-z]|[,;:!?…—–])")

# ---------- Markdown to paragraphs ----------


@dataclass
class Quote:
    """One outermost pair of quotes. The offsets leave out the marks."""

    start: int
    end: int
    single: bool
    closed: bool
    speech: bool


@dataclass
class Paragraph:
    text: str
    lines: list[int]  # the file's line number for each line joined into the text
    breaks: list[int]  # offsets in the text where one line meets the next
    sentences: list[str]
    unclear: Counter[bool]  # sentence ends that can't be told, by whether they were counted as ends
    quotes: list[Quote] = field(default_factory=list)
    speech: list[Quote] = field(default_factory=list)

    def line_at(self, offset: int) -> int:
        return self.lines[bisect_left(self.breaks, offset)]

    @property
    def spoken(self) -> str:
        """The spoken text, with a comma that closes a quote before a finished
        tag ("Sit," he said. "Eat.") read as the period it stands for."""
        parts: list[str] = []
        for i, quote in enumerate(self.speech):
            inner = self.text[quote.start : quote.end].strip()
            if inner.endswith(",") and self.around[i + 1].rstrip().endswith((".", "!", "?")):
                inner = inner[:-1] + "."
            parts.append(inner)
        return " ".join(parts)

    @property
    def around(self) -> list[str]:
        """The narration before, between and after the spoken quotes."""
        starts = [0, *(quote.end + 1 for quote in self.speech)]
        ends = [*(quote.start - 1 for quote in self.speech), len(self.text)]
        return [self.text[a:b] for a, b in zip(starts, ends)]

    @property
    def narration(self) -> str:
        return " ".join(self.around)


@dataclass
class Chapter:
    path: Path
    paragraphs: list[Paragraph] = field(default_factory=list)
    style: str | None = None  # "double" or "single"; None when dialogue can't be measured
    notes: list[str] = field(default_factory=list)


SKIP = "\0"  # a line that held only something removed: neither text nor a blank line
FENCE_RE = re.compile(r"[ \t]{0,3}(`{3,}|~{3,})")
TABLE_RULE_RE = re.compile(r"\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*$")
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
    for i in range(1, len(lines)):
        if TABLE_RULE_RE.match(lines[i]) and "|" in lines[i - 1]:
            lines[i - 1] = ""
            while i < len(lines) and "|" in lines[i]:
                lines[i] = ""
                i += 1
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
    text = re.sub(r"(?<!\\)(\*{1,3})(?=\S)(.+?)(?<=\S)(?<!\\)\1", r"\2", text, flags=re.DOTALL)
    text = re.sub(r"(?<![\w\\])(_{1,3})(?=\S)(.+?)(?<=\S)\1(?!\w)", r"\2", text, flags=re.DOTALL)
    return re.sub(r"\\([!-/:-@\[-`{-~])", r"\1", text)


def read_chapter(path: Path) -> Chapter:
    chapter = Chapter(path)
    notes = chapter.notes
    lines = prose_lines(path.read_text(encoding="utf-8-sig"))
    text = "\n".join(lines)
    tokens = words(text)
    cjk = len(CJK_RE.findall(text))
    known = sum(stem(word) in FUNCTION_WORDS for word in tokens)
    if cjk > len(tokens) or (len(tokens) >= 50 and known < len(tokens) * 0.25):
        notes.append("this doesn't read as English, so it was not measured.")
        return chapter
    if cjk:
        notes.append(f"{cjk} Chinese, Japanese or Korean characters were not counted.")
    if any(re.search(r"<!--|-->|%%", line) for line in lines):
        notes.append("a comment isn't closed; its text was counted as prose.")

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
        notes.append("each line was read as a paragraph, because lines end where sentences do.")

    for block in blocks:
        text = strip_emphasis("\n".join(line.strip() for _, line in block))
        if words(text):
            breaks = [i for i, char in enumerate(text) if char == "\n"]
            text = text.replace("\n", " ")
            chapter.paragraphs.append(Paragraph(text, [n for n, _ in block], breaks, *split_sentences(text)))
    mark_speech(chapter)
    return chapter


# ---------- words and sentences ----------


def words(text: str) -> list[str]:
    return [w.replace("’", "'").lower() for w in WORD_RE.findall(CJK_RE.sub(" ", text))]


def stem(word: str) -> str:
    """"i'd" counts as "i", "that's" as "that"."""
    return word.split("'")[0]


def ends_sentence(text: str, m: re.Match[str]) -> tuple[bool, bool]:
    """Whether a sentence ends here, and whether that is sure."""
    before = text[max(0, m.start() - 24) : m.start()]
    mark, following, quoted = m["mark"], m["next"], bool(re.search(r"[\"”'’]", m["close"]))
    # Sure of a new sentence only when it opens with a common word and goes on in lowercase
    # ("He left"). "Mara", "A.J." and "Her Majesty" may all be the speaker in a tag.
    first = FIRST_WORD_RE.match(text, m.end())
    may_go_on = text[m.end()].isalnum() and not (first and first[1] != "I" and first[1].lower() in NOT_NAMES)
    if mark == "." and not m["close"]:
        if TITLE_END_RE.search(before) or NEVER_LAST_RE.search(before):
            return False, True
        if before.endswith(("No", "no")) and following.isdigit():
            return False, True
        initial = INITIAL_END_RE.search(before)
        if not initial and not ABBREVIATION_END_RE.search(before):
            return True, True
        if not may_go_on:
            return following.isupper(), True
        return not initial, bool(initial and re.match(r"[A-Z]\.", text[m.end() :]))
    if not following.isupper():
        return following.isdigit(), True
    if not quoted and not re.search(r"[!?]", mark) and mark != ".":
        stammer = re.search(r"\w+$", before)
        if stammer and re.match(rf"{re.escape(stammer[0])}\b", text[m.end() :], re.IGNORECASE):
            return False, True
        return True, not may_go_on
    if mark == "." or not quoted or not may_go_on:
        return True, True
    tag = TAG_AFTER_RE.match(text, m.end())
    return not tag, bool(tag and TAG_IS_ALL_RE.match(text, tag.end()))


def split_sentences(text: str) -> tuple[list[str], Counter[bool]]:
    parts, at = [], 0
    unclear: Counter[bool] = Counter()
    for m in SENTENCE_END_RE.finditer(text):
        ends, sure = ends_sentence(text, m)
        if not sure:
            unclear[ends] += 1
        if ends:
            parts.append(text[at : m.end()].strip())
            at = m.end()
    parts.append(text[at:].strip())
    return [part for part in parts if words(part)], unclear


def is_name(who: str) -> bool:
    """Whether a tag's subject is "I" or a name, not "He" or "The man"."""
    first = re.sub(rf"^(?:{TITLES})\.?\s+", "", who).split()[0]
    return who == "I" or (first[0].isupper() and first.lower() not in NOT_NAMES)


# ---------- dialogue ----------

# Dropped-letter words that open with an apostrophe, not a quote.
ELISION_RE = re.compile(
    r"(?:em|til|cause|cos|coz|bout|round|n|im|er|ave|ad|ere|nuff|[Tt]is|[Tt]was|[Tt]were)\b|\d0s"
)
OTHER_MARKS_RE = re.compile(r"[«»„「『—–]")


MARKS = {False: "\"“”", True: "'‘’"}


def opens(text: str, i: int) -> bool:
    char, prev, after = text[i], text[i - 1 : i] if i else "", text[i + 1 : i + 2]
    if char in "”’" or not after.strip() or (char in "'‘" and i and ELISION_RE.match(text, i + 1)):
        return False
    return char in "“‘" or not prev.strip() or prev in "([" or (prev in "—–-\"“'‘" and after.isalnum())


def introduced(text: str, start: int) -> bool:
    """Whether a quote opens its paragraph or follows punctuation, as speech does."""
    before = text[: start - 1].rstrip()
    return not before or not before[-1].isalnum()


def find_quotes(text: str, following: str) -> list[Quote]:
    """The outermost quotes in one paragraph. `following` is the next paragraph:
    a speech that runs on leaves this one open and opens that one with a quote."""
    quotes: list[Quote] = []
    at = 0
    while at < len(text):
        i, at = at, at + 1
        single = text[i] in MARKS[True]
        if text[i] not in MARKS[single]:
            continue
        if not opens(text, i):
            if not single or (text[i - 1 : i] in tuple(".,!?…") and not text[at : at + 1].isalnum()):
                quotes.append(Quote(at, at, single, closed=False, speech=False))
            continue
        # Apostrophes look like single quotes. A closing one with no punctuation
        # ("the dogs' bowl") ends the quote only if no better one follows, and an
        # opening one ("your 'satiable curiosity") starts a new quote only after
        # punctuation or once this one could have ended.
        end, speech, limit = None, False, len(text)
        for j in range(at, len(text)):
            if text[j] not in MARKS[single]:
                continue
            if opens(text, j) and (not single or end is not None or introduced(text, j + 1)):
                limit = j
                break
            if single and (text[j + 1 : j + 2].isalnum() or not text[j - 1].strip() or opens(text, j)):
                continue
            speech = text[j - 1] in ".,!?…—–-;:\"”'’" or text[j + 1 : j + 3].startswith(("—", "–", "--"))
            end = j if speech or end is None else end
            if speech or not single:
                break
        if end is not None:
            quotes.append(Quote(at, end, single, closed=True, speech=speech))
            at = end + 1
        elif not single or introduced(text, at):
            runs_on = limit == len(text) and following[:1] in tuple(MARKS[single]) and opens(following, 0)
            quotes.append(Quote(at, limit, single, closed=False, speech=runs_on))
            at = limit
    return quotes


def mark_speech(chapter: Chapter) -> None:
    """Find the quotes, decide which kind this file uses for speech, and fill in
    each paragraph's speech from it."""
    paragraphs, notes = chapter.paragraphs, chapter.notes
    following = [*(p.text for p in paragraphs[1:]), ""]
    for paragraph, text in zip(paragraphs, following):
        paragraph.quotes = find_quotes(paragraph.text, text)
    found = [(p, q) for p in paragraphs for q in p.quotes]
    kinds = Counter(q.single for _, q in found if q.speech)
    single = kinds[True] > kinds[False]
    main = [(p, q) for p, q in found if q.single == single]
    unmatched = [(p, q) for p, q in main if not q.closed and not q.speech]
    foreign = sum(bool(OTHER_MARKS_RE.match(p.text)) for p in paragraphs)
    if foreign >= 3 and foreign > kinds[single]:
        notes.append(f"{foreign} paragraphs open with a dash or marks like « or „, which the script can't read as speech.")
        return
    if len(unmatched) > kinds[single] * 0.2 and len(unmatched) > 1:
        notes.append(f"too many quotes have no partner to tell speech from narration ({places(unmatched)}).")
        return
    if unmatched:
        notes.append(f"a quote has no partner, so its text was not counted as dialogue ({places(unmatched)}).")
    if not kinds:
        notes.append("no quoted speech found. If characters speak here, the script can't read how it is marked.")
        return
    if foreign >= 3:
        notes.append(f"{foreign} paragraphs open with a dash or marks like « or „; any speech in them was not counted.")

    chapter.style = "single" if single else "double"
    for paragraph, quote in main:
        if quote.speech:
            paragraph.speech.append(quote)
    if other := [(p, q) for p, q in found if q.speech and q.single != single]:
        notes.append(f"speech is in {chapter.style} quotes; text in the other kind was not counted ({places(other)}).")
    if open_ended := [(p, q) for p, q in main if q.speech and not q.closed]:
        notes.append(f"a quote left open was read as speech that runs on into the next paragraph ({places(open_ended)}).")
    if unsure := [(p, q) for p, q in main if q.closed and q.speech and not introduced(p.text, q.start)]:
        notes.append(f"counted as dialogue, but may be a quoted phrase ({places(unsure)}).")
    if unsure := [(p, q) for p, q in main if q.closed and not q.speech and introduced(p.text, q.start)]:
        notes.append(f"not counted as dialogue, but may be speech missing its punctuation ({places(unsure)}).")


def places(found: list[tuple[Paragraph, Quote]]) -> str:
    lines = list(dict.fromkeys(p.line_at(q.start) for p, q in found))
    more = f" and {len(lines) - 5} more" if len(lines) > 5 else ""
    return ("lines " if len(lines) > 1 else "line ") + ", ".join(map(str, lines[:5])) + more


def longest_bare_run(paragraphs: list[Paragraph]) -> int:
    runs = groupby(paragraphs, key=lambda p: bool(p.speech) and not words(p.narration))
    return max((len(list(run)) for bare, run in runs if bare), default=0)


# ---------- report ----------


def percentile(values: list[int], share: float) -> float:
    ordered = sorted(values)
    at = (len(ordered) - 1) * share
    low = int(at)
    high = min(low + 1, len(ordered) - 1)
    return ordered[low] + (ordered[high] - ordered[low]) * (at - low)


def different_words(tokens: list[str], window: int = 500) -> float:
    """Mean number of different words over every stretch of `window` words."""
    counts = Counter(tokens[:window])
    total = len(counts)
    for leaving, entering in zip(tokens, tokens[window:]):
        counts[leaving] -= 1
        if not counts[leaving]:
            del counts[leaving]
        counts[entering] += 1
        total += len(counts)
    return total / (len(tokens) - window + 1)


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


def repetitions(paragraphs: list[Paragraph], names: set[str], window: int) -> list[tuple[int, int, str, str]]:
    """(minus the count, paragraphs spanned, word, lines), so that sorting puts
    the most repeated first."""
    found = []
    uses: dict[str, list[tuple[int, int]]] = defaultdict(list)
    for i, paragraph in enumerate(paragraphs):
        for m in WORD_RE.finditer(paragraph.text):
            word = m[0].lower()
            if len(word) >= 5 and word.isalpha() and word not in UNHEARD and word not in names:
                uses[word].append((i, paragraph.line_at(m.start())))
    for word, spots in uses.items():
        # Join uses into one cluster while any three in a row fit the window.
        clusters: list[list[tuple[int, int]]] = []
        end = 0  # one past the last use in the newest cluster
        for k in range(len(spots) - 2):
            if spots[k + 2][0] - spots[k][0] >= window:
                continue
            if k + 2 == end:
                clusters[-1].append(spots[k + 2])
            else:
                clusters.append(spots[k : k + 3])
            end = k + 3
        for cluster in clusters:
            first, last = cluster[0][1], cluster[-1][1]
            where = f"line {first}" if first == last else f"lines {first}-{last}"
            found.append((-len(cluster), cluster[-1][0] - cluster[0][0], word, where))
    return found


def pct(part: float, whole: float) -> str:
    return f"{part / whole * 100:.1f}%" if whole else "0.0%"


def dialogue_share(paragraphs: list[Paragraph]) -> str:
    return pct(sum(len(words(p.spoken)) for p in paragraphs), sum(len(words(p.text)) for p in paragraphs))


def report(chapters: list[Chapter], window: int) -> None:
    several = len(chapters) > 1
    label = f"{len(chapters)} files" if several else str(chapters[0].path)
    notes = [f"{c.path}: {note}" if several else note for c in chapters for note in c.notes]
    chapters = [c for c in chapters if c.paragraphs]
    paragraphs = [p for c in chapters for p in c.paragraphs]
    if not paragraphs:
        print("\n".join([f"{label}: no English prose to measure.", *(f"Check: {note}" for note in notes)]))
        return
    text = "\n\n".join(p.text for p in paragraphs)
    tokens = words(text)
    sentences = [s for p in paragraphs for s in p.sentences]
    lengths = [len(words(s)) for s in sentences]
    sizes = [len(words(p.text)) for p in paragraphs]
    total = len(tokens)

    print(f"{label}: {total:,} words, {len(lengths):,} sentences, {len(sizes):,} paragraphs (style_stats.py rules {RULES})")
    if total < 2000:
        notes.append(f"{'under 1,000' if total < 1000 else 'under 2,000'} words is a thin sample for a voice baseline.")
    unclear = sum((p.unclear for p in paragraphs), Counter())
    if unclear:
        places_unclear = sum(unclear.values())
        notes.append(
            f"{places_unclear} {'place' if places_unclear == 1 else 'places'} may or may not end a sentence, so there could be "
            f"{len(lengths) - unclear[True]:,} to {len(lengths) + unclear[False]:,} sentences. Every sentence number shifts with that."
        )
    for note in notes:
        print(f"Check: {note}")
    print(
        f"Sentences: mean {statistics.fmean(lengths):.1f}w, median {statistics.median(lengths):g}w, "
        f"std dev {statistics.pstdev(lengths):.1f}, range {min(lengths)}-{max(lengths)}w; "
        f"7w or less {pct(sum(n <= 7 for n in lengths), len(lengths))}, "
        f"25w or more {pct(sum(n >= 25 for n in lengths), len(lengths))}"
    )
    # Paragraph and dialogue-run measures follow computeProseMetrics in zenstory-ai/oh-story (MIT).
    print(
        f"Paragraphs: median {statistics.median(sizes):g}w, 90th percentile {percentile(sizes, 0.9):.0f}w; "
        f"one sentence {pct(sum(len(p.sentences) == 1 for p in paragraphs), len(paragraphs))}"
    )
    quoted = [c for c in chapters if c.style]
    if quoted:
        members = [p for c in quoted for p in c.paragraphs]
        kinds = " and ".join(sorted({c.style for c in quoted}))
        partial = f", measured in {len(quoted)} of {len(chapters)} files" if len(quoted) < len(chapters) else ""
        print(
            f"Dialogue ({kinds} quotes{partial}): {dialogue_share(members)} of words, "
            f"{pct(sum(bool(p.speech) for p in members), len(members))} of paragraphs; "
            f"longest run with no narration {max(longest_bare_run(c.paragraphs) for c in quoted)} paragraphs"
        )
    else:
        print("Dialogue: not measured")

    openers = opener_kinds(sentences)
    firsts = [words(s)[0] for s in sentences]
    print(
        "Sentence openers: "
        + ", ".join(f"{kind} {pct(openers[kind], len(firsts))}" for kind in [*OPENERS, "other"])
        + f"; -ing word {pct(sum(map(is_participle, firsts)), len(firsts))}"
    )
    print(
        "Punctuation per 1,000 words: "
        + ", ".join(f"{name} {len(regex.findall(text)) / total * 1000:.1f}" for name, regex in PUNCTUATION.items())
    )
    adverbs, repeated = 0, []
    for chapter in chapters:
        names = name_words([s for p in chapter.paragraphs for s in p.sentences])
        adverbs += sum(
            len(w) >= 5 and w.endswith("ly") and w not in NOT_ADVERBS and w not in names
            for p in chapter.paragraphs
            for w in words(p.text)
        )
        prefix = f"{chapter.path} " if several else ""
        repeated += [(*rank, prefix + where) for *rank, where in repetitions(chapter.paragraphs, names, window)]
    tails = sum(is_participle(word) for word in ING_TAIL_RE.findall(text))
    variety = f"{different_words(tokens):.0f}" if total >= 500 else "not measured under 500 words"
    print(
        f"Word choice: contractions {len(CONTRACTION_RE.findall(text)) / total * 100:.1f} per 100 words, "
        f"-ly words {adverbs / total * 1000:.1f} and \", ...ing\" {tails / total * 1000:.1f} per 1,000; "
        f"different words in each 500, on average: {variety}"
    )
    groups = {"all text": tokens}
    if quoted:
        groups["outside quotes"] = [w for c in quoted for p in c.paragraphs for w in words(p.narration)]
    for where, group in groups.items():
        counts = Counter(map(stem, group))
        print(
            f"Pronouns, {where}: "
            + ", ".join(f"{name} {pct(sum(counts[w] for w in forms), len(group))}" for name, forms in PRONOUNS.items())
        )
    print(
        f"Repeated 3+ times within {window} paragraphs: "
        + (", ".join(f"{word} {-count}x ({where})" for count, _, word, where in sorted(repeated)[:12]) or "none")
        + (f", and {len(repeated) - 12} more" if len(repeated) > 12 else "")
    )


def is_participle(word: str) -> bool:
    return len(word) > 4 and word.endswith("ing") and word not in NOT_PARTICIPLES


def print_per_file(chapters: list[Chapter]) -> None:
    print("\nPer file: words, sentence mean / median / std dev, dialogue share of words, pronoun openers")
    for chapter in chapters:
        if not chapter.paragraphs:
            print(f"  {chapter.path}: not measured")
            continue
        sentences = [s for p in chapter.paragraphs for s in p.sentences]
        lengths = [len(words(s)) for s in sentences]
        print(
            f"  {chapter.path}: {sum(len(words(p.text)) for p in chapter.paragraphs):,}, "
            f"{statistics.fmean(lengths):.1f} / {statistics.median(lengths):g} / {statistics.pstdev(lengths):.1f}, "
            f"{dialogue_share(chapter.paragraphs) if chapter.style else 'not measured'}, "
            f"{pct(opener_kinds(sentences)['pronoun'], len(sentences))}"
        )


# ---------- voices ----------


def tagged_speakers(paragraph: Paragraph) -> list[set[str]]:
    """For each spoken quote, the subjects of the tags next to it."""
    found: list[set[str]] = [set() for _ in paragraph.speech]
    for i, between in enumerate(paragraph.around):
        if before := TAG_BEFORE_RE.search(between):
            if i < len(found):
                found[i].add(before[1])
        if i and not paragraph.text[: paragraph.speech[i - 1].end].endswith("."):
            after = TAG_AFTER_RE.match(between)
            # After a comma a tag is sure. After "Go!", "Hale called the dog." may not be one.
            comma = paragraph.text[paragraph.speech[i - 1].end - 1] == ","
            if after and (comma or TAG_IS_ALL_RE.match(between, after.end())):
                found[i - 1].add(after[1] or after[2])
                if i < len(found) and TAG_ENDS_RE.match(between, after.end()):
                    found[i].add(after[1] or after[2])
    return found


def print_voices(chapters: list[Chapter], min_lines: int) -> None:
    lines: dict[str, list[str]] = defaultdict(list)
    spoken = [p for c in chapters for p in c.paragraphs if p.speech]
    for paragraph in spoken:
        tags = tagged_speakers(paragraph)
        speakers = set().union(*tags)
        if all(tags) and len(speakers) == 1 and is_name(speaker := speakers.pop()):
            lines["I (narrator)" if speaker == "I" else speaker].append(paragraph.spoken)

    named = sum(map(len, lines.values()))
    print(
        f"\nVoices: {named} of {len(spoken)} spoken paragraphs have a tag that names the speaker for certain "
        "next to every quote. The rest are left out."
    )
    if named < len(spoken) / 2:
        print("Check: these numbers cover less than half the dialogue. Judge the voices by reading the rest.")
    if len(chapters) > 1 and "I (narrator)" in lines:
        print("Check: \"I\" is counted as one speaker across the files. Run each narrator's chapters separately.")

    measured: dict[str, tuple[float, float, float, float]] = {}
    vocabularies: dict[str, Counter[str]] = {}
    for speaker, said in sorted(lines.items(), key=lambda item: -len(item[1])):
        if len(said) < min_lines:
            continue
        tokens = [w for line in said for w in words(line)]
        lengths = [len(words(s)) for line in said for s in split_sentences(line)[0]]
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
        # Method and cutoffs from danjdewhurst/story-skills (MIT): VOICE_THRESHOLDS in src/voices.js.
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

    chapters: list[Chapter] = []
    for path in args.files:
        try:
            chapters.append(read_chapter(path))
        except OSError as error:
            print(f"Can't read {path}: {error.strerror}", file=sys.stderr)
            return 1
        except UnicodeDecodeError:
            print(f"Can't read {path}: it isn't UTF-8 text. Save it as UTF-8 and run again.", file=sys.stderr)
            return 1

    report(chapters, args.window)
    if len(chapters) > 1:
        print_per_file(chapters)
    if args.voices and any(c.style for c in chapters):
        print_voices(chapters, args.min_lines)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

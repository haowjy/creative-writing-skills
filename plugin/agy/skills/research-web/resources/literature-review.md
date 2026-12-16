# Literature Review

Advice for finding and reading papers.

Scholarly catalogs find papers better than web search: they return DOIs, citation
links, and where a legal copy is. Web search finds what catalogs miss: blog posts,
talks, code, and practitioner reports.

## Where to Search

- **OpenAlex** is a good place to start. It covers journals, conferences, books, and
  preprints, anything with a DOI, not only arXiv. Its `search` reads titles, abstracts,
  and full text, and `best_oa_location` gives a legal PDF with its licence.
- **Semantic Scholar** gives the references and citations of the papers you keep.
- **The arXiv API** has the newest preprints in CS, physics, and math, often before a
  catalog does.
- **PubMed or Europe PMC** help when the question is biomedical and needs MeSH terms.
- **Crossref** looks up a DOI and its licence; it isn't a search engine.

OpenAlex and Semantic Scholar work far better with a free key: without one, Semantic
Scholar answers 429 almost at once and OpenAlex stops after the first page of results.
`OPENALEX_API_KEY` and `S2_API_KEY` are the usual names in the environment. When a
missing key cuts the search short, say so in the report.

## What Works

A literature review is deep research: work as `deep-research.md` says, plus what follows.

- Query by synonyms, the method's name, the venue, a known paper's title.
- Walk citations from the papers you rely on, both what they cite and what cites them.
  One hop is usually enough; go further when a paper turns out central.
- Read the full text of a paper before resting a claim on it. OpenAlex's
  `best_oa_location`, Unpaywall, arXiv's HTML or PDF, and PubMed Central usually have a
  legal copy. When none exists, the abstract is what you have; label it `abstract`.
- Say for each number or "X beats Y" whether it comes from a peer-reviewed paper, a
  preprint, a vendor, or your own probe.

## Access

These services publish how they want agents to use them, and following it keeps the
shared IP from being blocked: arXiv, PubMed Central, and Europe PMC ask for their APIs
rather than their websites; arXiv asks for 3 seconds between API calls; a Semantic
Scholar key allows about one request a second; Unpaywall and Crossref want a contact
email, which should be a real one from the environment or instructions, since a made-up
address gets rejected.

A saved copy keeps its licence. Papers without an open licence are better read and
cited than copied into a shared corpus.

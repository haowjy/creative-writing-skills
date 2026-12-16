# Literature Review

A literature review is deep research (`deep-research.md`). Catalogs find papers better than web
search; web search finds the blog posts, talks and code they miss.

- **OpenAlex**: start here. Anything with a DOI, full-text search, and `best_oa_location` for a
  legal PDF.
- **Semantic Scholar**: references and citations of the papers you keep.
- **arXiv API**: the newest CS, physics and math preprints. 3 seconds between calls.
- **PubMed / Europe PMC**: biomedical questions, MeSH terms.
- **Crossref**: DOI and licence lookup, not search.

OpenAlex and Semantic Scholar need free keys (`OPENALEX_API_KEY`, `S2_API_KEY`): without them,
Semantic Scholar answers 429 at once and OpenAlex stops after one page. Say so when a missing key
cut the search short. Unpaywall and Crossref want a real contact email from the environment or
instructions; never invent one. Use arXiv's, PubMed Central's and Europe PMC's APIs, not their
websites.

Walk citations both ways from the papers you rely on: one hop, more for a central paper. Read the
full text before resting a claim on a paper; when no legal copy exists, label it `abstract`. Say
whether each number comes from a peer-reviewed paper, a preprint, a vendor or your own probe.

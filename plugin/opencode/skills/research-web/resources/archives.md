# Archives and primary sources

Digitized newspapers, books, letters, court records, maps and photos. Most archives publish an API
or a bulk dump and ask agents to use it instead of the website; several block an IP that ignores
this. Send a descriptive User-Agent with contact details where an archive asks for one.

| Source | Holds | Reach it | Limits and terms |
|---|---|---|---|
| Library of Congress, incl. Chronicling America | US newspapers, photos, maps, manuscripts | `https://www.loc.gov/<path>?fo=json`, no key; filter by date, state or newspaper before paging | 20 JSON requests a minute, then blocked for an hour; searches past ~100k hits don't page |
| Internet Archive | Books, web archive, audio, software | `archive.org/metadata/{id}`, `advancedsearch.php` JSON, the `ia` CLI | Descriptive User-Agent; honor 429 and `Retry-After` (`archive.org/developers/bots.html`) |
| Open Library | Book editions, covers, some full text | Search, works and editions JSON, with User-Agent and email; monthly dumps for bulk | 1 request a second unidentified, 3 identified |
| Project Gutenberg | Public-domain ebooks | Catalog feeds under `gutenberg.org/cache/epub/feeds/`, OPDS search, or a mirror | The website is for human readers; automated access to it gets the IP blocked |
| HathiTrust | Digitized library books, full view or search-only | Bibliographic API for known IDs; Hathifiles or HTRC datasets for bulk | No automated download of page images, text or metadata outside those |
| Europeana | European museums, libraries, archives | Search and Record APIs with a free key (`X-Api-Key`) | Metadata CC0; each object's `edm:rights` governs reuse |
| Trove (Australia) | Newspapers, books, pictures, diaries | API v3, key by application | 200 calls a minute; AI-related use needs a higher approval level |
| BnF (Gallica, data.bnf.fr) | French books, periodicals, maps | SPARQL at `data.bnf.fr/sparql`; IIIF for images | Gallica's website sits behind Cloudflare |
| Old Bailey Online | London criminal trials, 1674–1913 | `dhi.ac.uk/api/data/oldbailey_record`; XML dump | CC BY-NC; searches stop at 10,000 hits |
| DPLA | US libraries' and archives' catalogs | `api.dp.la/v2` with a free key | |
| UK National Archives Discovery | UK government catalogue | API; register your IP by email first | 3,000 calls a day, 1 a second; terms forbid storing results, so cite without saving |
| Wikidata, Wikimedia Commons | Dates, places, people; images | SPARQL at `query.wikidata.org/sparql`; MediaWiki API | Descriptive User-Agent; each Commons file carries its own licence |

Keys for Europeana, Trove and DPLA are the user's to create; without one, mark the source
`blocked`. Commercial archives (Ancestry, Newspapers.com, British Newspaper Archive) need the
user's login and have no research API.

## Weighing a hit

A digitized newspaper page or a trial transcript is a primary source: what someone wrote at the
time. OCR misreads names, dates and the long s, so check the page image before you quote a detail.
A catalog record describes a work; it isn't the work. Aggregators (Europeana, DPLA) point to a
holding institution: cite that institution, with its rights statement. Wikipedia shows where to
look; it isn't the archive.

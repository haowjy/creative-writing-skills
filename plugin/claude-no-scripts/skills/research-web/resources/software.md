# Software: docs, versions, upstream

The usual failure is version skew: reading current docs for a project pinned to an older release,
and recommending a flag it doesn't have. Find the version the project runs (its lockfile or
manifest) before you read, and report both the version you read and the version the project has.
The lockfile says what runs now; current docs say what an upgrade would bring.

Where to look, in order:

1. The project's docs for that version (`/v2/`, `/12.x/` paths, or the docs at that tag).
2. `llms.txt` and its Markdown pages where the site has them. It is an index: follow its links.
3. The changelog or GitHub releases, then the commit or PR. Announcements skip breaking changes.
4. Upstream issues and discussions (`social.md`). A maintainer comment with a version and a date
   beats a tutorial.
5. The source at that tag, when the docs and the behavior disagree.

Registries answer whether a version exists, what it depends on, and where its repository is:

- PyPI: `https://pypi.org/pypi/{name}/json`, or `/{name}/{version}/json`.
- npm: `https://registry.npmjs.org/{name}` with `Accept: application/vnd.npm.install-v1+json`;
  the full document for a popular package runs to megabytes.
- crates.io: `https://crates.io/api/v1/crates/{name}`, 1 request a second with a User-Agent that
  names a contact; versioned docs at `docs.rs/{crate}/{version}`.

A Stack Overflow answer or a blog post is a lead until you open the code or docs it describes.

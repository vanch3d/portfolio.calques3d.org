# scripts/

Project scripts, grouped by purpose. Scripts owned by a Claude skill live with the skill, in `.claude/skills/<name>/scripts/` (for example `validate:diagrams` runs from `.claude/skills/mermaid/`). Exploratory one-offs go in `.local/tmp/`, not here.

| Folder      | Lifecycle                         | What belongs here                                            |
| ----------- | --------------------------------- | ------------------------------------------------------------ |
| `validate/` | permanent, run by `pnpm validate` | checks that fail the pre-commit hook and CI                  |
| `dev/`      | permanent, run by hand            | long-running helpers for local work                          |
| `probes/`   | manual, never part of CI          | live checks against an external service (needs `.env.local`) |

## Scripts

| Script                                 | Run with                                            | Purpose                                                                                |
| -------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `validate/content.mjs`                 | `pnpm validate:content`                             | JSON Schema check of `src/content/`, case-study frontmatter, chapters and images       |
| `validate/tickets.mjs`                 | `pnpm validate:tickets`                             | Checks ticket frontmatter (`--check`)                                                  |
| `validate/tickets.mjs`                 | `pnpm tickets [--all] [--frontier] [--epic <name>]` | Lists tickets under `.docs/issues/` per epic                                           |
| `dev/comps-server.mjs`                 | `pnpm comps`                                        | Serves `.impeccable/mocks/` on port 5001 (the owner runs it; agents never do)          |
| `probes/zotero/fetch-publications.mjs` | `pnpm probe:zotero`                                 | Runs the real `getAllPublications()` against the live Zotero API and prints a sample   |
| `probes/zotero/archive-locations.mjs`  | `pnpm probe:zotero-archive`                         | Audits `archiveLocation` across Zotero items (which have it, expected PDF filenames)   |
| `probes/owncloud/list-collection.mjs`  | `pnpm probe:owncloud`                               | Lists the ownCloud collection by WebDAV `PROPFIND`, to check the PDF naming convention |

`probe:*` scripts read credentials from `.env.local` and make live network calls. Use them to diagnose a data problem, not as tests: the mocked tests are in `src/lib/api/*.test.ts`.

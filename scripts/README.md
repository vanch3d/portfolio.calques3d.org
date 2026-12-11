# scripts/

Project scripts, grouped by purpose. Scripts owned by a Claude skill live with the skill, in `.claude/skills/<name>/scripts/` (for example `validate:diagrams` runs from `.claude/skills/mermaid/`).

| Folder      | Lifecycle                         | What belongs here                                            |
| ----------- | --------------------------------- | ------------------------------------------------------------ |
| `validate/` | permanent, run by `pnpm validate` | checks over repo content, and the tooling that reads it      |
| `dev/`      | permanent, run by hand            | long-running helpers for local work                          |
| `probes/`   | manual, never part of CI          | live checks against an external service (needs `.env.local`) |
| `_lib/`     | shared code                       | helpers imported by more than one script (`env.mjs`)         |

## Scripts

| Script                                 | Run with                                                                                      | Purpose                                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `validate/content.mjs`                 | `pnpm validate:content`                                                                       | JSON Schema check of `src/content/`, case-study frontmatter, chapters and images       |
| `validate/tickets.mjs`                 | `pnpm validate:tickets` (checks), `pnpm tickets [--all] [--frontier] [--epic <name>]` (lists) | Checks ticket frontmatter under `.docs/issues/`, or lists the tickets per epic         |
| `dev/comps-server.mjs`                 | `pnpm comps`                                                                                  | Serves `.impeccable/mocks/` on port 5001 (the owner runs it; agents never do)          |
| `probes/zotero/fetch-publications.mjs` | `pnpm probe:zotero`                                                                           | Runs the real `getAllPublications()` against the live Zotero API and prints a sample   |
| `probes/zotero/archive-locations.mjs`  | `pnpm probe:zotero-archive`                                                                   | Audits `archiveLocation` across Zotero items (which have it, expected PDF filenames)   |
| `probes/owncloud/list-collection.mjs`  | `pnpm probe:owncloud`                                                                         | Lists the ownCloud collection by WebDAV `PROPFIND`, to check the PDF naming convention |

`probe:*` scripts read credentials from `.env.local` and make live network calls. Use them to diagnose a data problem, not as tests: the mocked tests are in `src/lib/api/*.test.ts`.

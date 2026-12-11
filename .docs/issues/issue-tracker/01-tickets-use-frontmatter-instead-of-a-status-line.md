---
status: resolved
raised: 2026-12-10
resolved: 2026-12-11
resolved-by: branch chore/housekeeping-audits-deps-comps
---

Raised 2026-12-10. To be done after the `epic/site-nav` merge, as its own small `docs` PR. Spec: ADR 025 (`.docs/adr/025-adopt-spec-ticket-index-model-for-engineering-progress-tracking.md`) and `.docs/agents/issue-tracker.md`.

# Tickets should carry frontmatter instead of a bare `Status:` line

## Problem

A ticket starts with one `Status:` line (`.docs/agents/issue-tracker.md`, ADR 025). It records the state, but nothing else, so what would be fields ends up as free text or is missing:

- The date and origin of a ticket are free text, written in different places: a "Raised ..." line under the status (most of the `site-nav` tickets) or inside the status itself (ticket `site-nav/02` read "open (raised 2026-12-07 from SonarCloud on PR #49; ...)"). No field can be read from either.
- `Blocked by:` and `Type:` are separate loose lines, written only by `/wayfinder`.
- There is no field for the epic or feature, the resolving PR, or the date it was resolved.
- Nothing can list the open tickets of an epic without reading every file. The `00-index` files are written by hand.
- A resolved ticket has no place to go. It stays among the open ones, marked `Status: resolved` with an `## Answer` section (`site-nav/05`, raised 2026-12-08 and resolved by the `siteNav` flag retirement, was still sitting there at the `epic/site-nav` review, 2026-12-11), and a reader has to open each file to tell which are done. Decide whether resolved tickets move to a `resolved/` subfolder or just carry `status: resolved` and are filtered by the listing script.

ADRs already use frontmatter checked by a JSON schema (`src/schemas/adr.schema.json`), and editors, GitHub's renderer and tools such as Obsidian understand it. The repo has 10 ticket directories and 26 ticket files. No script, hook or app code parses a ticket today, so the change is cheap now and gets dearer as tickets accumulate.

## Options

A frontmatter block, for example:

```yaml
---
status: open # open | claimed | resolved | wontfix
type: task # research | prototype | grilling | task
blocked-by: [] # ticket paths
raised: 2026-12-07
source: PR #49 review # where it came from
epic: site-nav
resolved-by: PR #57 # when resolved
---
```

- Keep the current vocabulary (`open` → `claimed` → `resolved` | `wontfix`) and keep `## Answer` and `## Comments` as body headings.
- Convert the existing tickets with a throwaway script under `.local/tmp/`, one commit.
- Pair it with something that reads the fields, or it only moves the information: a small script that prints the open tickets per epic, so the hand-written `00-index` files can go.
- Check how `/wayfinder` (third-party, `mattpocock-skills`) finds open and unblocked tickets. It follows `.docs/agents/issue-tracker.md`, so changing that doc should be enough, but confirm before converting.

## Acceptance

- `.docs/agents/issue-tracker.md` describes the frontmatter fields and the status vocabulary.
- Every ticket under `.docs/issues/` uses it, and `/wayfinder` still finds the next unblocked ticket.
- ADR 025 records the change as an amendment, and the `pr-flow` and `pr-commits` skills mention the new format wherever they name a ticket's status.
- A way to list open tickets per epic exists, or a decision not to build one is recorded here.

## Answer

Done 2026-12-11.

- **Fields:** `status` (required), `type`, `blocked-by`, `raised`, `source`, `resolved`, `resolved-by`. The proposed `epic` field is dropped: the epic is the directory name, and a field would only drift from it. Fields are filled only where a ticket stated them; every ticket under `.docs/issues/` (29 at the time) was converted by a throwaway script that removed only the `Status:`/`Type:` lines.
- **Resolved tickets:** they stay in place with `status: resolved`, `resolved` and `resolved-by`; no `resolved/` subfolder. A move would break `blocked-by` references, links from specs and ADRs, and `/wayfinder`'s scan of the effort directory. The directory is deleted when its feature merges, as before.
- **Listing:** `pnpm tickets` (`--all`, `--frontier`, `--epic <name>`) in `scripts/validate/tickets.mjs`. No `00-index` files exist in the repo, so none were retired. `pnpm validate` now runs `validate:tickets`, which checks status, type and `blocked-by` references.
- **`/wayfinder`:** its `SKILL.md` (mattpocock-skills 1.2.3) defers to the tracker doc's "Wayfinding operations" for how blocking, the frontier, claim and resolve are expressed, so rewording that section in `.docs/agents/issue-tracker.md` is enough. It was not run against the converted tickets.
- **Skills:** `pr-flow` and `pr-commits` do not name a ticket's status anywhere, so neither needed a change.
- **ADR 025:** amended (More Information, 2026-12-11).

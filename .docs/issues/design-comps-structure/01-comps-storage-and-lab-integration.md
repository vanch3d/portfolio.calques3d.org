Status: open (raised 2026-12-07, to be taken up when the site-nav work ends)

# Rethink comp storage and persistence; consider a home inside the app (design / lab)

Source: Nicolas, 2026-12-07, end of the site-nav comps round.

## Problem

Comps are important design artefacts and double as a tracking tool for work done, but their storage is split and fragile:

- Drafts live in `.impeccable/mocks/` (gitignored, served by `pnpm comps`, registry in `comps.meta.json`, also gitignored). Approval copies them to `.docs/design/comps/`.
- The registry (task, status, strategy) is lost with the folder, and a misplaced draft silently never shows in the index (happened on the site-nav comps: briefed to the archive folder, invisible to the server).
- Approved comps are static HTML with no index in the app, no link to the tickets, ADRs or PRs they drove, and no version history beyond filenames.
- Some comps referenced in tickets and in the registry (case-study-page-comp-v6-sheets) are not in the committed archive.

## Ideas to evaluate

- Commit the registry (or derive it from frontmatter in each comp) so status and task survive.
- Show comps in the Lab: a `/lab/comps` section (index by surface and status, linked to tickets, ADRs, PRs), or fold into the design-system pages.
- One folder convention enforced by the comp server and the design-director agent (draft, approved, superseded).
- Whether approved comps should be served by the app itself (static assets) rather than a side server.

## Open decisions

Which folder is source of truth; which metadata must be committed; public or private on the deployed site (comps are work-in-progress material); how this relates to ADR 025 (spec/ticket/index model).

## Related

`.claude/agents/design-director.md`, `.claude/commands/comp-approve.md`, `scripts/comps-server.mjs`, the missing v6 comp noted in `.docs/tasks/2026-12-07-site-nav.md`.

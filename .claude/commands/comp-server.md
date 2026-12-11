---
description: Check the design comp server at http://localhost:5001 (read-only; agents never start or stop it)
license: MIT
metadata:
  author: vanch3d
  version: "2.0"
---

Check the local design comp server for `.impeccable/mocks/`.

**Usage:** `/comp-server [status]`

**The server belongs to Nicolas, not to agents.** He runs `pnpm comps` (`scripts/dev/comps-server.mjs`, port 5001) from WebStorm. Agents never start, stop or restart it, and never kill a process on port 5001.

**status (default):** Check whether it is up with `curl -s -o /dev/null -w "%{http_code}" http://localhost:5001/comps.json` (200 = up). If it is up, list the files in `.impeccable/mocks/` with their sizes and modification times, or say clearly that no drafts exist yet. If it is down, tell him to run `pnpm comps`.

**Testing your own server changes:** run a second instance on another port (`COMPS_PORT=5099 node scripts/dev/comps-server.mjs`) and stop that instance, and only that one, afterwards.

**The index is automatic.** `http://localhost:5001/` renders from a live feed (`/comps.json`): every `.html` file in `.impeccable/mocks/` appears on reload, grouped under a subheading per task. Do not edit `index.html` to add a comp. Task grouping and status live in `.impeccable/mocks/comps.meta.json`: set `activeTask` at the start of a task, and set `status` (`pending` | `approved` | `rejected` | `superseded`) with a one-line `description` when a comp is decided. See `.claude/commands/comp-approve.md` and `.claude/agents/design-director.md`.

Ensure `.impeccable/mocks/` exists before listing it. Create it if missing.

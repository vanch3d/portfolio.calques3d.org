---
status: resolved
resolved: 2026-11-27
---

# 15 Sheet widths, text-only sheets and the revision table

Decided: 2026-11-27 (a v6 comp was needed to drop the revision table).
Source: design-director, round 3 comp `case-study-page-comp-v5-sheets`, 2026-11-27. Answers the "text-only sheets
feel empty" and "none issued" weaknesses in ticket 12.

## What was built

- Every sheet is as tall as its content (no minimum height, no fixed height), so a one-line paragraph is a short
  card and a very long one a tall card. Nothing is padded to fill a frame.
- On wide screens, a sheet with plates is the full column width (text left, plates right); a text-only sheet in
  a case that has plates is narrower (a reading measure plus padding). The change of width is the only signal
  that a sheet carries no plate. In a case with no plates at all, every sheet is one reading column.
- The revision table (Rev A, B, C to date) appears only on sheets that have plates, on wide screens only. Sheet
  edges show "Rev B, Fig. 4" only when there is a plate; text-only sheets show just their number. "None issued"
  no longer exists.
- Below 900px every sheet is full width, plates below the text, no revision table.

## Decision (Nicolas, 2026-11-27)

- Keep the wide and narrow rhythm: text-only sheets are narrower than sheets with plates.
- **Drop the revision table** (decoration, not information; the sheet edge already says "Rev B, Fig. 4").
  Needs a new comp version (v6) without it; v5 stays as a draft.

## Acceptance

- No empty box anywhere; no state text such as "none issued".
- The revision UI is absent on plate-less cases and on text-only sheets.

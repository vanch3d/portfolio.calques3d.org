---
status: resolved
resolved: 2026-11-27
---

# 16 Narrow screens: the sticky bar and the Overview

Decided: 2026-11-27.
Source: design-director, round 3 comp `case-study-page-comp-v5-sheets`, 2026-11-27.

## What was built

Below 900px (a real layout, not the desktop collapsed):

- A sticky bar at the top: Overview button, the case as a row of lines (chapter lines heavy, the current sheet
  the one red line), and the position ("07/54"). The pile sits directly under it.
- Sheets are single column; plates below their text at full width; no revision table; the pile uses shorter
  labels.
- Layout does not depend on a fixed viewport height, so browser chrome changing size, a short landscape
  viewport and text at 200 percent only change how many strips the pile may show (ticket 14).
- Resizing between widths keeps the current sheet (tested 1280 to 375 to 768 and back).

## Open points

1. At 375px the lines in the bar are about 3px apart: tapping one is not reliable. They are a progress read-out
   only. The Overview button is the navigation on phones (a grid of every sheet and chapter). Acceptable, or
   should the lines show chapters only?
2. The bar plus pile take 27 percent of a 667px phone screen at most (183px, measured at seven positions). That is the cost of keeping context
   readable. Acceptable, or should the pile reduce to the single immediate strip on phones?
3. Reduced motion keeps the pile (it is orientation, not motion); only the strip arrival and Overview fade
   are removed. Confirm.

## Decision (Nicolas, 2026-11-27)

All three open points accepted as built: the bar lines are a read-out only (Overview is the phone navigation),
the bar plus pile may use up to about 27 percent of a phone screen, and reduced motion keeps the pile.

(Original question, for the record:) Answer points 1 to 3. Shortcut keys (J, K, O) remain as in ticket 13: the comp's scaffold has an On/Off switch
to show the WCAG 2.1.4 mechanism.

## Acceptance

- The case reads correctly at 375 and 768 with no horizontal scroll, at 200 percent text, in a 600px tall
  viewport, and in reader mode.

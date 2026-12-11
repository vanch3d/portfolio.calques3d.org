---
status: resolved
resolved: 2026-11-27
---

# 14 Context pile: how much stays readable, and what gives way first

Decided: 2026-11-27.
Source: design-director, round 3 comp `case-study-page-comp-v5-sheets`, 2026-11-27. Follows ticket 12.

## What was built

The collapsed sheets above the current one are shown as a pile of strips, sticky under the top of the case
and costing no scroll length (the sheets themselves flow at their natural height; there is no fixed sheet
height any more, which is what fixes over-tall sheets for any paragraph length).

| Strip                    | Content                                                         | Height                     |
| ------------------------ | --------------------------------------------------------------- | -------------------------- |
| Chapter bar (if titled)  | section letter, "Chapter n of N", the chapter title             | one line                   |
| Older sheets, up to 3    | "Sheet nn" and the figure numbers only                          | edge, about one label line |
| Second previous sheet    | its opening words, one whole line                               | one line                   |
| Immediate previous sheet | its opening words, two whole lines (ends in an ellipsis if cut) | two lines                  |

Whole lines: the strip height is an exact number of text lines, so text is never cut through a line. The
chapter bar is a title the case already has; nothing depends on a heading (a flat case shows no bar).

Why two plus one: the reader needs the sheet just left (what the argument was doing) and a hint of the one
before it; beyond that the strip is orientation (a count and figure marks), not context. More readable strips
would cost more height for little gain and push the current sheet down.

Budget: the pile (plus the phone bar, where there is one) stays within 30 percent of the viewport height, and
the pile within 12rem. It steps down by plan when space is short:

1. chapter bar, 2 + 1 lines, 3 edge strips (desktop at 800px tall)
2. chapter bar, 2 + 1 lines, 1 edge strip (phone portrait, 667px tall)
3. chapter bar, 2 lines
4. chapter bar, 1 line
5. no chapter bar, 2 lines
6. no chapter bar, 1 line. Plans 5 and 6 are the last resort (a phone with text at 200 percent); the chapter title
   is given up before the sheet's own opening lines, because the contract says the immediate context must not
   depend on a heading.

Chapter boundary: when a chapter cut is the current position the pile is empty (the cut itself is on screen);
the first sheet after the cut shows the chapter bar only; from the second sheet on, the previous sheet appears.

## Decision (Nicolas, 2026-11-27)

Accepted as built: two-plus-one readable strips, edge strips beyond that, chapter title given up before a
sheet's own opening lines in the last resort.

## Acceptance

- The immediate previous sheet is legible in every plan; no plan cuts a line in half.
- A flat or plate-less case behaves identically (no chapter bar, no figure marks).

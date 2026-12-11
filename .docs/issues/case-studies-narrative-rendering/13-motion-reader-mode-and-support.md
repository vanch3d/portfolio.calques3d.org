---
status: resolved
resolved: 2026-11-27
---

# 13 Motion switch, reader mode and browser support

Decided: 2026-11-27; follow-up in ticket 20.
Source: design-director, round 2 case-page comps, 2026-11-26.

## Problem

The prototypes carry three things that are product decisions, not comp details:

1. A visible reduced-motion switch (besides `prefers-reduced-motion`) and a "Reader mode" switch that shows the
   same content as a plain column. In the comps they live in a scaffold bar. In the product they need a home
   (site nav? case page header?) and storage (a cookie or `localStorage`; SSG means the first paint cannot know).
2. Scroll-driven animations (`animation-timeline: view()`), sticky stacking and view transitions are used in the
   prototypes. I tested in Chromium only, where all of them run. Safari and Firefox support differs and moves
   (not tested here); the Drawing prototype
   falls back to an intersection observer (leader lines and plate frames switch state instead of drawing), the
   Stack and Stage use sticky and scroll listeners and need no flag, the lightbox zoom needs `startViewTransition`.
3. Keyboard: arrow keys, PageUp and PageDown scroll natively and nothing traps Tab. The prototypes add `J`/`K`
   (next and previous paragraph), `O` (overview, Stage only) and `X` (expand the current plate). Single-letter
   shortcuts need a way to turn them off (WCAG 2.1.4).

## Proposed resolution

- One site-wide "Reading" preference with two values (motion: full or reduced; layout: narrative or plain column),
  default from `prefers-reduced-motion`, stored in `localStorage` and read by a tiny inline script before paint so
  there is no flash. It sits in the nav stub, not on the case page only. The no-JS path is the plain column.
- Treat scroll-driven animation and view transitions as progressive enhancement: the page is complete without them
  (the fallbacks are in the prototypes). No polyfill.
- Keep `J`/`K` and `O`/`X` only if the shortcut can be disabled; otherwise drop them. Native scrolling is enough.

## Decision (Nicolas, 2026-11-27)

- **Reading preference: yes, site-wide, in the nav bar.** Where it applies locally is decided retrospectively,
  surface by surface, after the case pages exist (the case page is the first consumer).
- **Shortcuts stay**, on conditions: a global on/off switch, and a visible "list of shortcuts" help, likely also
  in the nav bar site-wide, with entries that depend on the current surface.
- Progressive-enhancement stance on scroll-driven animation and view transitions stands.

The control and shortcut help are cross-app scope: tracked in ticket 20.

## Acceptance

- Reduced-motion and reader mode work from one control, persist, and do not flash on load.
- Every effect has a reduced variant (demonstrated in the prototypes through the toggle) and the page reads
  correctly with JS and CSS off.

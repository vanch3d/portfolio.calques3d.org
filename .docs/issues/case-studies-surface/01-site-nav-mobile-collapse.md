---
status: resolved
---

# Site nav has no mobile pattern; needs a collapse

Spec: `.docs/tasks/2026-11-13-case-studies-surface.md` (Stage 3).

## Problem

`SiteNav.tsx` has no mobile pattern. At 375px, five links plus gaps already exceed about 327px of available width. Adding "Case studies" (about 92px) makes it worse. Found by the design-director while drawing the Stage 3 comp.

## Scope

- Design a mobile collapse for the main nav. The design-director's proposal in `.docs/design/comps/case-studies-entry-points-comp-v1.html` is a starting point only: a "Menu" button, a panel below the bar with flat 44px rows, ghost dividers and a heavy bottom rule.
- Own comp, own PR. Not part of the case-studies build.
- The case-studies PR adds the "Case studies" link to the desktop nav only.

## Related, not in scope

- The nav's contact link is red, and the home page's 2018 ticks are red. The nav is scroll-revealed over the home page, so two reds can show together. The era NavLinks also turn red on hover.
- The real nav had no current-page state. It has one now (see the Answer).

## Answer

Resolved by the site-nav epic (`epic/site-nav`, ADR 030). Below the `md` breakpoint `SiteNavBar` shows the site name and a "Menu" button; the panel under the bar lists the five sections as full-width rows with ghost dividers and a heavy bottom rule, and the current section carries `aria-current` and a heavy bar on its left edge. Checked at 375 × 667 on `/research`, closed and open. The "Case studies" link is one of the five sections. Not covered here: the panel is taller than the viewport once the Reading and Shortcuts sections are added, which is `.docs/issues/site-nav/06-nav-settings-panel-too-tall-on-small-viewports.md`.

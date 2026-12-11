---
status: open
raised: 2026-12-07
---

# PageShell context row: follow-ups

Raised while building PR B2 (context row in `PageShell`), 2026-12-07.

## Problem

1. **Folded breadcrumb.** The comp folds a trail of more than one parent behind a real "..." button below 768 (state 8). B2 does not build it: the trail wraps and keeps the current crumb.
2. **Local control targets.** The comp gives the local links 44px rows on a phone. B2 keeps the callers' own link markup, so those links are not yet 44px tall.
3. **Home-crumb assertions in route E2E.** `adr`, `design-system`, `engineering`, `lab`, `publications`, `research` and other route specs assert a breadcrumb link to `/`. With the `siteNav` flag on that crumb is gone, so those assertions only hold with the flag off. Update them at flag retirement (the name link in the site nav is the way home).
4. **Horizontal scroll on `/lab/design-system` at 375px.** The page is 425px wide: a `flex items-baseline gap-lg` nav in the page content (the section-nav specimen) does not wrap. It predates B2 and is outside the header; the context row itself fits.

## Options

- (1) A client "..." button on `Breadcrumb` for trails with more than one parent.
- (2) A shared local-controls component (a list of `NavItem`s) that the design-system layout and the case pages use.

## Acceptance

The narrow trail folds as drawn; local links are 44px high on a phone; the route specs no longer assume a home crumb.

## Resolved at flag retirement

Item 3: the route E2E specs (`adr`, `design-system`, `engineering`, `lab`, `publications`, `research`) assert the site nav's name link to `/` instead of a home crumb.

Item 4: the NavLink preview `nav` in `src/app/lab/design-system/page.tsx` now has `flex-wrap`. Measured at 375px on an own server: the page's scroll width was 425 and is now 375. Items 1 and 2 remain open.

## Resolved in B2

The PageShell spec runs axe with every rule on. `PageShell` renders its own `<main>`, so the spec mounts it with the new `cy.mountPage()` (`cypress/support/commands/index.ts`), which swaps the scaffold's `<main>` for a `<div>`, drops the scaffold `<h1>` and `<h2>`, and restores them after the test. The fixture brings its own `<h1>`.

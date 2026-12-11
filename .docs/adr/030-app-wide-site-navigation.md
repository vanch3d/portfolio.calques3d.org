---
number: 30
title: 'App-wide site navigation: one nav in the root layout, two rows'
status: accepted
date: '2026-12-07'
decision-makers: vanch3d
tags: ['architecture', 'accessibility', 'components']
---

# App-wide site navigation: one nav in the root layout, two rows

**Amended:** 2026-12-11 (home bar reveals on `:focus-visible`; its popovers close when it hides)

## Context and Problem Statement

Only the home page has a site navigation (`SiteNav`, fixed and revealed by hero scroll). Every other route has a breadcrumb in `PageShell` and no way to reach another section, change the reading preference, or switch and list keyboard shortcuts. The home nav repeats raw links, has no current-page state, hides "Case studies" below `md`, and carries the only red on the page. Case-study pages add their own sticky chrome, which assumes a nav that does not pin itself to the top.

## Decision

- **One `SiteNav`, mounted once in the root layout** (the `SkipNav` precedent). It serves every route including home and 404. It is built only from shared components; no per-surface variants. Differences come from props.
- **Two rows, one ruled band.**
  - **Site row:** name (the home link), five primary items (Research, Engineering, Case studies, Publications, Lab) and a "···" popover holding Reading (motion, layout), Shortcuts (global switch, list) and Contact. Five primary items is the cap. The current section carries `aria-current="page"` and a heavy ink rule. The nav adds no red.
  - **Context row:** rendered by `PageShell` on the server, directly under the site row. Breadcrumb on the left, the page's local controls on the right. It replaces `headerExtra`. It needs no portal, so it is present in the server HTML and with JavaScript off.
- **Behaviour.** Home keeps the fixed bar revealed at 30 percent of hero scroll, driven by a prop and also revealed on keyboard focus (`:focus-visible`, not `:focus-within`: a trigger left focused by a mouse click must not hold the bar up). The bar's popovers are portalled out of it, so they close when it hides again. On inner pages the site row is in normal flow and scrolls away, so route sticky chrome (`ChapterRail`, the case sheet bar) owns `top: 0`.
- **Route-specific content stays out of the nav.** The "···" widget holds only the site-wide controls. The shortcut entries of the current surface reach the shortcut list through `useShortcut` and `ShortcutProvider` (ADR 031), not through a slot in the nav. The breadcrumb and local links are rendered by `PageShell`.
- **Breadcrumb.** A leading crumb whose href is `/` is dropped by `PageShell` and `Breadcrumb`, since the name in the site row is the home link. The current crumb keeps its red (ADR 029), except on the case chapter page, where `PageShell` takes a prop to render it in ink because the chapter rail tick owns the red there.
- **Collapse.** One breakpoint, `md` (768). Below it the site row is the name and a Menu button; items and the "···" sections live in a Popover panel as 44px rows. No item is hidden by width alone.
- **Touch.** Shortcut entries are not hidden on `(hover: none)`; the section shrinks to the switch and "Show list".
- **Atoms.** Menu, Popover, Dialog/Sheet, Switch and a two-option segmented control are added on `@base-ui/react`, each catalogued and tested, plus `aria-current` on `NavLink`.

Non-goals: moving the breadcrumb trail into a layout (it is page data); a site-wide footer; contact content (the item stays hidden until `/contact` exists).

## Consequences

- Good, because every route gets site navigation, current-page state, a phone pattern and the preference and shortcut controls from one component.
- Good, because the breadcrumb and local links stay server-rendered, so no layout shift and no JavaScript dependency.
- Good, because the in-flow bar removes the conflict with the case page's sticky chrome and its 30 percent pile budget.
- Bad, because every route gains one more landmark; the `page-shell` E2E assertions change.
- Bad, because with the nav scrolled away on a long page, the preference and shortcut controls need scrolling to the top.
- Bad, because the current-crumb colour now depends on a `PageShell` prop on one surface, amending ADR 029's "red everywhere".

## Implementation Plan

- **Affected paths**: `src/app/layout.tsx`, `src/app/_components/SiteNav.tsx` (and its relocation), `src/components/ui/PageShell.tsx`, `Breadcrumb.tsx`, `NavLink.tsx`, new atoms in `src/components/ui/`, `src/app/lab/design-system/layout.tsx`, `src/app/case-studies/**`, `src/lib/flags.ts`, `messages/en.json`, `cypress/e2e/homepage.cy.ts`, `cypress/e2e/page-shell.cy.ts`.
- **Dependencies**: `@base-ui/react` (already installed).
- **Patterns to follow**: new routes use `PageShell` and pass their local controls to the context row; shortcut entries and widget sections go through the slot.
- **Patterns to avoid**: a second nav instance or surface-specific nav variants; raw `<a>`, `<button>` or copied class chains in nav code; a sixth primary item; red in the nav; hiding an item by width alone.

### Verification

- Home: `nav#site-nav` hidden at load, revealed after 30 percent of hero scroll, revealed on keyboard focus.
- Every shell route: one site nav, one breadcrumb, one `main#main-content`, the skip link first, axe clean at 375, 768 and 1280.
- Phone: Menu panel reaches every item and every "···" section with 44px targets, no horizontal scroll at 320 and at 200 percent text.
- Case chapter page: one red on the page.
- Grep check: no raw interactive HTML added in nav code.

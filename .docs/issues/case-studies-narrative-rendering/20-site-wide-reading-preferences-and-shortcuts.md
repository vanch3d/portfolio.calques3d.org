---
status: resolved
---

# 20 Site-wide reading preferences and shortcut help in the nav bar

Resolution: shipped in the site-nav epic (`epic/site-nav`, ADR 030 and ADR 031): the nav, the reading preference and the shortcut switch and list are live. The per-surface retrospective stays open until the case pages ship (TRACKER, Track S).
Source: Nicolas, 2026-11-27, decision on ticket 13. Cross-app: not specific to case studies.

## Timing (Nicolas, 2026-11-27)

Deferred: deal with this in light of the implemented pages, not before. The approved case-page comp (v6) makes
every top bar disappear while scrolling, so part of that design has to be corrected against the real site nav.
The shortcuts shipped with the site nav: `?` opens the list and is the only live key, behind a global on/off switch in the nav (WCAG 2.1.4); no other single-letter shortcut is live yet.

## Use case for the site-wide top nav (summary, 2026-12-07)

Input for the app-wide top navigation design. The case-study pages are the first consumer, not the owner.

**What the nav must be able to host** (decided in ticket 13, 2026-11-27):

1. **Reading preference**, one control, two values: motion (full or reduced, default from
   `prefers-reduced-motion`) and layout (narrative sheets or plain column). Persisted in `localStorage`, applied
   after hydration by a client component, with no injected script (as built, ADR 031); with no JS the page is the
   plain column.
2. **Keyboard shortcuts on/off**, a global switch (WCAG 2.1.4, single-character shortcuts must be switchable).
3. **Shortcut list** ("help"), opened from the nav and by keyboard, whose entries depend on the current surface
   (for the case page: next and previous sheet, overview, expand plate; other pages list none or their own).

**Constraints the nav design inherits from the case page** (approved comp v6, tickets 14 to 16):

- The comp **hides every top bar while scrolling** and replaces it with its own sticky bar (phone: Overview
  button, chapter lines, position "07/54"; desktop: spine on the edge, context pile under the top). Either the site
  nav stays out of that region on case pages (collapses away on scroll down, returns on scroll up or on focus), or
  the case chrome sits below it. The pile budget (30 percent of the viewport, 12rem) assumes the site nav is not
  permanently pinned on top. This is the main conflict to resolve.
- The preference and shortcut controls must be reachable by keyboard and screen reader even while the nav is
  collapsed, and must not rely on hover.
- Phone: no mobile nav collapse exists yet (`case-studies-surface/01-site-nav-mobile-collapse.md`); these controls
  need a home in that design (menu panel entry or compact icon-and-label buttons), at 44px tap targets.
- One red per surface: the nav adds none. The case page's current-sheet line already owns the red.
- Per-surface applicability (home arc, project pages, lab, publications) is decided retrospectively, after the
  case pages ship. The nav control is global, its effect is local; a surface that ignores the preference should
  say so rather than silently not respond.

**Not decided here:** exact control form (menu, popover, dialog), icon or text labels, whether the shortcut list is
a dialog or a page, and persistence beyond `localStorage`. These need the nav design pass (`/impeccable shape`).

## Consideration: start from the landing page menu (negotiable)

Nicolas, 2026-12-07. The home page already has a menu that appears once the reader scrolls past the hero. Use its
design as the starting point for the whole app: either apply it everywhere, or apply the new site-wide design to the
landing page too. The aim is design consistency across every surface. This is a consideration, not a constraint: the
design pass may depart from it with a reason.

What exists today (read 2026-12-07, `src/app/_components/SiteNav.tsx`, comp `homepage-comp-v4b-r2`):

- Fixed bar, hidden by default (`nav-hidden`), slides in when `HomepageScrollHandler` adds `nav-visible` at 30 percent
  of hero scroll. Home page only; every other route uses `PageShell` (breadcrumb header, no site nav), which is why
  the rest of the app has no top navigation.
- Content: the name in italic display type (aria-hidden, fades in), a flex rule, then the links Research,
  Engineering, Case studies (hidden below `md`), Publications, Lab, and a bordered item "···" for contact, the only
  red element (One Red Rule). The contact route is not implemented yet.
- Gaps the design must close: no mobile collapse (case studies simply disappears below `md`), no current-page
  indication, scroll reveal is tied to the hero so it cannot work on pages without one, and it carries none of the
  controls above (reading preference, shortcuts, help).
- Its link styling is repeated inline five times with raw `<Link>`, although `src/components/ui/NavLink.tsx` exists.

Open questions for the design pass:

1. Always visible on inner pages, or scroll-revealed as on home? The case page wants the bar out of the way
   (see the conflict above).
2. Does the name stay (it identifies the site once the hero is gone) and does the breadcrumb move into or beside
   the bar?
3. Where does the red go on pages where the contact item and the page's own red mark would both be present? The nav
   must not break the one-red rule on any surface.
4. Is "···" (contact) a placeholder to keep, hide until the route exists, or replace?

## Requirement: reuse components, no duplicate or hard-coded native HTML

Nicolas, 2026-12-07. **This is a requirement for the implementation, not a consideration.**

- Every part of the nav and its controls is built from existing components (`NavLink`, `Button`, Base UI primitives
  such as `Menu`, `Popover` or `Dialog`, `Tag`, `SectionLabel`, `Collapsible`, `Breadcrumb`, ...). Check
  `src/components/ui/` and the design-system catalogue first; promote anything route-local before reuse.
- No raw `<a>`, `<button>`, `<ul>`/`<li>` chains with copy-pasted class strings in nav code. Where no component fits,
  create one shared component with its catalogue entry and test, then use it everywhere. The existing
  `SiteNav` link repetition is the first thing to refactor.
- One nav component for the whole app, used by `PageShell` and by the home page. No per-surface variants of the
  nav; differences come from props (for example a hero-linked reveal), not from copies.
- Review gate: the reviewer checks by grep that no new raw interactive HTML was added in nav code, and that the
  catalogue shows every new piece.

## Ready for planning

Inputs a planning session needs, in order:

1. Nav audit (S): inventory every top-of-page element in the app (home `SiteNav`, `PageShell` header and
   `Breadcrumb`, project and case pages' own bars, lab layout), the shared components available, and the gaps. Output
   a short table in this ticket.
2. Design pass (`/impeccable shape`, then comps via `design-director`): one nav for all surfaces, desktop and phone
   (it must also settle `case-studies-surface/01-site-nav-mobile-collapse.md`), including the reading-preference
   control, shortcut switch, shortcut list, and the behaviour with the case-page sheet chrome. Surface brief for the
   nav; comps approved before code.
3. Decisions to record before implementation: the open questions above and the control form (menu, popover,
   dialog); an ADR for preference storage and the no-flash approach, and one for the app-wide nav.
4. Implementation as small steps behind a flag (as D0 of the narrative plan): nav component refactor on reused
   atoms and migrated home page; `PageShell` integration; preference store and its applier; controls; shortcut
   list; per-surface retrospective. Each step with Vitest, Cypress CT with axe, E2E on the affected routes.
5. Sequencing: it blocks the case-page steps that depend on the nav (narrative plan step 8 onward revisits D3 with
   the real header). Steps 4 and 5 of the landing PR do not depend on it.

Related: `.docs/issues/page-chrome-consistency/01-header-and-responsive-layout-consistency-review.md`,
`.docs/issues/one-red-rule-review/01-cross-app-review-of-red-usage-in-navigation.md`,
`.docs/issues/case-studies-surface/01-site-nav-mobile-collapse.md`, ticket 13 and ticket 16 of this folder.

## Scope

1. **Reading preference** in the site nav: motion (full or reduced, default from `prefers-reduced-motion`) and
   layout (narrative or plain column). Persisted in `localStorage` and applied after hydration (a first plan used a
   tiny inline script before paint; ADR 031 replaced it, accepting a brief flash); the no-JS path is the plain column.
2. **Keyboard shortcuts**: a global on/off switch (WCAG 2.1.4, single-character shortcuts) and a "list of
   shortcuts" help reachable from the nav bar. The list is surface-dependent: it shows only the shortcuts that
   exist on the current page.
3. **Retrospective review**: after the case pages ship, walk every surface and decide whether the preference
   applies locally (home arc, project page, lab, publications). Record the result here.

## Dependencies and constraints

- The nav has no mobile collapse yet: `.docs/issues/case-studies-surface/01-site-nav-mobile-collapse.md`. The
  preference and shortcut help must fit that design, so decide them together.
- Related: `.docs/issues/page-chrome-consistency/01-header-and-responsive-layout-consistency-review.md`,
  `.docs/issues/one-red-rule-review/01-cross-app-review-of-red-usage-in-navigation.md` (the nav must add no red).
- Component rules: Base UI primitive, strings in `messages/en.json`, CT spec with axe, i18n namespace per component.
- Needs a design pass (`/impeccable shape`) and probably an ADR (preference storage, no-flash approach).

## Acceptance

- One control sets motion and layout, persists, and does not flash on load.
- Shortcuts can be turned off globally; the list shows the current surface's shortcuts and opens by keyboard.
- Retrospective surface review recorded.
- One nav component serves every route including home, built only from existing or newly catalogued shared
  components (no raw native HTML in nav code), with no added red.

## Decisions at planning start (Nicolas, 2026-12-07)

1. **Mounted once in the root layout.** Open: how a route injects its "local" controls into the nav (see design question A).
2. **Inner pages: an in-flow bar that scrolls away** (not pinned). Home keeps the hero-revealed fixed bar. This is how the
   case page's sticky chrome gets `top: 0`.
3. **Contact "···" and the controls.** Alternative proposal: the "···" item becomes a widget that holds the reading
   preference, shortcut switch and shortcut list (and contact), so the primary nav stays at five items or fewer. To be
   settled in the design pass.
4. Work happens on `feat/site-nav`, branched from `main`.

## Design questions raised by the audit

- **A. Route-local controls.** The nav lives in the root layout, which cannot see page data. Candidates: a slot filled
  by the page through a portal or a small registration context (`<NavLocal>` rendered by the page, shown in the nav);
  or the nav only reads a typed registry keyed by route (static, no portal). Needs to cover shortcut-list entries too.
- **B. Hosting inside "···".** Widget form (popover or dialog), what is in it (preference, switch, shortcut list,
  contact), and how it reads on phone (inside the Menu panel).
- **C. Five-item cap.** Primary items today: Research, Engineering, Case studies, Publications, Lab (five). The name
  is the home link, not a sixth item.
- **D. The ChapterRail** is already `sticky top-0 z-rail`; with an in-flow nav it still works, but its relation to the
  nav when the nav is in view at page top must be drawn.
- **E. Section links** (design-system `headerExtra`) and `ProjectNav` are page navigation, not site navigation; they
  stay in the page but their gap to the nav needs one rule (see ticket page-chrome-consistency/01).

## Nav audit (2026-12-07)

### Top-of-page elements by route

| Route                                             | Top-of-page today                                                                                              | Site nav  | Pinned / sticky                                                                     | Route-local controls near the top                     |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `/`                                               | Fixed `SiteNav` (hidden until 30% hero scroll via `useHomepageScroll`)                                         | home only | fixed nav                                                                           | none                                                  |
| `/research`, `/engineering`, `/lab`               | `PageShell` header: `Breadcrumb`                                                                               | none      | none                                                                                | none                                                  |
| `/publications`                                   | `PageShell` header: `Breadcrumb`; search bar and tag drawer in the page body                                   | none      | none                                                                                | search, tag filter (in body)                          |
| `/lab/adr`                                        | `PageShell` header: `Breadcrumb`; ruled sheet header in body                                                   | none      | none                                                                                | none                                                  |
| `/lab/design-system/*`                            | `PageShell` in `layout.tsx`: `Breadcrumb` + `headerExtra` section links (Colors, Typography, Atoms, Molecules) | none      | none                                                                                | section links (page nav)                              |
| `/projects/[slug]`                                | `PageShell` header: `Breadcrumb`; `ProjectNav` prev/next in the footer slot                                    | none      | none                                                                                | prev/next                                             |
| `/case-studies`                                   | `PageShell` header: `Breadcrumb`                                                                               | none      | none                                                                                | none                                                  |
| `/case-studies/[project]/[slug]` and `/[chapter]` | `Breadcrumb` + `headerExtra` `CaseStudyProjectLink`; `ChapterRail` below the title                             | none      | `ChapterRail` is `sticky top-0 z-rail`; v6 sheet chrome will add its own sticky bar | chapter rail, project link; later overview, shortcuts |
| 404                                               | `PageShell` with `Breadcrumb`                                                                                  | none      | none                                                                                | none                                                  |

### Shared components

| Need                           | Exists                                                                                      | Gap                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Nav link                       | `NavLink` (label, ghost underline, hover)                                                   | no `aria-current` state; `SiteNav` ignores it (five raw `<Link>`) |
| Nav item with border (contact) | none                                                                                        | new nav-item or `NavLink` variant                                 |
| Menu, Popover, Dialog, Switch  | none (only `Checkbox`, `Radio`, `Field`, `Fieldset`, `Collapsible`, `SkipNav` wrap Base UI) | four new catalogued atoms on `@base-ui/react` 1.8                 |
| Button                         | `Button` (cva)                                                                              | check an icon-and-label or quiet variant for nav triggers         |
| Section label, Tag, Breadcrumb | `SectionLabel`, `Tag`, `Breadcrumb`                                                         | none                                                              |
| Visibility toggling            | `nav-hidden`, `nav-visible`, `z-nav`, `h-nav` utilities                                     | the scroll-reveal is coupled to the hero ids; needs a prop        |
| Feature flags                  | `src/lib/flags.ts` (ADR 028)                                                                | add a `siteNav` flag                                              |

### Gaps confirmed

- No site nav on any route but `/`; the home nav has no mobile collapse (case studies link hidden below `md`), no
  current-page state, red on the contact item.
- Breadcrumb's first crumb duplicates the home link the nav will carry.
- E2E contracts to keep or migrate: `nav#site-nav` and `nav-hidden`/`nav-visible` in `cypress/e2e/homepage.cy.ts`,
  `SiteNav.spec.cy.tsx`, `cypress/e2e/page-shell.cy.ts` (landmark counts change when a nav is added to every route).
- Not read in detail: the v6 case-page comp; the publications page controls (taken from the file list).

## Confirmed in shape (2026-12-07)

Two-row consolidation (site row plus server-rendered context row), "···" popover, slot only for client widget sections: see `.docs/tasks/2026-12-07-site-nav.md`.

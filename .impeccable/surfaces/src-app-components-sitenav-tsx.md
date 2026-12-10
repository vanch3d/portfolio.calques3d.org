---
version: 1
slug: 'src-app-components-sitenav-tsx'
primary_target: 'src/app/_components/SiteNav.tsx'
related_targets:
  ['src/app/layout.tsx', 'src/components/ui/PageShell.tsx', 'src/components/ui/Breadcrumb.tsx']
---

## Surface

Route: every route (root layout). Replaces the home-only `SiteNav` and the per-page header frame.
Visitor mode: **Operate** (navigation and preferences; brand lives in line weight and detail, not expression).
Audience: recruiters scanning for the five sections in seconds; peers who want preferences and shortcuts without hunting.
Ticket: `.docs/issues/case-studies-narrative-rendering/20-site-wide-reading-preferences-and-shortcuts.md`. Plan: `.docs/tasks/2026-12-07-site-nav.md`.

## Job / Task / Proof

Anyone, on any page, can see where they are, move to another section, and set how the site behaves for them (reading
preference, keyboard shortcuts), reachable by keyboard and screen reader and with no hover dependence. Proof: one nav
component serves every route including home, built from catalogued shared components, with no added red.

## Structure (confirmed 2026-12-07)

Two rows, one ruled band.

1. **Site row**, one `SiteNav` mounted once in the root layout: name (home link) · Research · Engineering · Case
   studies · Publications · Lab · "···". Five primary items maximum.
   - Current section: `aria-current="page"` plus a heavy ink rule replacing the ghost underline. No red.
   - Home: fixed, hidden, revealed by hero scroll (as today, driven by a prop, not hero ids baked in).
   - Inner pages: in normal flow, scrolls away; route sticky chrome (ChapterRail, case sheet bar) owns `top: 0`.
   - "···": popover panel with sections Reading (motion full or reduced; layout narrative or plain column),
     Shortcuts (global on/off switch plus "Show list" opening a dialog; list depends on the current surface), Contact.
     Contact is hidden until `/contact` exists.
2. **Context row**, inner pages only, server-rendered by `PageShell` (no portal; works with no JS): breadcrumb left,
   the page's local controls right. Replaces `headerExtra`. The breadcrumb drops its first crumb (the name in the site
   row is the home link); the current crumb keeps its red (ADR 029). Design-system section links and the case page's
   "Project: X" link become right-side local controls. With nothing to show on the right, the row is the breadcrumb.

Route-specific content stays out of the nav: per-surface shortcut entries reach the list through `useShortcut`
(ADR 031). The Reading control says so when no page uses a setting yet.

## Constraints

- Reuse: no raw `<a>`, `<button>` or copy-pasted class chains in nav code. New atoms (Menu or Popover, Dialog, Switch,
  nav item, `aria-current` on `NavLink`) are built on `@base-ui/react`, catalogued in the design system, tested.
- One red per surface: the nav adds none. Flat by construction; line weights only; focus is the global ring.
- Phone: no width-hidden items. Menu button opens a panel of flat 44px rows (ghost dividers, heavy bottom rule) holding
  the five items plus Reading, Shortcuts and Contact sections. Settles `case-studies-surface/01-site-nav-mobile-collapse.md`.
- No-JS path: links, breadcrumb and local links render; preference defaults to the plain column.
- Preference applied after hydration by a client component that sets `data-motion`, `data-layout` and `data-shortcuts` on `<html>` (no injected script, ADR 031), stored in
  `localStorage`. WCAG 2.1.4: single-character shortcuts can be turned off; shortcut list opens by keyboard.
- All strings in `messages/en.json`, one namespace per component. WCAG 2.1 AA, axe clean.
- Was built behind a `siteNav` flag (ADR 028), since retired.

## States and ranges

Home (hero visible, revealed), inner page with and without local controls, case chapter page with ChapterRail and the
sheet chrome (how the bands stack when the site row has scrolled away), 404, phone closed and open, popover open,
shortcut dialog (surface with entries, surface with none), shortcuts off, reduced-motion on, keyboard focus in each.

## Open decisions for the comps

- How the context row's right side behaves on narrow widths before the Menu appears.
- Home reveal: what the row shows at the moment of reveal (name fade as today).
- The "···" trigger's label for assistive tech and whether it needs a visible text label on desktop.
- Whether the first crumb removal is done in the nav PR or a follow-up (8 namespaces).

## Anti-goals

No hover-only access, no sixth primary item, no red, no portal for the breadcrumb, no per-surface nav variants.

## Responsive (designed from the outset, not retrofitted)

Every comp is drawn at three widths side by side: 375 (phone), 768 (tablet), 1280 (desktop), plus a 320 stress case and
a 200 percent text-size case. Tailwind defaults only (sm 640, md 768, lg 1024); the nav's collapse breakpoint is one
decision, named in the comp.

- **Site row:** the five items and "···" must not wrap or overflow at any width. Below the collapse point the row is
  name plus a Menu button; items live in the panel. No item is hidden by width alone (the current "Case studies
  disappears below md" is the defect to close).
- **Context row:** breadcrumb and local controls stack or collapse deliberately: long trails truncate from the left
  (keep the current crumb), local controls move under the breadcrumb or into the Menu panel, never clipped.
- **Panels:** the "···" popover becomes a full-width panel inside the Menu on phone; the shortcut dialog becomes a
  full-height sheet. 44px tap targets, no hover dependence, safe against dynamic browser chrome.
- **Touch and keyboard:** shortcut entries are not hidden on `(hover: none)` (ADR 030); the section shrinks to the
  switch plus "Show list". The preference stays everywhere.
- **Pinned vs in-flow:** home's fixed bar and the in-flow bar are shown at each width, with the case page's sticky
  chrome (ChapterRail, phone bar and Overview button) stacked below the scrolled-away nav; the 30 percent pile budget
  must hold.

## Approved decisions (Nicolas, 2026-12-07)

- Collapse breakpoint 768 (md). Site row below it: name plus Menu button; local controls wrap under the breadcrumb.
- "···" is glyph-only with accessible name "Reading, shortcuts and contact"; open state is the selected state.
- Home reveal by prop, also on `:focus-within`. First-crumb removal in the nav PR (PageShell and Breadcrumb drop a
  leading "/" crumb). Dead namespace strings removed in a follow-up.
- Current crumb is ink on the case chapter page (the ChapterRail tick owns the red) via one PageShell prop; red
  elsewhere. This departs from ADR 029's "red everywhere" and is recorded in the app-nav ADR.
- Touch: shortcuts are not hidden on `(hover: none)`; the section shrinks to switch plus "Show list" (full-height sheet).
- New atom: two-option segmented control for Motion and Layout. Atoms to catalogue: Menu, Popover, Dialog/Sheet,
  Switch, segmented control, `aria-current` on `NavLink`.
- Known gap handed to the case-page comp: a "Reading" button in the sheet chrome, since the nav scrolls away.

## Direction Contract

**COMP:** `.docs/design/comps/site-nav-comp-v1-board.html` (decision record) and `.docs/design/comps/site-nav-comp-v1.html` (interactive prototype)

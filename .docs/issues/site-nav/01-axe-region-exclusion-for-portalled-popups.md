---
status: open
raised: 2026-12-07
---

# Axe `region` rule is disabled in the open-state specs of portalled popups

Raised by the PR A1 review (PR #49), 2026-12-07. Rule: `.claude/rules/accessibility.md` allows an axe exclusion only with a code comment citing the reason and a ticket to resolve it.

## Problem

`Popover.spec.cy.tsx` and `Menu.spec.cy.tsx` (and, in PR A2, the phone panel in `SiteNavBar.spec.cy.tsx`) run their open-state axe check with `{ rules: { region: { enabled: false } } }`. Base UI portals the popup to `<body>`, outside the scaffold's `<main>`, so axe's `region` rule ("all content in landmarks") flags it. Every other rule still runs. The code comment gives the reason; this ticket is the missing ticket.

## Options

- Make the scaffold's mount point a landmark-wrapping container for portalled content (for example a portal root inside `<main>` in `cy.mountAccessible()`), so the exclusion is no longer needed.
- Keep the exclusion for popups only, and assert landmark membership in an E2E on a real page, where the popup lives inside the page shell.

## Acceptance

No `region` exclusion remains in the CT specs, or the E2E on a shell route proves the open popup is inside a landmark with zero axe violations.

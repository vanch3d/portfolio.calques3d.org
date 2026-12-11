---
status: open
raised: 2026-12-07
---

# Popover atom: focus return is untested and did not work in Cypress component tests

Raised while building PR B1 (phone panel on the Popover atom), 2026-12-07.

## Problem

After Escape closes a Popover in a Cypress component test, focus lands on `<body>`, not on the trigger. A bare Popover fixture behaves the same; an explicit `finalFocus` did not change it. The `Menu` and `Dialog` atoms do return focus (the Dialog needed a hand-rolled fix, see its spec). `Popover.spec.cy.tsx` has no focus-return assertion, so the atom's behaviour is unproven.

In a real browser (Playwright, 375px, flagged dev server) focus returned to the Menu button after Escape, but the nav also returns it itself: `SiteNavBar` focuses its Menu button in `onOpenChange` on every close except an outside press. So the real-browser result does not show whether the atom works on its own.

Related, found in the same work and not diagnosed: with `positionMethod="absolute"` inside the in-flow bar, Base UI threw an uncaught "ResizeObserver loop" error under Cypress on every panel-open run; `fixed` is used for both placements.

## Options

- Add a focus-return spec to `Popover.spec.cy.tsx` that also runs in a real browser (Playwright smoke), and settle whether it is a CT-only artefact or a defect in the atom.
- If it is a defect, fix it once in the atom (as Dialog does) and remove the nav's own focus handling.

## Acceptance

The Popover atom has a focus-return spec that passes, and `SiteNavBar` no longer needs its own focus handling, or the ticket records why it must keep it.

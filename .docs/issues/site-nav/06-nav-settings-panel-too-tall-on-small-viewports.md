---
status: open
raised: 2026-12-09
---

# The nav settings panel grows too tall for phones and small viewports

Raised while building PR D (shortcuts), 2026-12-09. To be settled once every element is in, before the flag is retired.

## Problem

The phone Menu panel stacks the five section links, the Reading section (two segmented controls and a note) and the Shortcuts section (switch, "Show list", hint). At 375 × 667 it is taller than the viewport, so it scrolls inside itself and "Show list" sits below the fold. Every control added to the "···" widget makes this worse (Contact is still to come, and surfaces may add local sections). The desktop popover has the same content and is tall but fits.

A side effect: with the panel at its max height, the popover positioner can raise the browser's "ResizeObserver loop completed with undelivered notifications" notification, which Cypress treats as a failure. PR D works around it by ignoring that one message in `cypress/support/e2e.ts`. That workaround should go once the panel no longer hits its height limit.

## Options to weigh

- **A different paradigm for the settings:** tabs or an accordion inside the panel (links always visible, one settings section open at a time), so the panel height is bounded.
- **Split the panel:** the Menu keeps the five links only; Reading and Shortcuts move to their own trigger or sheet on phones (the shortcut list is already a full-height sheet).
- **Compact the content:** drop the layout note and the shortcuts hint on phones, or move them behind a disclosure.

Needs a design pass (comp at 375, 320 and 200 percent text) before code; it touches the approved nav comp, so the decision is recorded there and in ADR 030.

## Acceptance

- At 375 × 667, and at 320 wide with 200 percent text, every control in the panel is reachable without the panel scrolling past a control the visitor cannot see, and the primary links stay one tap away.
- The ResizeObserver exception in `cypress/support/e2e.ts` is removed and the homepage and page-shell E2E stay green.
- The decision and the changed comp are recorded (ADR 030, the nav surface brief).

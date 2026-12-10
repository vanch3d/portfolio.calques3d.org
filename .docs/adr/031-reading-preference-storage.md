---
number: 31
title: 'Reading preference storage and application after hydration'
status: accepted
date: '2026-12-07'
decision-makers: vanch3d
tags: ['architecture', 'accessibility', 'rendering']
---

# Reading preference storage and application after hydration

## Context and Problem Statement

The site offers one reading preference with two values: motion (full or reduced, defaulting from `prefers-reduced-motion`) and layout (narrative sheets or a plain column). Pages are statically generated, so the server cannot know the preference when it renders. A cookie would force dynamic rendering of otherwise static routes (ADR 020, 023). Single-character keyboard shortcuts also need a persisted global on/off switch (WCAG 2.1.4). The question is how a stored choice reaches the page without opening a way to run arbitrary code in it.

## Considered Options

- **A script that runs before first paint** (inline in the layout, or a static file). No flash, but it is code executed on every page, outside React: an inline one is a string injected into the page, and any script needs its own safeguards and tests. Rejected while no surface needs it.
- **A cookie, read on the server.** No flash, but it makes every route dynamic. Rejected (ADR 020, 023).
- **Apply once the page has hydrated.** A small client component reads storage and sets attributes on `<html>`. No script is injected; it is ordinary, typed, tested React. A visitor whose stored choice differs from the default can see the default for the moment before hydration. Chosen.

## Decision

- **Storage:** `localStorage`, one key per setting (motion, layout, shortcuts), read only on the client. No cookie, so static and ISR routes stay static.
- **Application:** a client component in the root layout, `ReadingPreferenceApplier`, renders nothing. After hydration it reads the stored values and the OS setting and sets `data-motion`, `data-layout` and `data-shortcuts` on `<html>`. CSS and components key off those attributes. No script is injected into the page, and nothing from storage is ever written into it except one of the known values. Every change to the attributes goes through one function, `commitReading`, which also dispatches a `reading-preference-change` event on `window`; the store hook subscribes to it, so a control mounted anywhere re-reads the attributes. That event is the only coupling between the applier, the hook and the controls.
- **Shortcuts:** the global on/off switch is the third setting (`reading-shortcuts`, `on` or `off`, default `on`), stored and applied like the other two. `ShortcutProvider`, mounted once in the root layout, owns the single `keydown` listener and the shortcut list dialog. A surface registers a key with `useShortcut` for as long as it is mounted, so the list shows exactly the current page's shortcuts. The rules for when a key fires live in one tested module (`src/lib/shortcuts.ts`): nothing fires while the switch is off, while another modal is open, with Ctrl, Meta or Alt held, on auto-repeat, during IME composition, or while the visitor types in a field (input, textarea, select, contenteditable, role textbox or combobox). While the list is open only `?` works, and it closes the list. Lower-case letter keys also match with Caps Lock on, not with Shift held. The only global key is `?`, which toggles the list; the "Show list" button in the nav does the same, so the list is reachable without a keyboard shortcut.
- **Shortcuts default on, before the applier runs:** the server renders and the client assumes `shortcuts: on`, and a stored `off` takes effect only once the applier has set the attribute. In that brief window after hydration a single-character key can fire. This is accepted: the window ends as soon as the applier runs after hydration, the only global key opens a dialog that can be closed with `?` or Esc and changes nothing on the page, and the alternative (a pre-paint script) is rejected above. A surface that registers a destructive shortcut must not rely on the default and has to revisit this.
- **Defaults and no-JS path:** with no stored value, motion follows `prefers-reduced-motion`; layout defaults to the plain column. Until the applier runs, and with JavaScript off, the page is the plain column, and a media query in the base CSS applies the OS reduced-motion setting without any attribute. A surface opts into the narrative layout only when the attribute says so.
- **Single source of logic:** the parse, validate and default rules live in one tested module (Vitest). A stored value that is not one of the known values is ignored. Invalid or unavailable storage (private mode, quota) falls back to the defaults and never throws.
- **Scope:** the preference is global, its effect is local. The Reading control says so when no page uses a setting yet, rather than letting it silently do nothing.

## Consequences

- Good, because there is no injected script, no server dependency, and static rendering is preserved.
- Good, because the default is the accessible, JavaScript-free reading.
- Bad, because the preference does not follow the visitor across browsers or devices.
- Bad, because a visitor who chose a non-default value sees the default until hydration. For motion that is a one-time play of the page-load animations for someone who chose "Reduced" over an OS that says "full". For layout it would be a visible switch from the plain column to narrative sheets, which is why a surface that consumes layout must revisit this decision: the likely answer is a static script file with its own tests, not an inline string.
- Bad, because the first server render never reflects the stored layout; surfaces must be styled by attribute, not by server-rendered branches.

## Implementation Plan

- **Affected paths**: `src/app/layout.tsx`, `src/app/_components/ReadingPreferenceApplier.tsx`, `src/lib/reading-preference.ts` (and test), `src/lib/hooks/useReadingPreference.ts`, the Reading control inside the site nav popover, CSS keyed on `[data-motion]` and `[data-layout]`, `messages/en.json`.
- **Patterns to follow**: style by `html[data-layout]` and `html[data-motion]` attributes; read and write only through the shared module.
- **Patterns to avoid**: a cookie; reading `localStorage` during render; a layout decision made in a server component; writing anything from storage into the page except a known value; an injected script.

### Verification

- Vitest: defaults, validation, `prefers-reduced-motion` fallback, unavailable storage, junk values.
- CT: the applier sets the attributes from storage and the OS setting, and ignores junk.
- E2E: a stored value is applied after hydration and survives navigation and reload; the served HTML carries no attribute and no script, and is the plain column.
- Axe clean with each combination of the two settings.

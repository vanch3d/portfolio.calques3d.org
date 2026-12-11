---
status: open
raised: 2026-12-08
---

# next-intl message keys are not type-checked

Raised 2026-12-08 while writing the Reading control for the site-nav epic (PR C). Outside the epic's scope: it concerns every component that calls `useTranslations()` or `getTranslations()`. No spec; this ticket is the record.

## Problem

`src/types/i18n.d.ts` declares the global `IntlMessages`, which is the next-intl v3 way to type messages. The repo is on next-intl `^4.13.5`, which ignores it, so no message key is checked. A probe file proves it: with the current declaration, `tsc --noEmit` accepts both

```ts
const t = useTranslations('ReadingControl')
t('definitely_not_a_key')
t(`motion_${value}`) // value: 'full' | 'bogus', so 'motion_bogus' does not exist
```

A typo, a deleted message, or a value added to a union that builds a key (`MOTION_VALUES.map((value) => t(`motion_${value}`))`) fails only at runtime, as a missing-message error or a rendered key. Two documents say the opposite: `CLAUDE.md` ("i18n") and `.claude/rules/i18n.md` ("TypeScript will catch missing keys via the generated types"), and the comment in `i18n.d.ts` itself.

## Evidence for the fix

Replacing the declaration with the v4 form, as a throwaway experiment (reverted):

```ts
import en from '../../messages/en.json'

declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof en
  }
}
```

- both probe keys are rejected, and for a template key `tsc` names the failing literal (`motion_bogus`);
- namespaces are checked too (`useTranslations('Typo')`);
- across the whole codebase it reported one existing error: `src/app/projects/[slug]/_components/ResourceAnnotationBar.tsx:56`, where `MESSAGE_KEY` is a lookup table typed as plain `string` and passed to `t()`. Typing the table as the union of its keys fixes it.

## Limits to know

The check covers that a key exists, not that the ICU parameters passed match the message, and not that every key in `en.json` is used. A second locale would need its own check against `en.json` (a test comparing key sets), because only `en` is typed.

## Options

- **v4 `AppConfig` augmentation** (the experiment above) plus the one-line `ResourceAnnotationBar` fix. Smallest change, checks every call site at build time.
- **A Vitest that walks the code and `en.json`** for missing and unused keys. Catches unused keys, which the type cannot, but not at the call site; a complement, not a substitute.
- **Explicit key maps** where a key is built from a union (`{ full: 'motion_full' } as const`). Clearer to read but a second list to keep; unnecessary once the types check template keys.

## Acceptance

- `src/types/i18n.d.ts` uses the v4 declaration and `tsc` fails on a missing key and on a template key that can produce one (a spec or a `tsc` probe in a test proves it).
- `ResourceAnnotationBar` and any other call site the change flags are fixed with no cast and no `any`.
- `CLAUDE.md`, `.claude/rules/i18n.md` and the `i18n.d.ts` comment describe what is actually enforced, including the limits above.

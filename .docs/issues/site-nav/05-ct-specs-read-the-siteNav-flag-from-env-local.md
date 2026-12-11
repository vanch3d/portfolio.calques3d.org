---
status: resolved
raised: 2026-12-08
---

# CT specs for the flag-off path fail when `.env.local` turns the siteNav flag on

Raised while building PR C (reading preference), 2026-12-08.

## Problem

`SiteNav.spec.cy.tsx` asserts the flag-off behaviour (the legacy bar, nothing from the layout mount). Cypress CT bundles the app with the environment's `NEXT_PUBLIC_FLAG_SITE_NAV`, and `.env.local` is read too. With `NEXT_PUBLIC_FLAG_SITE_NAV=true` in `.env.local`, which is the normal state while working on the nav, 4 of its 4 tests fail; with `NEXT_PUBLIC_FLAG_SITE_NAV=false` in the shell they pass. A green run therefore depends on a developer's local file, and CI and the author can disagree.

## Options

- Pass the flag to the component explicitly in the spec (a prop or a mocked `isFlagEnabled`), so the spec states the mode it tests instead of inheriting it.
- Pin the flag in `cypress.config.ts` for CT (`env` for the webpack dev server) to the value each spec file needs.

## Acceptance

`SiteNav.spec.cy.tsx` passes whatever `.env.local` holds, and each spec says which flag mode it tests.

## Answer

Resolved by retiring the `siteNav` flag (branch `refactor/site-nav-flag-retirement`). The flag, `LegacySiteNav` and the selector logic are gone, so no spec reads the flag and `.env.local` can no longer change the outcome. `SiteNav.spec.cy.tsx` now tests the new bar only.

---
status: open
raised: 2026-12-10
---

# A failed Zotero fetch is cached as an empty list for a year

Raised 2026-12-10, while working on `fix/site-nav-small-fixes`. Seen on a local dev server; the live deployment was correct. Not caused by the site-nav epic (the data layer files are unchanged against `main`).

## Problem

`/publications` and the homepage's "N publications →" link showed 0 publications on a dev server, while the per-project publication lists were fine and the live site showed the correct 45.

The cause is in `src/lib/publications.ts`. `getCachedPublications()` wraps the Zotero fetch and citation formatting in `try/catch` and returns `[]` on any failure (by design: ADR 020 says a Zotero outage must not fail the page). The `try/catch` sits **inside** the `unstable_cache` callback, so the empty array is a successful result and is stored like any other. The entry is written with `revalidate: 31536000` (one year) and is only dropped by `revalidateTag('publications')` or by deleting the cache file.

Evidence, from the dev server's cache:

- `.next/dev/cache/fetch-cache/a86623b8095eab3dc6ef86cc6130eb866052cbba5749dcb53eb268425257ee35` held `{"body":"[]", ..., "revalidate":31536000, "tags":["publications","publications-ALL"]}`, written 2026-12-08 17:15:24 and still served two days later (the page answered in 0.15 s with "Records: 0").
- The per-project entries are separate cache keys (`publications-<tag>`), rewritten later, so those lists were unaffected.
- Zotero itself was reachable the whole time: `pnpm probe:zotero` returned 45 items with the same credentials.

What made it hard to see:

- **Nothing logs the failure.** The `catch` has no `console.error`, so the terminal showed nothing on 8 December and shows nothing now. What failed on 2026-12-08 at 17:15 (network, a Zotero error, a missing environment variable at startup, the citation formatter) is unknown.
- **Two cache folders.** `next dev` reads `.next/dev/cache`; a `next build` writes `.next/cache`. The build cache held the correct 45 items, which looked like proof that the data was fine.
- **Sticky for a year, per key.** One bad moment on one key stays until someone clears it.

## Why no test failed

- `src/lib/publications.test.ts` (line 45) asserts that a Zotero failure resolves to `[]`: it tests the fallback as the wanted behaviour and mocks the API, so it never runs against real Zotero or a real cache.
- The publications E2E runs on the MSW server with its own build directory (`.next-e2e`, see `next.config.ts`) and always gets the 3-item fixture.
- CI never calls real Zotero, which is right.
- Nothing asserts that a failed fetch is not cached.

## Options

- Throw from inside the `unstable_cache` callback and catch outside it, so a failure is not stored and the page falls back to `[]` for that request only. This keeps ADR 020's "outage does not fail the page".
- Log the error in the `catch` (the key, the HTTP status or message), so a failure leaves a trace.
- Give the cached entry a bounded `revalidate` for the ALL list, or tag the empty-result case so it can be told apart. Weigh this against ADR 023's on-demand revalidation model before choosing.
- Add a unit test with a stub cache: a failed fetch followed by a successful one returns the data, not `[]`.
- Note the two cache folders and the "delete one entry to unstick it" step in the engineering notes for local dev.

## Acceptance

- A failed Zotero fetch is not cached: the next request retries and shows the publications once Zotero answers.
- The failure is logged with enough detail to tell the cause apart.
- A unit test fails on the current behaviour (empty result cached) and passes on the fix.
- ADR 020 and ADR 023 still match the behaviour, or are amended where they do not.

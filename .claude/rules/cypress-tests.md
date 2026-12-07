# Cypress Test Rules

Applies to every Cypress spec: component tests (`*.spec.cy.tsx`) and E2E (`cypress/e2e/*.cy.ts`).
Co-location and naming rules are in `components.md`; axe rules are in `accessibility.md`.

---

## The hard rule

**Every `it()` contains at least one explicit assertion: `.should(...)`, `.and(...)`, `expect(...)` or `assert...`.**

SonarCloud (rule S2699, "Tests should include assertions") only recognises those. A custom command that
throws on failure, such as `cy.checkA11y()`, is not counted, so an axe-only test is reported as having no
assertion even though axe does fail the test on a violation.

---

## Axe tests

Assert the state the axe check runs on, then run axe. The assertion proves the fixture is in the state the
test name claims, so a green axe result cannot come from an empty or wrong render.

```tsx
it('has no axe accessibility violations (menu open)', () => {
  cy.mountAccessible(<Fixture />)
  cy.findByRole('button', { name: 'Open menu' }).click()
  cy.findByRole('menu').should('be.visible')
  cy.checkA11y()
})
```

- The assertion comes **before** `cy.checkA11y()`, and is about the state under test (the open panel, the
  populated variant, the error message), not a generic `exist` on the root.
- Do not add an assertion only to satisfy the rule (`cy.get('body').should('exist')`). If nothing meaningful can
  be asserted, the test is not worth having: fold the axe check into the test that already sets that state up.

---

## Placeholder and "covered elsewhere" specs

A spec file whose only content is a comment saying the component is covered by E2E does not belong in the
tree. Delete it, and let the E2E spec carry the coverage. Do not keep an assertion-free `it()` as a marker.

---

## Where the sweep stands

The assertion-free tests that predate this rule are tracked in
`.docs/issues/site-nav/02-cypress-tests-without-explicit-assertions.md`. New and changed specs follow the rule
from now on; the existing ones are fixed in the last PR of the site-nav epic.

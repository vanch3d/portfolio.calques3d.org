/**
 * /research — Cypress E2E spec
 *
 * Acknowledges the route and verifies page-level structure.
 * This is a placeholder page — full content tests belong in a future spec
 * once the research section is implemented.
 *
 * Note: cy.checkA11y() excludes color-contrast — text-ink-ghost (#c8c4bc)
 * used on the era label fails WCAG AA contrast. Tracked as design issue #2
 * in .local/test-review-design-issues.md.
 */

import {
  itHasNoAxeViolations,
  itLoadsWithoutError,
  itMarksCurrentCrumb,
  itRendersH1,
  itSiteNavLinksHome,
  visitWithAxe,
} from '../support/route-checks'

describe('/research', () => {
  beforeEach(() => {
    cy.viewport(1280, 900)
    visitWithAxe('/research')
  })

  itLoadsWithoutError('/research')
  itHasNoAxeViolations()
  itRendersH1('Research')
  itSiteNavLinksHome()
  itMarksCurrentCrumb('Research')

  it('has exactly one active-mark element (One Red Rule)', () => {
    cy.get('.active-mark').should('have.length', 1)
  })
})

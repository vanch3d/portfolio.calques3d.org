/**
 * Route checks shared by the page E2E specs (research, publications, lab/adr, lab/design-system).
 *
 * Each helper registers one `it()` with its own assertion, so a spec reads as a list of what it
 * checks and the boilerplate lives in one place. Call them inside the spec's `describe`.
 */

/** Visits the route, then injects axe so `cy.checkA11y()` works in every test of the block. */
export function visitWithAxe(path: string): void {
  cy.visit(path)
  cy.injectAxe()
}

export function itLoadsWithoutError(pathname: string): void {
  it('loads without error', () => {
    cy.location('pathname').should('eq', pathname)
    cy.get('main').should('exist')
  })
}

export function itHasNoAxeViolations(): void {
  it('has no axe accessibility violations', () => {
    cy.get('h1').should('be.visible')
    cy.checkA11y()
  })
}

export function itRendersH1(text: string): void {
  it(`renders a visible h1 containing '${text}'`, () => {
    cy.get('h1').should('be.visible').and('contain.text', text)
  })
}

/** The site nav carries the way home now that the breadcrumb's leading "/" crumb is dropped (ADR 030). */
export function itSiteNavLinksHome(): void {
  it('the site nav links back to /', () => {
    cy.get("nav#site-nav a[href='/']").should('exist')
  })
}

export function itMarksCurrentCrumb(label: string): void {
  it(`breadcrumb marks '${label}' as current with aria-current`, () => {
    cy.get("[aria-current='page']").should('contain.text', label)
  })
}

/**
 * Reading preference — Cypress E2E spec (ADR 031)
 *
 * Once the page has hydrated, ReadingPreferenceApplier sets data-motion and data-layout on <html>
 * from the stored choice or the OS setting; the Reading popover in the site nav changes them.
 * Nothing is injected into the served HTML. The applier and the popover exist only with the
 * siteNav flag on, which is inlined at build time: run against a server started with
 * NEXT_PUBLIC_FLAG_SITE_NAV=true and Cypress started with --expose SITE_NAV=true.
 */

export {} // a module, so its flag constants do not collide with the other E2E specs' globals

const siteNavFlagOn = String(Cypress.expose('SITE_NAV')) === 'true'
const describeFlagOn = siteNavFlagOn ? describe : describe.skip

/** Visits a route with values already in storage, and optionally an OS that asks for reduced motion. */
function visitWith(route: string, stored: Record<string, string>, osPrefersReduced = false) {
  cy.visit(route, {
    onBeforeLoad(win) {
      Object.entries(stored).forEach(([key, value]) => win.localStorage.setItem(key, value))
      if (osPrefersReduced) {
        const original = win.matchMedia.bind(win)
        cy.stub(win, 'matchMedia').callsFake((query: string) =>
          query.includes('prefers-reduced-motion')
            ? ({ ...original(query), matches: true } as MediaQueryList)
            : original(query)
        )
      }
    },
  })
}

function expectAttributes(motion: string, layout: string) {
  cy.get('html').should('have.attr', 'data-motion', motion).and('have.attr', 'data-layout', layout)
}

function openReading() {
  cy.findByRole('button', { name: 'Reading and shortcuts' })
    .should(($button) => {
      expect(Object.keys($button[0]).some((key) => key.startsWith('__reactProps'))).to.eq(true)
    })
    .click()
  cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
}

describeFlagOn('reading preference (siteNav on)', () => {
  beforeEach(() => {
    cy.viewport(1280, 800)
    cy.clearAllLocalStorage()
  })

  it('applies the defaults after hydration: full motion, plain column', () => {
    visitWith('/research', {})
    expectAttributes('full', 'plain')
  })

  it('follows the OS reduced-motion setting when nothing is stored', () => {
    visitWith('/research', {}, true)
    expectAttributes('reduced', 'plain')
  })

  it('lets a stored choice override the OS setting', () => {
    visitWith('/research', { 'reading-motion': 'full' }, true)
    expectAttributes('full', 'plain')
  })

  it('applies a stored choice', () => {
    visitWith('/research', { 'reading-motion': 'reduced', 'reading-layout': 'narrative' })
    expectAttributes('reduced', 'narrative')
  })

  it('ignores junk in storage', () => {
    visitWith('/research', { 'reading-motion': 'sideways', 'reading-layout': '"><script>' })
    expectAttributes('full', 'plain')
  })

  it('keeps the stored value through a client-side navigation', () => {
    visitWith('/research', { 'reading-motion': 'reduced', 'reading-layout': 'narrative' })
    expectAttributes('reduced', 'narrative')
    cy.get('nav#site-nav a[href="/engineering"]').click()
    cy.location('pathname').should('eq', '/engineering')
    expectAttributes('reduced', 'narrative')
  })

  it('changes and stores a choice made in the Reading popover, and keeps it after a reload', () => {
    cy.visit('/research')
    openReading()
    cy.findByRole('radio', { name: 'Reduced' }).click()
    expectAttributes('reduced', 'plain')
    cy.reload()
    expectAttributes('reduced', 'plain')
    openReading()
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-checked', 'true')
  })

  it('collapses transitions when motion is reduced', () => {
    visitWith('/research', { 'reading-motion': 'reduced' })
    expectAttributes('reduced', 'plain')
    cy.get('nav#site-nav a[href="/engineering"]').should(($link) => {
      const duration = getComputedStyle($link[0]).transitionDuration
      expect(parseFloat(duration)).to.be.lessThan(0.01)
    })
  })

  it('serves the page with no reading attributes and no inline script: the plain column', () => {
    cy.request('/research').then((response) => {
      expect(response.body).to.not.match(/<html[^>]*data-(motion|layout|shortcuts)/)
      expect(response.body).to.not.contain('reading-motion')
      expect(response.body).to.contain('nav id="site-nav"')
    })
  })

  it('has no axe accessibility violations (Reading popover open)', () => {
    cy.visit('/research')
    cy.injectAxe()
    openReading()
    cy.findByRole('radiogroup', { name: 'Layout' }).should('be.visible')
    cy.checkA11y()
  })
})

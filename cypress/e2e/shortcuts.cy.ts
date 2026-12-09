/**
 * Keyboard shortcuts — Cypress E2E spec (ADR 031, WCAG 2.1.4)
 *
 * Once the page has hydrated, "?" opens the shortcut list from any page, the "Show list" button in
 * the site nav popover does the same, and the global switch turns every single-character shortcut
 * off, persistently. The provider and the controls exist only with the siteNav flag on, which is
 * inlined at build time: run against a server started with NEXT_PUBLIC_FLAG_SITE_NAV=true and
 * Cypress started with --expose SITE_NAV=true.
 */

export {} // a module, so its flag constants do not collide with the other E2E specs' globals

const siteNavFlagOn = String(Cypress.expose('SITE_NAV')) === 'true'
const describeFlagOn = siteNavFlagOn ? describe : describe.skip

/**
 * Visits a route and waits until the key listener is bound. The listener is added in an effect,
 * which can run a moment after hydration, so the page is first made to handle a click: React
 * flushes pending effects before it processes one.
 */
function visitHydrated(route: string, stored: Record<string, string> = {}) {
  cy.visit(route, {
    onBeforeLoad(win) {
      Object.entries(stored).forEach(([key, value]) => win.localStorage.setItem(key, value))
    },
  })
  cy.get('html').should('have.attr', 'data-shortcuts')
  cy.findByRole('button', { name: 'Reading and shortcuts' })
    .should(($button) => {
      expect(Object.keys($button[0]).some((key) => key.startsWith('__reactProps'))).to.eq(true)
    })
    .click()
  cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
  cy.get('body').type('{esc}')
  cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('not.exist')
}

function openPopover() {
  cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
  cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
}

describeFlagOn('keyboard shortcuts (siteNav on)', () => {
  beforeEach(() => {
    cy.viewport(1280, 800)
    cy.clearAllLocalStorage()
  })

  it('opens the shortcut list with "?" and closes it with Esc', () => {
    visitHydrated('/research')
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.get('body').type('{esc}')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
  })

  it('opens the list from "Show list" in the popover', () => {
    visitHydrated('/research')
    openPopover()
    cy.findByRole('button', { name: 'Show list' }).click()
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).within(() => {
      cy.contains('dd', 'Show or hide this list').should('be.visible')
      cy.contains('This page has no shortcuts of its own.').should('be.visible')
    })
  })

  it('closes the list on a second "?"', () => {
    visitHydrated('/research')
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
  })

  it('returns focus to the "···" trigger when the list opened from the popover closes', () => {
    visitHydrated('/research')
    openPopover()
    cy.findByRole('button', { name: 'Show list' }).click()
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.get('body').type('{esc}')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
    cy.findByRole('button', { name: 'Reading and shortcuts' }).should('have.focus')
  })

  it('does nothing on "?" once shortcuts are switched off, and keeps that after a reload', () => {
    visitHydrated('/research')
    openPopover()
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).click()
    cy.get('html').should('have.attr', 'data-shortcuts', 'off')
    cy.reload()
    cy.get('html').should('have.attr', 'data-shortcuts', 'off')
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
    openPopover()
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should(
      'have.attr',
      'aria-checked',
      'false'
    )
  })

  it('still opens the list from the button when shortcuts are off, and says they are off', () => {
    visitHydrated('/research', { 'reading-shortcuts': 'off' })
    openPopover()
    cy.findByRole('button', { name: 'Show list' }).click()
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).within(() => {
      cy.contains('Shortcuts are switched off').should('be.visible')
    })
  })

  it('does not treat "?" typed into a field as a shortcut', () => {
    visitHydrated('/lab/adr')
    cy.get('main input').first().type('?').should('have.value', '?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
  })

  it('serves no shortcuts attribute: the page is the same with no JavaScript', () => {
    cy.request('/research').then((response) => {
      expect(response.body).to.not.match(/<html[^>]*data-shortcuts/)
      expect(response.body).to.not.contain('reading-shortcuts')
    })
  })

  it('has no axe accessibility violations (list open)', () => {
    visitHydrated('/research')
    cy.injectAxe()
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.checkA11y()
  })
})

/**
 * ReadingPreferenceApplier — Cypress CT spec
 *
 * Coverage: the defaults; the stored choice; the OS reduced-motion setting and a stored choice
 * over it; junk and blocked storage; the change event; renders nothing; axe.
 */

import { ReadingPreferenceApplier } from './ReadingPreferenceApplier'

const root = (win: Cypress.AUTWindow) => win.document.documentElement

function osPrefersReducedMotion() {
  cy.window().then((win) => {
    const original = win.matchMedia.bind(win)
    cy.stub(win, 'matchMedia').callsFake((query: string) =>
      query.includes('prefers-reduced-motion')
        ? ({ ...original(query), matches: true } as MediaQueryList)
        : original(query)
    )
  })
}

function expectAttributes(motion: string, layout: string) {
  cy.document().its('documentElement').should('have.attr', 'data-motion', motion)
  cy.document().its('documentElement').should('have.attr', 'data-layout', layout)
}

describe('ReadingPreferenceApplier', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.localStorage.clear()
      root(win).removeAttribute('data-motion')
      root(win).removeAttribute('data-layout')
    })
  })

  it('applies full motion and the plain column when nothing is stored', () => {
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('full', 'plain')
  })

  it('applies the stored choice', () => {
    cy.window().then((win) => {
      win.localStorage.setItem('reading-motion', 'reduced')
      win.localStorage.setItem('reading-layout', 'narrative')
    })
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('reduced', 'narrative')
  })

  it('follows the OS reduced-motion setting when nothing is stored', () => {
    osPrefersReducedMotion()
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('reduced', 'plain')
  })

  it('lets a stored choice beat the OS setting', () => {
    osPrefersReducedMotion()
    cy.window().then((win) => win.localStorage.setItem('reading-motion', 'full'))
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('full', 'plain')
  })

  it('ignores stored values it does not know', () => {
    cy.window().then((win) => {
      win.localStorage.setItem('reading-motion', 'sideways')
      win.localStorage.setItem('reading-layout', '<script>')
    })
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('full', 'plain')
  })

  it('falls back to the defaults when storage is blocked', () => {
    cy.window().then((win) => {
      cy.stub(win.Storage.prototype, 'getItem').throws(new Error('blocked'))
    })
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('full', 'plain')
  })

  it('tells mounted controls that the reading changed', () => {
    cy.window().then((win) => {
      const heard = cy.stub().as('heard')
      win.addEventListener('reading-preference-change', heard)
    })
    cy.mountAccessible(<ReadingPreferenceApplier />)
    cy.get('@heard').should('have.been.called')
  })

  it('renders nothing into the page', () => {
    cy.mountAccessible(<ReadingPreferenceApplier />)
    // Everything in the mount root except the scaffold's own hidden heading.
    cy.get('[data-cy-root]').children().not('h2.cy-a11y-scaffold').should('have.length', 0)
    cy.get('[data-cy-root]').find('script').should('not.exist')
  })

  it('has no axe accessibility violations', () => {
    cy.mountAccessible(<ReadingPreferenceApplier />)
    expectAttributes('full', 'plain')
    cy.checkA11y()
  })
})

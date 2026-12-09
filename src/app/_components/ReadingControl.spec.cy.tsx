/**
 * ReadingControl — Cypress CT spec
 *
 * Coverage: defaults; reading back the attributes on <html>; a choice updates <html>
 * and localStorage; the note about layout; storage blocked; axe with each combination of the
 * two settings (ADR 031).
 */

import { ReadingControl } from './ReadingControl'

const root = (win: Cypress.AUTWindow) => win.document.documentElement

describe('ReadingControl', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.localStorage.clear()
      root(win).removeAttribute('data-motion')
      root(win).removeAttribute('data-layout')
    })
  })

  it('shows full motion and the plain column by default', () => {
    cy.mountAccessible(<ReadingControl />)
    cy.findByRole('radio', { name: 'Full' }).should('have.attr', 'aria-checked', 'true')
    cy.findByRole('radio', { name: 'Plain column' }).should('have.attr', 'aria-checked', 'true')
  })

  it('reads back the attributes already on <html>', () => {
    cy.window().then((win) => {
      root(win).setAttribute('data-motion', 'reduced')
      root(win).setAttribute('data-layout', 'narrative')
    })
    cy.mountAccessible(<ReadingControl />)
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-checked', 'true')
    cy.findByRole('radio', { name: 'Narrative' }).should('have.attr', 'aria-checked', 'true')
  })

  it('applies a choice to <html> and stores it', () => {
    cy.mountAccessible(<ReadingControl />)
    cy.findByRole('radio', { name: 'Reduced' }).click()
    cy.document().its('documentElement').should('have.attr', 'data-motion', 'reduced')
    cy.window().then((win) => {
      expect(win.localStorage.getItem('reading-motion')).to.equal('reduced')
    })
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-checked', 'true')
  })

  it('still changes the page for this visit when storage is blocked', () => {
    cy.window().then((win) => {
      cy.stub(win.Storage.prototype, 'setItem').throws(new Error('blocked'))
    })
    cy.mountAccessible(<ReadingControl />)
    cy.findByRole('radio', { name: 'Narrative' }).click()
    cy.document().its('documentElement').should('have.attr', 'data-layout', 'narrative')
    cy.findByRole('radio', { name: 'Narrative' }).should('have.attr', 'aria-checked', 'true')
  })

  it('says that no page uses the layout setting yet', () => {
    cy.mountAccessible(<ReadingControl />)
    cy.contains('No page uses the layout setting yet').should('be.visible')
  })

  const COMBINATIONS = [
    ['Full', 'Plain column'],
    ['Full', 'Narrative'],
    ['Reduced', 'Plain column'],
    ['Reduced', 'Narrative'],
  ]

  COMBINATIONS.forEach(([motion, layout]) => {
    it(`has no axe accessibility violations (${motion}, ${layout})`, () => {
      cy.mountAccessible(<ReadingControl />)
      cy.findByRole('radio', { name: motion }).click()
      cy.findByRole('radio', { name: layout }).click()
      cy.findByRole('radio', { name: motion }).should('have.attr', 'aria-checked', 'true')
      cy.findByRole('radio', { name: layout }).should('have.attr', 'aria-checked', 'true')
      cy.checkA11y()
    })
  })
})

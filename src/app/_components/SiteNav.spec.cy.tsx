/**
 * SiteNav — Cypress CT spec for the layout placement wrapper.
 *
 * The bar itself is covered in SiteNavBar.spec.cy.tsx; here only the pathname-to-placement
 * wiring and the nav#site-nav reveal contract. CT mounts at `/`, so the fixed bar renders.
 */

import { SiteNav } from './SiteNav'

describe('SiteNav', () => {
  it('renders the site bar as nav#site-nav', () => {
    cy.mountAccessible(<SiteNav id="site-nav" />)
    cy.get('nav#site-nav').should('have.attr', 'aria-label', 'Site navigation')
    cy.get("nav#site-nav a[href='/research']").should('exist')
  })

  it('keeps the nav-hidden contract until revealed', () => {
    cy.mountAccessible(<SiteNav id="site-nav" />)
    cy.get('nav#site-nav').should('have.class', 'nav-hidden').and('not.have.class', 'nav-visible')
  })

  it('shows the bar when revealed is true', () => {
    cy.mountAccessible(<SiteNav id="site-nav" revealed />)
    cy.get('nav#site-nav').should('have.class', 'nav-visible').and('not.have.class', 'nav-hidden')
  })

  it('has no axe accessibility violations', () => {
    cy.mountAccessible(<SiteNav id="site-nav" revealed />)
    cy.get('nav#site-nav').should('have.attr', 'aria-label', 'Site navigation')
    cy.checkA11y()
  })
})

/**
 * SiteNav — Cypress CT spec for the flag selector.
 *
 * CT bundles the app with `NEXT_PUBLIC_FLAG_SITE_NAV` unset, so the flag is off here and
 * the legacy bar renders. The flag-on bar is covered in SiteNavBar.spec.cy.tsx.
 */

import { SiteNav } from './SiteNav'

describe('SiteNav', () => {
  it('renders the legacy bar while the siteNav flag is off', () => {
    cy.mountAccessible(<SiteNav id="site-nav" />)
    cy.get('nav#site-nav').should('have.class', 'nav-hidden')
    cy.get("a[href='/contact']").should('exist')
  })

  it('keeps nav#site-nav with the nav-hidden contract', () => {
    cy.mountAccessible(<SiteNav id="site-nav" />)
    cy.get('nav#site-nav')
      .should('have.attr', 'aria-label', 'Site navigation')
      .and('not.have.class', 'nav-visible')
  })

  it('renders nothing from the layout mount while the flag is off', () => {
    cy.mountAccessible(<SiteNav id="site-nav" mount="layout" />)
    cy.get('nav#site-nav').should('not.exist')
    cy.get('nav[aria-label="Site navigation"]').should('not.exist')
  })

  it('has no axe accessibility violations', () => {
    cy.mountAccessible(<SiteNav id="site-nav" />)
    cy.get('nav#site-nav').should('have.attr', 'aria-label', 'Site navigation')
    cy.checkA11y()
  })
})

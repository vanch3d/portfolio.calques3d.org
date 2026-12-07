/**
 * LegacySiteNav — Cypress CT spec (the bar shown while the `siteNav` flag is off).
 *
 * Coverage:
 *   - nav element with accessible label; hidden by default (nav-hidden)
 *   - nav-visible class shows it
 *   - the five links, the Case studies link hidden below md, the contact link
 *   - a11y: default and visible states
 */

import { LegacySiteNav } from './LegacySiteNav'

describe('LegacySiteNav', () => {
  it('renders a nav element with aria-label', () => {
    cy.mountAccessible(<LegacySiteNav id="site-nav" />)
    cy.get('nav').should('have.attr', 'aria-label', 'Site navigation')
  })

  it('has nav-hidden class by default (hidden above viewport)', () => {
    cy.mountAccessible(<LegacySiteNav id="site-nav" />)
    cy.get('nav').should('have.class', 'nav-hidden').and('not.have.class', 'nav-visible')
  })

  it('shows when the nav-visible class is added by JS', () => {
    cy.mountAccessible(<LegacySiteNav id="site-nav" />)
    cy.get('nav').then(($nav) => {
      $nav[0].classList.add('nav-visible')
    })
    cy.get('nav').should('have.class', 'nav-visible')
  })

  it('renders the Research, Engineering, Publications and Lab links', () => {
    cy.mountAccessible(<LegacySiteNav />)
    cy.get("a[href='/research']").should('contain.text', 'Research')
    cy.get("a[href='/engineering']").should('contain.text', 'Engineering')
    cy.get("a[href='/publications']").should('contain.text', 'Publications')
    cy.get("a[href='/lab']").should('contain.text', 'Lab')
  })

  it('shows the Case studies link on desktop widths', () => {
    cy.viewport(1024, 800)
    cy.mountAccessible(<LegacySiteNav />)
    cy.get("a[href='/case-studies']").closest('li').should('not.have.css', 'display', 'none')
  })

  it('hides the Case studies link below the md breakpoint (the defect SiteNavBar closes)', () => {
    cy.viewport(600, 800)
    cy.mountAccessible(<LegacySiteNav />)
    cy.get("a[href='/case-studies']").closest('li').should('have.css', 'display', 'none')
  })

  it('renders the contact link with aria-label and the active border', () => {
    cy.mountAccessible(<LegacySiteNav />)
    cy.get("a[href='/contact']")
      .should('have.attr', 'aria-label', 'Contact')
      .and('have.class', 'border-active')
  })

  it('has no axe accessibility violations (default state)', () => {
    cy.mountAccessible(<LegacySiteNav id="site-nav" />)
    cy.get('nav#site-nav').should('have.class', 'nav-hidden')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (visible state)', () => {
    cy.mountAccessible(<LegacySiteNav id="site-nav" />)
    cy.get('nav').then(($nav) => {
      $nav[0].classList.add('nav-visible')
    })
    cy.get('nav').should('have.class', 'nav-visible')
    cy.checkA11y()
  })
})

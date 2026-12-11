import { useNavRevealed } from '@/lib/nav-reveal'
import { HomepageScrollHandler } from './HomepageScrollHandler'

function RevealedProbe() {
  return <p data-testid="revealed">{String(useNavRevealed())}</p>
}

function ScrollTestHarness() {
  return (
    <>
      <HomepageScrollHandler />
      <RevealedProbe />
      <div id="hero" style={{ height: '200px' }} />
      <nav id="site-nav" aria-label="Site navigation" />
      <h1 id="canvas-name">Dr Nicolas Van Labeke</h1>
      <div style={{ height: '2000px' }} />
    </>
  )
}

describe('HomepageScrollHandler', () => {
  it('renders null — no element output from the component itself', () => {
    cy.mountAccessible(<HomepageScrollHandler />)
    cy.get('[data-testid]').should('not.exist')
  })

  it('does not reveal the nav before scroll', () => {
    cy.mountAccessible(<ScrollTestHarness />)
    cy.findByTestId('revealed').should('have.text', 'false')
  })

  it('canvas-name has opacity 1 before scroll', () => {
    cy.mountAccessible(<ScrollTestHarness />)
    cy.get('#canvas-name').should('have.css', 'opacity', '1')
  })

  it('reveals the nav past 30% of the hero and hides it again on the way back', () => {
    cy.mountAccessible(<ScrollTestHarness />)
    cy.scrollTo(0, 100)
    cy.findByTestId('revealed').should('have.text', 'true')
    cy.scrollTo(0, 0)
    cy.findByTestId('revealed').should('have.text', 'false')
  })

  it('stops revealing the nav once the page is left', () => {
    cy.mountAccessible(<ScrollTestHarness />)
    cy.scrollTo(0, 100)
    cy.findByTestId('revealed').should('have.text', 'true')
    cy.mountAccessible(<RevealedProbe />)
    cy.findByTestId('revealed').should('have.text', 'false')
  })

  it('has no axe accessibility violations', () => {
    cy.mountAccessible(<ScrollTestHarness />)
    cy.get('#site-nav').should('have.attr', 'aria-label', 'Site navigation')
    cy.checkA11y()
  })
})

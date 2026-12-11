import { NavItem } from './NavItem'

describe('NavItem', () => {
  describe('section variant', () => {
    it('renders a link with the href and text', () => {
      cy.mountAccessible(<NavItem href="/research">Research</NavItem>)
      cy.get('a').should('have.attr', 'href', '/research').and('contain.text', 'Research')
    })

    it('is at least 44px tall', () => {
      cy.mountAccessible(<NavItem href="/research">Research</NavItem>)
      cy.get('a').invoke('outerHeight').should('be.gte', 44)
    })

    it('carries the nav-link contract and no aria-current by default', () => {
      cy.mountAccessible(<NavItem href="/research">Research</NavItem>)
      cy.get('a').should('have.class', 'nav-link').and('not.have.attr', 'aria-current')
    })

    it('marks the current section', () => {
      cy.mountAccessible(
        <NavItem href="/research" current>
          Research
        </NavItem>
      )
      cy.get('a')
        .should('have.attr', 'aria-current', 'page')
        .and('have.css', 'text-decoration-thickness', '1.5px')
    })
  })

  describe('home variant', () => {
    it('renders the name as a link in the display face', () => {
      cy.mountAccessible(
        <NavItem href="/" variant="home">
          Dr Nicolas Van Labeke
        </NavItem>
      )
      cy.get('a')
        .should('have.attr', 'href', '/')
        .and('have.css', 'font-style', 'italic')
        .and('not.have.class', 'nav-link')
    })

    it('is at least 44px tall', () => {
      cy.mountAccessible(
        <NavItem href="/" variant="home">
          Dr Nicolas Van Labeke
        </NavItem>
      )
      cy.get('a').invoke('outerHeight').should('be.gte', 44)
    })
  })

  it('has no axe accessibility violations', () => {
    cy.mountAccessible(
      <nav aria-label="Site">
        <NavItem href="/" variant="home">
          Dr Nicolas Van Labeke
        </NavItem>
        <NavItem href="/research">Research</NavItem>
        <NavItem href="/engineering" current>
          Engineering
        </NavItem>
      </nav>
    )
    cy.findByRole('navigation', { name: 'Site' }).find('a').should('have.length', 3)
    cy.findByRole('link', { name: 'Engineering' }).should('have.attr', 'aria-current', 'page')
    cy.checkA11y()
  })
})

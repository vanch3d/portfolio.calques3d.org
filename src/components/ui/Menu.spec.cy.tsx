import { MenuContent, MenuItem, MenuLinkItem, MenuRoot, MenuTrigger } from './Menu'

function Fixture() {
  return (
    <MenuRoot>
      <MenuTrigger data-testid="trigger">Menu</MenuTrigger>
      <MenuContent data-testid="panel">
        <MenuLinkItem href="/research" data-testid="row-research">
          Research
        </MenuLinkItem>
        <MenuLinkItem href="/engineering" current data-testid="row-current">
          Engineering
        </MenuLinkItem>
        <MenuItem data-testid="row-action">Action</MenuItem>
      </MenuContent>
    </MenuRoot>
  )
}

describe('Menu', () => {
  it('renders only the trigger while closed', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').should('be.visible').and('have.attr', 'aria-expanded', 'false')
    cy.findByTestId('panel').should('not.exist')
  })

  it('opens a role=menu panel with the rows', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('panel').should('be.visible').and('have.attr', 'role', 'menu')
    cy.findByRole('menuitem', { name: 'Action' }).should('exist')
  })

  it('renders link rows as anchors with the href', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('row-research').should('match', 'a').and('have.attr', 'href', '/research')
  })

  it('marks the current row with aria-current and no red', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('row-current')
      .should('have.attr', 'aria-current', 'page')
      .and('have.css', 'color', 'rgb(42, 42, 42)')
    cy.findByTestId('row-research').should('not.have.attr', 'aria-current')
  })

  it('gives every row a 44px tap target', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('row-research').invoke('outerHeight').should('be.gte', 44)
    cy.findByTestId('row-action').invoke('outerHeight').should('be.gte', 44)
  })

  it('moves through rows with the arrow keys', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.get('body').type('{downarrow}')
    cy.findByTestId('row-research').should('have.attr', 'data-highlighted')
  })

  it('closes on Escape and returns focus to the trigger', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.get('body').type('{esc}')
    cy.findByTestId('panel').should('not.exist')
    cy.findByTestId('trigger').should('have.focus')
  })

  it('has no axe accessibility violations (closed)', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('button', { name: 'Menu' }).should('have.attr', 'aria-expanded', 'false')
    cy.findByRole('menu').should('not.exist')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (open)', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('panel').should('be.visible')
    // The portalled popup sits outside <main>, so axe `region` flags it; every other rule runs.
    // Ticket: .docs/issues/site-nav/01-axe-region-exclusion-for-portalled-popups.md
    cy.checkA11y(undefined, { rules: { region: { enabled: false } } })
  })
})

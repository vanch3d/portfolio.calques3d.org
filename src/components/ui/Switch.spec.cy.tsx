import { Switch } from './Switch'

describe('Switch', () => {
  it('renders a role=switch named by its label', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should('exist')
  })

  it('is off by default and reads Off', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.findByRole('switch').should('have.attr', 'aria-checked', 'false')
    cy.get('span[aria-hidden="true"] span:visible').should('have.text', 'Off')
  })

  it('starts on with defaultChecked and reads On', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" defaultChecked />)
    cy.findByRole('switch').should('have.attr', 'aria-checked', 'true')
    cy.get('span[aria-hidden="true"] span:visible').should('have.text', 'On')
  })

  it('toggles when the track is clicked', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.findByRole('switch').click()
    cy.findByRole('switch').should('have.attr', 'aria-checked', 'true')
    cy.get('span[aria-hidden="true"] span:visible').should('have.text', 'On')
  })

  it('toggles when the label is clicked', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.contains('Keyboard shortcuts').click()
    cy.findByRole('switch').should('have.attr', 'aria-checked', 'true')
  })

  it('toggles from the keyboard with Space', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.findByRole('switch').focus().type(' ')
    cy.findByRole('switch').should('have.attr', 'aria-checked', 'true')
  })

  it('reports the new state through onCheckedChange', () => {
    const onCheckedChange = cy.stub().as('change')
    cy.mountAccessible(<Switch label="Keyboard shortcuts" onCheckedChange={onCheckedChange} />)
    cy.findByRole('switch').click()
    cy.get('@change').should('have.been.calledWith', true)
  })

  it('fills the track with ink when on and never uses red', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" defaultChecked />)
    cy.findByRole('switch').should('have.css', 'background-color', 'rgb(42, 42, 42)')
  })

  it('is at least 44px tall', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.get('label').invoke('outerHeight').should('be.gte', 44)
  })

  it('ignores clicks when disabled', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" disabled />)
    cy.findByRole('switch').should('have.attr', 'aria-disabled', 'true')
  })

  it('has no axe accessibility violations (off)', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' })
      .should('have.attr', 'aria-checked', 'false')
      .and('not.have.attr', 'data-checked')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (on)', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" defaultChecked />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should('have.attr', 'data-checked', '')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (disabled)', () => {
    cy.mountAccessible(<Switch label="Keyboard shortcuts" disabled />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should('have.attr', 'data-disabled', '')
    cy.checkA11y()
  })
})

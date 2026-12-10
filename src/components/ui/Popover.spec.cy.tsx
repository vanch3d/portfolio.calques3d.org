import { PopoverClose, PopoverContent, PopoverRoot, PopoverTitle, PopoverTrigger } from './Popover'

function Fixture() {
  return (
    <PopoverRoot>
      <PopoverTrigger data-testid="trigger">Open panel</PopoverTrigger>
      <PopoverContent data-testid="panel">
        <div className="p-md">
          <PopoverTitle>Panel title</PopoverTitle>
          <p>Body text</p>
          <PopoverClose data-testid="close">Close panel</PopoverClose>
        </div>
      </PopoverContent>
    </PopoverRoot>
  )
}

describe('Popover', () => {
  it('renders only the trigger while closed', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').should('be.visible').and('have.attr', 'aria-expanded', 'false')
    cy.findByTestId('panel').should('not.exist')
  })

  it('opens on click and shows the panel with its content', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('panel').should('be.visible').and('contain.text', 'Body text')
    cy.findByTestId('trigger').should('have.attr', 'aria-expanded', 'true')
  })

  it('fills the trigger with ink while open', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('trigger')
      .should('have.attr', 'data-popup-open')
      .then(() => {
        cy.findByTestId('trigger').should('have.css', 'background-color', 'rgb(42, 42, 42)')
      })
  })

  it('draws a heavy ink top rule and a medium side rule', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    // Chrome rounds sub-pixel border widths to whole device pixels at 1x DPR, so the
    // computed width of 1.5px reads back as 1px here. Assert the utility contract instead.
    cy.findByTestId('panel')
      .should('have.class', 'border-t-heavy')
      .and('have.class', 'border-l-medium')
      .and('have.css', 'border-left-width', '1px')
  })

  it('is at least 44px tall on the trigger', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').invoke('outerHeight').should('be.gte', 44)
  })

  it('closes on Escape', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('panel').should('be.visible')
    cy.findByTestId('panel').type('{esc}')
    cy.findByTestId('panel').should('not.exist')
    cy.findByTestId('trigger').should('have.attr', 'aria-expanded', 'false')
  })

  it('closes from the close button', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('close').click()
    cy.findByTestId('panel').should('not.exist')
  })

  it('has no axe accessibility violations (closed)', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('button', { name: 'Open panel' }).should('have.attr', 'aria-expanded', 'false')
    cy.findByText('Body text').should('not.exist')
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

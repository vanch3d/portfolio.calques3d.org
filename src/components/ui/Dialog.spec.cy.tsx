import { useState } from 'react'
import { DialogContent, DialogRoot, DialogTrigger } from './Dialog'
import { MenuContent, MenuItem, MenuRoot, MenuTrigger } from './Menu'

function Fixture() {
  return (
    <DialogRoot>
      <DialogTrigger data-testid="trigger">Open dialog</DialogTrigger>
      <DialogContent title="Dialog title" data-testid="dialog">
        <p>Dialog body</p>
        <button type="button" data-testid="inner">
          Inner
        </button>
      </DialogContent>
    </DialogRoot>
  )
}

function MenuOpenedFixture() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <MenuRoot>
        <MenuTrigger data-testid="menu-trigger">Menu</MenuTrigger>
        <MenuContent>
          <MenuItem data-testid="menu-row" onClick={() => setOpen(true)}>
            Open dialog
          </MenuItem>
        </MenuContent>
      </MenuRoot>
      <DialogRoot open={open} onOpenChange={setOpen}>
        <DialogContent title="Dialog title" data-testid="dialog">
          <p>Dialog body</p>
        </DialogContent>
      </DialogRoot>
    </>
  )
}

describe('Dialog', () => {
  it('opened from a menu item (row unmounts), Escape leaves focus on a live element', () => {
    cy.mountAccessible(<MenuOpenedFixture />)
    cy.findByTestId('menu-trigger').click()
    cy.findByTestId('menu-row').click()
    cy.findByTestId('dialog').should('be.visible')
    cy.get('body').type('{esc}')
    cy.findByTestId('dialog').should('not.exist')
    cy.focused().should('have.attr', 'data-testid', 'menu-trigger')
  })

  it('renders only the trigger while closed', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').should('be.visible')
    cy.findByTestId('dialog').should('not.exist')
  })

  it('opens a modal dialog named by its title', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByRole('dialog', { name: 'Dialog title' }).should('be.visible')
    cy.findByTestId('dialog').should('contain.text', 'Dialog body')
  })

  it('shows a Close button from the Dialog namespace', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByRole('button', { name: 'Close' })
      .should('be.visible')
      .and('have.css', 'min-height', '44px')
  })

  it('closes from the Close button', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByRole('button', { name: 'Close' }).click()
    cy.findByTestId('dialog').should('not.exist')
  })

  it('closes on Escape and returns focus to the trigger', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.get('body').type('{esc}')
    cy.findByTestId('dialog').should('not.exist')
    cy.findByTestId('trigger').should('have.focus')
  })

  it('is a centred box from 768px up, capped at the dialog width', () => {
    cy.viewport(1024, 800)
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('dialog').then(($dialog) => {
      const rect = $dialog[0].getBoundingClientRect()
      expect(rect.width, 'width').to.be.at.most(480)
      expect(rect.height, 'height').to.be.lessThan(800)
      expect(rect.left, 'left').to.be.greaterThan(0)
    })
  })

  it('is a full-height sheet below 768px', () => {
    cy.viewport(375, 667)
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('dialog').then(($dialog) => {
      const rect = $dialog[0].getBoundingClientRect()
      expect(rect.width, 'width').to.equal(375)
      expect(rect.height, 'height').to.equal(667)
      expect(rect.top, 'top').to.equal(0)
    })
  })

  it('has no axe accessibility violations (closed)', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('button', { name: 'Open dialog' }).should('be.visible')
    cy.findByRole('dialog').should('not.exist')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (open, dialog)', () => {
    cy.viewport(1024, 800)
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('dialog').should('be.visible')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (open, sheet)', () => {
    cy.viewport(375, 667)
    cy.mountAccessible(<Fixture />)
    cy.findByTestId('trigger').click()
    cy.findByTestId('dialog').should('be.visible')
    cy.checkA11y()
  })
})

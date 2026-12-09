/**
 * ShortcutsControl — Cypress CT spec.
 *
 * Coverage: the switch reflects and writes the shortcuts setting; "Show list" opens the list and
 * calls `onShowList` first; the list says when shortcuts are off; the hint follows the switch; axe.
 */

import { ShortcutProvider } from './ShortcutProvider'
import { ShortcutsControl } from './ShortcutsControl'

function Fixture({ onShowList }: { onShowList?: () => void }) {
  return (
    <ShortcutProvider>
      <div className="p-md">
        <ShortcutsControl onShowList={onShowList} />
      </div>
    </ShortcutProvider>
  )
}

describe('ShortcutsControl', () => {
  beforeEach(() => {
    cy.window().then((win) => {
      win.localStorage.clear()
      win.document.documentElement.removeAttribute('data-shortcuts')
    })
  })

  it('shows the switch on by default, with the hint for "?"', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should(
      'have.attr',
      'aria-checked',
      'true'
    )
    cy.contains('Press ? on any page to open the list.').should('be.visible')
  })

  it('turns shortcuts off and on, and stores the choice', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).click()
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should(
      'have.attr',
      'aria-checked',
      'false'
    )
    cy.document().its('documentElement').should('have.attr', 'data-shortcuts', 'off')
    cy.contains('Shortcuts are off.').should('be.visible')
    cy.window().then((win) => {
      expect(win.localStorage.getItem('reading-shortcuts')).to.equal('off')
    })
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).click()
    cy.document().its('documentElement').should('have.attr', 'data-shortcuts', 'on')
  })

  it('opens the list from "Show list" after calling onShowList', () => {
    const onShowList = cy.stub().as('onShowList')
    cy.mountAccessible(<Fixture onShowList={onShowList} />)
    cy.findByRole('button', { name: 'Show list' }).click()
    cy.get('@onShowList').should('have.been.calledOnce')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
  })

  it('lists the shortcuts even when they are off, and says they are off', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).click()
    cy.findByRole('button', { name: 'Show list' }).click()
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).within(() => {
      cy.contains('Shortcuts are switched off').should('be.visible')
      cy.contains('dd', 'Show this list').should('be.visible')
    })
  })

  it('has no axe violations (switch on, then the list open)', () => {
    cy.mountAccessible(<Fixture />)
    cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.checkA11y()
    cy.findByRole('button', { name: 'Show list' }).click()
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.checkA11y()
  })
})

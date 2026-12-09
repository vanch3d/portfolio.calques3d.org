/**
 * ShortcutProvider — Cypress CT spec.
 *
 * Coverage: "?" opens the list; a surface's own key runs and is listed; nothing fires with the
 * global switch off, with a modifier held, while the list is open, or while typing in a field;
 * Esc closes the list and focus returns to where it was; axe.
 */

import { useState } from 'react'
import { useShortcut } from '@/lib/hooks/useShortcut'
import { useReadingPreference } from '@/lib/hooks/useReadingPreference'
import { ShortcutProvider } from './ShortcutProvider'

function SwitchOff() {
  const { setShortcuts } = useReadingPreference()
  return (
    <button type="button" onClick={() => setShortcuts('off')}>
      Switch shortcuts off
    </button>
  )
}

function Surface() {
  const [count, setCount] = useState(0)
  useShortcut({ id: 'bump', key: 'b', label: 'Bump the counter', run: () => setCount(count + 1) })
  return (
    <div>
      <p data-testid="count">{count}</p>
      <button type="button">Focus target</button>
      <input aria-label="Notes" />
      <SwitchOff />
    </div>
  )
}

function Page() {
  return (
    <ShortcutProvider>
      <Surface />
    </ShortcutProvider>
  )
}

function PageWithoutSurface() {
  return (
    <ShortcutProvider>
      <button type="button">Focus target</button>
    </ShortcutProvider>
  )
}

describe('ShortcutProvider', () => {
  beforeEach(() => {
    // The reading attributes live on <html>, which outlives a mount.
    cy.window().then((win) => {
      win.document.documentElement.removeAttribute('data-shortcuts')
      win.localStorage.clear()
    })
  })

  it('opens the list on "?" and names the global shortcut', () => {
    cy.mountAccessible(<PageWithoutSurface />)
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).within(() => {
      cy.findByRole('heading', { name: 'On every page' }).should('be.visible')
      cy.contains('dt', '?').should('be.visible')
      cy.contains('dd', 'Show or hide this list').should('be.visible')
    })
  })

  it('says a page has no shortcuts of its own when none are registered', () => {
    cy.mountAccessible(<PageWithoutSurface />)
    cy.get('body').type('?')
    cy.findByRole('dialog').within(() => {
      cy.findByRole('heading', { name: 'On this page' }).should('be.visible')
      cy.contains('This page has no shortcuts of its own.').should('be.visible')
    })
  })

  it('runs a key a surface registered, and lists it', () => {
    cy.mountAccessible(<Page />)
    cy.get('body').type('b')
    cy.findByTestId('count').should('have.text', '1')
    cy.get('body').type('?')
    cy.findByRole('dialog').within(() => {
      cy.contains('dd', 'Bump the counter').should('be.visible')
    })
  })

  it('does nothing while the list is open', () => {
    cy.mountAccessible(<Page />)
    cy.get('body').type('?')
    cy.findByRole('dialog').should('be.visible')
    cy.get('body').type('b')
    cy.findByTestId('count').should('have.text', '0')
  })

  it('closes the list on a second "?" and returns focus to where it was', () => {
    cy.mountAccessible(<PageWithoutSurface />)
    cy.findByRole('button', { name: 'Focus target' }).focus()
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.get('body').type('?')
    cy.findByRole('dialog').should('not.exist')
    cy.findByRole('button', { name: 'Focus target' }).should('have.focus')
  })

  it('does nothing while another modal dialog is open', () => {
    cy.mountAccessible(
      <ShortcutProvider>
        <div role="dialog" aria-modal="true" aria-label="Other modal">
          <button type="button">Inside the modal</button>
        </div>
      </ShortcutProvider>
    )
    cy.findByRole('button', { name: 'Inside the modal' }).focus()
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
  })

  it('ignores a key typed into a field', () => {
    cy.mountAccessible(<Page />)
    cy.findByRole('textbox', { name: 'Notes' }).type('b?')
    cy.findByTestId('count').should('have.text', '0')
    cy.findByRole('dialog').should('not.exist')
  })

  it('ignores a key with Ctrl held', () => {
    cy.mountAccessible(<Page />)
    cy.get('body').type('{ctrl}b')
    cy.findByTestId('count').should('have.text', '0')
  })

  it('does nothing when shortcuts are switched off', () => {
    cy.mountAccessible(<Page />)
    cy.findByRole('button', { name: 'Switch shortcuts off' }).click()
    cy.get('html').should('have.attr', 'data-shortcuts', 'off')
    cy.get('body').type('b?')
    cy.findByTestId('count').should('have.text', '0')
    cy.findByRole('dialog').should('not.exist')
  })

  it('closes on Esc and returns focus to the element that had it', () => {
    cy.mountAccessible(<PageWithoutSurface />)
    cy.findByRole('button', { name: 'Focus target' }).focus()
    cy.get('body').type('?')
    cy.findByRole('dialog').should('be.visible')
    cy.get('body').type('{esc}')
    cy.findByRole('dialog').should('not.exist')
    cy.findByRole('button', { name: 'Focus target' }).should('have.focus')
  })

  it('has no axe violations (list open, with a surface shortcut)', () => {
    cy.mountAccessible(<Page />)
    cy.get('body').type('?')
    cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
    cy.checkA11y()
  })
})

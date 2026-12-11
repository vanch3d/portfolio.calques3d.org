import type { ComponentProps } from 'react'
import { SegmentedControl } from './SegmentedControl'

const MOTION_OPTIONS: ComponentProps<typeof SegmentedControl>['options'] = [
  { value: 'full', label: 'Full' },
  { value: 'reduced', label: 'Reduced' },
]

const LAYOUT_OPTIONS: ComponentProps<typeof SegmentedControl>['options'] = [
  { value: 'narrative', label: 'Narrative' },
  { value: 'plain', label: 'Plain column' },
]

const SIZE_OPTIONS: ComponentProps<typeof SegmentedControl>['options'] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]

const MANY_OPTIONS: ComponentProps<typeof SegmentedControl>['options'] = [
  { value: 'a', label: 'Narrative' },
  { value: 'b', label: 'Plain column' },
  { value: 'c', label: 'Compact' },
  { value: 'd', label: 'Print' },
]

describe('SegmentedControl with three or more options', () => {
  it('renders every option with exactly one checked', () => {
    cy.mountAccessible(
      <SegmentedControl label="Text size" options={SIZE_OPTIONS} defaultValue="medium" />
    )
    cy.findAllByRole('radio').should('have.length', 3)
    cy.get('[role="radio"][aria-checked="true"]').should('have.length', 1)
    cy.findByRole('radio', { name: 'Medium' }).should('have.attr', 'aria-checked', 'true')
  })

  it('moves through the options with the arrow keys and wraps at the ends', () => {
    cy.mountAccessible(
      <SegmentedControl label="Text size" options={SIZE_OPTIONS} defaultValue="small" />
    )
    cy.findByRole('radio', { name: 'Small' }).focus().type('{rightarrow}')
    cy.findByRole('radio', { name: 'Medium' }).should('have.attr', 'aria-checked', 'true')
    cy.focused().type('{rightarrow}')
    cy.findByRole('radio', { name: 'Large' }).should('have.attr', 'aria-checked', 'true')
    cy.focused().type('{rightarrow}')
    cy.findByRole('radio', { name: 'Small' }).should('have.attr', 'aria-checked', 'true')
    cy.focused().type('{leftarrow}')
    cy.findByRole('radio', { name: 'Large' }).should('have.attr', 'aria-checked', 'true')
  })

  it('is a single tab stop however many options there are', () => {
    cy.mountAccessible(
      <SegmentedControl label="Text size" options={SIZE_OPTIONS} defaultValue="medium" />
    )
    cy.findAllByRole('radio').filter('[tabindex="0"]').should('have.length', 1)
  })

  it('keeps four options inside a 320px viewport with 44px targets', () => {
    cy.viewport(320, 640)
    cy.mountAccessible(<SegmentedControl label="Layout" options={MANY_OPTIONS} defaultValue="a" />)
    cy.findAllByRole('radio').should('have.length', 4)
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth)
    })
    cy.findAllByRole('radio').each(($radio) => {
      expect($radio.outerHeight()).to.be.gte(44)
    })
  })

  it('has no axe accessibility violations (three options, last chosen)', () => {
    cy.mountAccessible(
      <SegmentedControl label="Text size" options={SIZE_OPTIONS} defaultValue="large" />
    )
    cy.findAllByRole('radio').should('have.length', 3)
    cy.findByRole('radio', { name: 'Large' }).should('have.attr', 'aria-checked', 'true')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (four options)', () => {
    cy.mountAccessible(<SegmentedControl label="Layout" options={MANY_OPTIONS} defaultValue="c" />)
    cy.findAllByRole('radio').should('have.length', 4)
    cy.findByRole('radio', { name: 'Compact' }).should('have.attr', 'aria-checked', 'true')
    cy.checkA11y()
  })
})

describe('SegmentedControl', () => {
  it('renders a radio group named by its visible label', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" />
    )
    cy.findByRole('radiogroup', { name: 'Motion' }).should('exist')
    cy.findAllByRole('radio').should('have.length', 2)
  })

  it('marks the default option as checked', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="reduced" />
    )
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-checked', 'true')
    cy.findByRole('radio', { name: 'Full' }).should('have.attr', 'aria-checked', 'false')
  })

  it('selects an option on click and reports the value', () => {
    const onValueChange = cy.stub().as('change')
    cy.mountAccessible(
      <SegmentedControl
        label="Motion"
        options={MOTION_OPTIONS}
        defaultValue="full"
        onValueChange={onValueChange}
      />
    )
    cy.findByRole('radio', { name: 'Reduced' }).click()
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-checked', 'true')
    cy.get('@change').should('have.been.calledWith', 'reduced')
  })

  it('moves the selection with the arrow keys', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" />
    )
    cy.findByRole('radio', { name: 'Full' }).focus().type('{rightarrow}')
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-checked', 'true')
  })

  it('fills the chosen segment with ink', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" />
    )
    cy.findByRole('radio', { name: 'Full' }).should(
      'have.css',
      'background-color',
      'rgb(42, 42, 42)'
    )
    cy.findByRole('radio', { name: 'Reduced' }).should(
      'have.css',
      'background-color',
      'rgba(0, 0, 0, 0)'
    )
  })

  it('gives every segment a 44px tap target', () => {
    cy.mountAccessible(
      <SegmentedControl label="Layout" options={LAYOUT_OPTIONS} defaultValue="narrative" />
    )
    cy.findAllByRole('radio').each(($radio) => {
      expect($radio.outerHeight()).to.be.gte(44)
    })
  })

  it('lifts the keyboard-focused segment above its neighbours so the ring is not overlapped', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" />
    )
    cy.findByRole('radio', { name: 'Full' }).focus().type('{rightarrow}')
    cy.findByRole('radio', { name: 'Reduced' }).should('have.css', 'position', 'relative')
    cy.findByRole('radio', { name: 'Full' }).should('have.css', 'position', 'static')
  })

  it('ignores a disabled option', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" disabled />
    )
    cy.findByRole('radio', { name: 'Reduced' }).should('have.attr', 'aria-disabled', 'true')
  })

  it('has no axe accessibility violations (default)', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" />
    )
    cy.findByRole('radiogroup', { name: 'Motion' }).should('be.visible')
    cy.findByRole('radio', { name: 'Full' }).should('have.attr', 'aria-checked', 'true')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (long labels, second option chosen)', () => {
    cy.mountAccessible(
      <SegmentedControl label="Layout" options={LAYOUT_OPTIONS} defaultValue="plain" />
    )
    cy.findByRole('radio', { name: 'Plain column' }).should('have.attr', 'aria-checked', 'true')
    cy.findByRole('radio', { name: 'Narrative' }).should('have.attr', 'aria-checked', 'false')
    cy.checkA11y()
  })

  it('has no axe accessibility violations (disabled)', () => {
    cy.mountAccessible(
      <SegmentedControl label="Motion" options={MOTION_OPTIONS} defaultValue="full" disabled />
    )
    cy.findByRole('radio', { name: 'Full' }).should('have.attr', 'aria-disabled', 'true')
    cy.checkA11y()
  })
})

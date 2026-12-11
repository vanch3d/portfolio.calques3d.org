/**
 * SiteNavBar — Cypress CT spec (the site bar).
 *
 * Coverage: nav#site-nav reveal contract (nav-hidden / nav-visible, focus-visible,
 * `revealed` prop); five items in order; the current section; width behaviour at
 * 1280, 768 and 375 (no item hidden by width alone); the Popover phone panel; the in-flow
 * placement used on inner pages; no red; axe in each mode.
 */

import type { ComponentProps } from 'react'
import { setNavRevealed } from '@/lib/nav-reveal'
import { ShortcutProvider } from './ShortcutProvider'
import { SiteNavBar } from './SiteNavBar'

function Bar(props: ComponentProps<typeof SiteNavBar>) {
  return (
    <ShortcutProvider>
      <SiteNavBar {...props} />
    </ShortcutProvider>
  )
}

const SECTION_ORDER = ['Research', 'Engineering', 'Case studies', 'Publications', 'Lab']

describe('SiteNavBar', () => {
  // The reveal state is module-level (what the home page publishes): reset it between tests.
  afterEach(() => setNavRevealed(false))

  describe('reveal', () => {
    it('is nav#site-nav, hidden by default and hero-linked', () => {
      cy.mountAccessible(<Bar id="site-nav" />)
      cy.get('nav#site-nav')
        .should('have.attr', 'aria-label', 'Site navigation')
        .and('have.class', 'nav-hidden')
        .and('not.have.class', 'nav-visible')
    })

    it('slides in when the hero is scrolled past', () => {
      cy.mountAccessible(<Bar id="site-nav" />)
      cy.then(() => setNavRevealed(true))
      cy.get('nav#site-nav').should('have.class', 'nav-visible')
      cy.get('nav#site-nav').should('have.css', 'transform', 'matrix(1, 0, 0, 1, 0, 0)')
    })

    it('hides again when the hero is scrolled back', () => {
      cy.mountAccessible(<Bar id="site-nav" />)
      cy.then(() => setNavRevealed(true))
      cy.get('nav#site-nav').should('have.class', 'nav-visible')
      cy.then(() => setNavRevealed(false))
      cy.get('nav#site-nav').should('not.have.class', 'nav-visible').and('have.class', 'nav-hidden')
    })

    it('stays above the viewport while hidden', () => {
      cy.mountAccessible(<Bar id="site-nav" />)
      // Retries: the bar may still be sliding up from the previous test's revealed state.
      cy.get('nav#site-nav').should(($nav) => {
        expect($nav[0].getBoundingClientRect().bottom).to.be.lte(0)
      })
    })

    it('reveals while keyboard focus is inside it', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" />)
      cy.get("a[href='/research']").focus()
      cy.get('nav#site-nav').should(($nav) => {
        expect($nav[0].getBoundingClientRect().top).to.be.gte(0)
      })
    })

    it('is shown by revealed={true} with no hero link', () => {
      cy.mountAccessible(<Bar id="site-nav" revealed />)
      cy.get('nav#site-nav').should('have.class', 'nav-visible').and('not.have.class', 'nav-hidden')
    })

    it('treats revealed={false} like no prop: hidden, and the hero can still reveal it', () => {
      cy.mountAccessible(<Bar id="site-nav" revealed={false} />)
      cy.get('nav#site-nav').should('have.class', 'nav-hidden')
      cy.then(() => setNavRevealed(true))
      cy.get('nav#site-nav').should('have.class', 'nav-visible')
    })
  })

  describe('desktop (1280)', () => {
    beforeEach(() => {
      cy.viewport(1280, 800)
    })

    it('shows the name as the home link', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('a', 'Dr Nicolas Van Labeke').should('have.attr', 'href', '/')
    })

    it('shows the five items in order, including Case studies', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.get('nav ul a').then(($links) => {
        expect($links.toArray().map((a) => a.textContent)).to.deep.equal(SECTION_ORDER)
      })
      cy.get("nav a[href='/case-studies']").should('be.visible')
    })

    it('shows no Menu button or contact item, and a glyph-only Reading trigger', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('button', 'Menu').should('not.be.visible')
      cy.get("a[href='/contact']").should('not.exist')
      cy.findByRole('button', { name: 'Reading and shortcuts' })
        .should('be.visible')
        .and('contain.text', '···')
    })

    it('marks the current section with aria-current and a heavy ink underline', () => {
      cy.mountAccessible(<Bar revealed />, { pathname: '/engineering' })
      cy.get("nav a[aria-current='page']")
        .should('have.length', 1)
        .and('contain.text', 'Engineering')
        .and('have.css', 'text-decoration-thickness', '1.5px')
    })

    it('treats a route beneath a section as current', () => {
      cy.mountAccessible(<Bar revealed />, { pathname: '/case-studies/hivemq/data-hub' })
      cy.get("nav a[aria-current='page']").should('contain.text', 'Case studies')
    })

    it('has no current item on the home route', () => {
      cy.mountAccessible(<Bar revealed />, { pathname: '/' })
      cy.get("nav a[aria-current='page']").should('not.exist')
    })

    it('adds no red anywhere in the bar', () => {
      cy.mountAccessible(<Bar revealed />, { pathname: '/lab' })
      cy.get('nav *').each(($el) => {
        const style = getComputedStyle($el[0])
        expect(style.color, 'color').not.to.equal('rgb(192, 57, 43)')
        expect(style.borderTopColor, 'border').not.to.equal('rgb(192, 57, 43)')
      })
    })

    it('gives every item a 44px tap target', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.get('nav ul a').each(($a) => {
        expect($a.outerHeight()).to.be.gte(44)
      })
    })
  })

  describe('tablet (768)', () => {
    it('shows the five items in the row without overflow', () => {
      cy.viewport(768, 900)
      cy.mountAccessible(<Bar revealed />)
      cy.get('nav ul a').should('have.length', 5).and('be.visible')
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(768)
      })
    })
  })

  describe('phone (375)', () => {
    beforeEach(() => {
      cy.viewport(375, 667)
    })

    it('shows the name and a Menu button, with the item row hidden', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('a', 'Dr Nicolas Van Labeke').should('be.visible')
      cy.contains('button', 'Menu').should('be.visible')
      cy.get('nav ul').should('not.be.visible')
    })

    it('opens a panel of links, not a menu, with all five items', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('button', 'Menu').click()
      cy.findByRole('dialog', { name: 'Site menu' }).should('be.visible')
      cy.findAllByRole('menuitem').should('have.length', 0)
      cy.findByRole('list', { name: 'Sections' })
        .find('a')
        .then(($rows) => {
          expect($rows.toArray().map((a) => a.textContent)).to.deep.equal(SECTION_ORDER)
        })
    })

    it('gives every panel row a 44px tap target and spans the bar width', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('button', 'Menu').click()
      cy.findByRole('list', { name: 'Sections' })
        .find('a')
        .each(($row) => {
          expect($row.outerHeight()).to.be.gte(44)
        })
      cy.findByRole('dialog', { name: 'Site menu' }).should(($panel) => {
        const box = $panel[0].getBoundingClientRect()
        expect(box.width, 'width').to.be.gte(374)
        expect(box.left, 'starts at the viewport edge, not inset by collision padding').to.equal(0)
      })
    })

    it('marks the current section in the panel', () => {
      cy.mountAccessible(<Bar revealed />, { pathname: '/publications' })
      cy.contains('button', 'Menu').click()
      cy.findByRole('list', { name: 'Sections' })
        .contains('a', 'Publications')
        .should('have.attr', 'aria-current', 'page')
    })

    it('closes on Escape and returns focus to the trigger', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('button', 'Menu').click()
      cy.findByRole('dialog', { name: 'Site menu' }).should('be.visible')
      cy.focused().type('{esc}')
      cy.findByRole('dialog', { name: 'Site menu' }).should('not.exist')
      cy.contains('button', 'Menu').should('have.focus')
    })

    it('closes when the bar hides', () => {
      setNavRevealed(true)
      cy.mountAccessible(<Bar id="site-nav" />)
      cy.contains('button', 'Menu').click()
      cy.findByRole('dialog', { name: 'Site menu' }).should('be.visible')
      cy.then(() => setNavRevealed(false))
      cy.findByRole('dialog', { name: 'Site menu' }).should('not.exist')
    })

    it('closes on an outside press', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.contains('button', 'Menu').click()
      cy.findByRole('dialog', { name: 'Site menu' }).should('be.visible')
      cy.get('body').click(10, 600, { force: true })
      cy.findByRole('dialog', { name: 'Site menu' }).should('not.exist')
    })

    it('closes when a section link is chosen', () => {
      cy.mountAccessible(<Bar revealed />, { pathname: '/lab' })
      cy.contains('button', 'Menu').click()
      cy.findByRole('list', { name: 'Sections' })
        .contains('a', 'Lab')
        .then(($a) => {
          $a[0].addEventListener('click', (event) => event.preventDefault())
        })
        .click()
      cy.findByRole('dialog', { name: 'Site menu' }).should('not.exist')
    })

    it('does not scroll horizontally', () => {
      cy.mountAccessible(<Bar revealed />)
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(375)
      })
    })
  })

  describe('reading', () => {
    beforeEach(() => {
      cy.window().then((win) => {
        win.localStorage.clear()
        win.document.documentElement.removeAttribute('data-motion')
        win.document.documentElement.removeAttribute('data-layout')
        win.document.documentElement.removeAttribute('data-shortcuts')
      })
    })

    it('opens a Reading popover from the "···" trigger on desktop', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).within(() => {
        cy.findByRole('radiogroup', { name: 'Motion' }).should('be.visible')
        cy.findByRole('radiogroup', { name: 'Layout' }).should('be.visible')
        cy.findByRole('radio', { name: 'Full' }).should('have.attr', 'aria-checked', 'true')
        cy.findByRole('radio', { name: 'Plain column' }).should('have.attr', 'aria-checked', 'true')
      })
    })

    it('draws the "···" trigger as selected (ink fill) while the popover is open', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' })
        .should('have.attr', 'aria-expanded', 'false')
        .and('not.have.css', 'background-color', 'rgb(42, 42, 42)')
        .click()
      cy.findByRole('button', { name: 'Reading and shortcuts' })
        .should('have.attr', 'aria-expanded', 'true')
        .and('have.css', 'background-color', 'rgb(42, 42, 42)')
    })

    it('applies a choice to <html> and stores it', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('radio', { name: 'Reduced' }).click()
      cy.findByRole('radio', { name: 'Narrative' }).click()
      cy.document().its('documentElement').should('have.attr', 'data-motion', 'reduced')
      cy.document().its('documentElement').should('have.attr', 'data-layout', 'narrative')
      cy.window().then((win) => {
        expect(win.localStorage.getItem('reading-motion')).to.equal('reduced')
        expect(win.localStorage.getItem('reading-layout')).to.equal('narrative')
      })
    })

    it('closes on Escape and returns focus to the trigger', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
      cy.get('body').type('{esc}')
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('not.exist')
      cy.findByRole('button', { name: 'Reading and shortcuts' }).should('have.focus')
    })

    it('fixes the popup beside the fixed bar, so it does not ride the scroll', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' })
        .parent()
        .should('have.css', 'position', 'fixed')
    })

    it('leaves the popup absolute beside the in-flow bar, which scrolls with the page', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar placement="inline" />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' })
        .parent()
        .should('have.css', 'position', 'absolute')
    })

    it('closes when the bar hides', () => {
      cy.viewport(1280, 800)
      setNavRevealed(true)
      cy.mountAccessible(<Bar id="site-nav" />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
      cy.then(() => setNavRevealed(false))
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('not.exist')
    })

    it('stays open when opened on a bar that is hidden but reached by keyboard', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" />)
      // The bar is off screen (nothing scrolled past the hero); a keyboard user reveals it by focus.
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click({ force: true })
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
    })

    it('closes every time the bar hides, not only the first', () => {
      cy.viewport(1280, 800)
      setNavRevealed(true)
      cy.mountAccessible(<Bar id="site-nav" />)
      for (const round of [1, 2]) {
        cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
        cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
        cy.then(() => setNavRevealed(false))
        cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('not.exist')
        if (round === 1) cy.then(() => setNavRevealed(true))
      }
    })

    it('offers the shortcuts switch and list in the popover, with shortcuts on by default', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).within(() => {
        cy.findByRole('heading', { name: 'Shortcuts' }).should('be.visible')
        cy.findByRole('switch', { name: 'Keyboard shortcuts' }).should(
          'have.attr',
          'aria-checked',
          'true'
        )
        cy.findByRole('button', { name: 'Show list' }).should('be.visible')
      })
    })

    it('switches shortcuts off, stores the choice and says so', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('switch', { name: 'Keyboard shortcuts' }).click()
      cy.document().its('documentElement').should('have.attr', 'data-shortcuts', 'off')
      cy.contains('Shortcuts are off.').should('be.visible')
      cy.window().then((win) => {
        expect(win.localStorage.getItem('reading-shortcuts')).to.equal('off')
      })
    })

    it('opens the shortcut list from the popover and returns focus to the "···" trigger', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('button', { name: 'Show list' }).click()
      cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('not.exist')
      cy.get('body').type('{esc}')
      cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('not.exist')
      cy.findByRole('button', { name: 'Reading and shortcuts' }).should('have.focus')
    })

    it('opens the shortcut list from the phone panel', () => {
      cy.viewport(375, 667)
      cy.mountAccessible(<Bar revealed />)
      cy.contains('button', 'Menu').click()
      cy.findByRole('dialog', { name: 'Site menu' }).within(() => {
        cy.findByRole('heading', { name: 'Shortcuts' }).should('be.visible')
        cy.findByRole('button', { name: 'Show list' }).click()
      })
      cy.findByRole('dialog', { name: 'Keyboard shortcuts' }).should('be.visible')
      cy.findByRole('dialog', { name: 'Site menu' }).should('not.exist')
    })

    it('has no "···" trigger on a phone: the Menu panel holds Reading', () => {
      cy.viewport(375, 667)
      cy.mountAccessible(<Bar revealed />)
      cy.findByRole('button', { name: 'Reading and shortcuts' }).should('not.exist') // display:none: out of the a11y tree
      cy.contains('button', 'Menu').click()
      cy.findByRole('dialog', { name: 'Site menu' }).within(() => {
        cy.findByRole('heading', { name: 'Reading' }).should('be.visible')
        cy.findByRole('radiogroup', { name: 'Motion' }).should('be.visible')
        cy.findByRole('radio', { name: 'Reduced' }).click()
      })
      cy.document().its('documentElement').should('have.attr', 'data-motion', 'reduced')
    })
  })

  describe('accessibility', () => {
    it('has no axe violations (desktop, Reading popover open)', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" revealed />, { pathname: '/lab' })
      cy.findByRole('button', { name: 'Reading and shortcuts' }).click()
      cy.findByRole('dialog', { name: 'Reading and shortcuts' }).should('be.visible')
      // Portalled popover: only `region` is relaxed
      // (.docs/issues/site-nav/01-axe-region-exclusion-for-portalled-popups.md).
      cy.checkA11y(undefined, { rules: { region: { enabled: false } } })
    })

    it('has no axe violations (desktop, current section)', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" revealed />, { pathname: '/research' })
      cy.get("nav a[aria-current='page']").should('contain.text', 'Research')
      cy.checkA11y()
    })

    it('has no axe violations (phone, closed)', () => {
      cy.viewport(375, 667)
      cy.mountAccessible(<Bar id="site-nav" revealed />)
      cy.contains('button', 'Menu').should('be.visible')
      cy.checkA11y()
    })

    it('has no axe violations (phone, panel open)', () => {
      cy.viewport(375, 667)
      cy.mountAccessible(<Bar id="site-nav" revealed />, { pathname: '/lab' })
      cy.contains('button', 'Menu').click()
      cy.findByRole('list', { name: 'Sections' }).find('a').should('have.length', 5)
      cy.findByRole('heading', { name: 'Reading' }).should('be.visible')
      // The panel is portalled to <body>, outside the scaffold's <main> by construction;
      // axe `region` flags it (.docs/issues/site-nav/01-axe-region-exclusion-for-portalled-popups.md).
      // Every other rule still runs.
      cy.checkA11y(undefined, { rules: { region: { enabled: false } } })
    })

    it('has no axe violations (in flow, desktop)', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" placement="inline" />, { pathname: '/lab' })
      cy.get("nav a[aria-current='page']").should('contain.text', 'Lab')
      cy.checkA11y()
    })

    it('has no axe violations (in flow, phone panel open)', () => {
      cy.viewport(375, 667)
      cy.mountAccessible(<Bar id="site-nav" placement="inline" />, { pathname: '/lab' })
      cy.contains('button', 'Menu').click()
      cy.findByRole('list', { name: 'Sections' }).find('a').should('have.length', 5)
      // Portalled panel, as above: only `region` is relaxed
      // (.docs/issues/site-nav/01-axe-region-exclusion-for-portalled-popups.md).
      cy.checkA11y(undefined, { rules: { region: { enabled: false } } })
    })
  })

  describe('in-flow placement (inner pages)', () => {
    it('is in normal flow, visible with no reveal logic', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" placement="inline" />, { pathname: '/lab' })
      cy.get('nav#site-nav')
        .should('be.visible')
        .and('have.css', 'position', 'static')
        .and('not.have.class', 'nav-hidden')
        .and('not.have.class', 'nav-visible')
        .and('have.attr', 'aria-label', 'Site navigation')
      cy.contains('a', 'Dr Nicolas Van Labeke').should('have.css', 'opacity', '1')
    })

    it('scrolls away with the page', () => {
      cy.viewport(1280, 500)
      cy.mountAccessible(
        <div>
          <Bar id="site-nav" placement="inline" />
          <div className="h-[2000px]" />
        </div>
      )
      cy.get('nav#site-nav').should(($nav) => {
        expect($nav[0].getBoundingClientRect().top).to.be.gte(0)
      })
      cy.scrollTo(0, 800)
      cy.get('nav#site-nav').should(($nav) => {
        expect($nav[0].getBoundingClientRect().bottom).to.be.lte(0)
      })
    })

    it('aligns with the page content width inside page-wrap', () => {
      cy.viewport(1440, 800)
      cy.mountAccessible(<Bar id="site-nav" placement="inline" />)
      cy.get('nav#site-nav').should(($nav) => {
        const rect = $nav[0].getBoundingClientRect()
        const wrap = $nav[0].parentElement as HTMLElement
        expect(wrap.className).to.contain('page-wrap')
        expect(rect.width).to.be.lte(1080 - parseFloat(getComputedStyle(wrap).paddingLeft) * 2 + 1)
        expect(rect.left).to.be.gt(0)
      })
    })

    it('draws a ghost rule under the row, not the pinned bar medium rule', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar id="site-nav" placement="inline" />)
      cy.get('nav#site-nav')
        .should('have.class', 'border-b-ghost')
        .and('not.have.class', 'border-b-medium')
    })

    it('shows the five items in order with the current section marked', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar placement="inline" />, { pathname: '/engineering' })
      cy.get('nav ul a').then(($links) => {
        expect($links.toArray().map((a) => a.textContent)).to.deep.equal(SECTION_ORDER)
      })
      cy.get("nav a[aria-current='page']")
        .should('have.length', 1)
        .and('contain.text', 'Engineering')
    })

    it('adds no red and gives every item a 44px target', () => {
      cy.viewport(1280, 800)
      cy.mountAccessible(<Bar placement="inline" />, { pathname: '/lab' })
      cy.get('nav *').each(($el) => {
        const style = getComputedStyle($el[0])
        expect(style.color, 'color').not.to.equal('rgb(192, 57, 43)')
        expect(style.borderBottomColor, 'border').not.to.equal('rgb(192, 57, 43)')
      })
      cy.get('nav ul a').each(($a) => {
        expect($a.outerHeight()).to.be.gte(44)
      })
    })

    ;[1280, 768, 375].forEach((width) => {
      it(`does not scroll horizontally at ${width}`, () => {
        cy.viewport(width, 800)
        cy.mountAccessible(<Bar placement="inline" />)
        cy.document().then((doc) => {
          expect(doc.documentElement.scrollWidth).to.be.lte(width)
        })
      })
    })

    it('shows name and Menu on a phone and opens the panel under the bar', () => {
      cy.viewport(375, 667)
      cy.mountAccessible(<Bar placement="inline" />, { pathname: '/research' })
      cy.get('nav ul').should('not.be.visible')
      cy.contains('button', 'Menu').click()
      cy.findByRole('list', { name: 'Sections' })
        .contains('a', 'Research')
        .should('have.attr', 'aria-current', 'page')
      cy.get('nav').then(($nav) => {
        cy.findByRole('dialog', { name: 'Site menu' }).should(($panel) => {
          expect($panel[0].getBoundingClientRect().top).to.be.gte(
            $nav[0].getBoundingClientRect().bottom - 1
          )
        })
      })
    })
  })
})

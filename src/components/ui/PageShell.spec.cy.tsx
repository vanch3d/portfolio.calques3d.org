/**
 * PageShell — Cypress CT spec
 *
 * Coverage: the landmarks; the unchanged header with the context row off; the context row
 * (no leading "/" crumb, local controls beside the breadcrumb, wrapping under it on a phone,
 * the current crumb in red or in ink); axe in each mode.
 *
 * PageShell renders its own <main>, so it is mounted with cy.mountPage(): no scaffold <main>,
 * <h1> or <h2> around it, and the fixture brings its own <h1>. Axe runs with every rule on.
 */

import { PageShell } from './PageShell'

const ITEMS = [
  { label: 'Home', href: '/' as const },
  { label: 'Lab', href: '/lab' as const },
]

const LOCAL = (
  <nav aria-label="Sections" className="mb-lg flex gap-lg">
    <a href="/lab/design-system/colors">Colors</a>
    <a href="/lab/design-system/atoms">Atoms</a>
  </nav>
)

const BODY = (
  <>
    <h1>Page title</h1>
    <p>Body</p>
  </>
)

describe('PageShell', () => {
  describe('context row off', () => {
    it('keeps the leading crumb and puts the controls under the breadcrumb', () => {
      cy.mountPage(
        <PageShell
          contextRow={false}
          breadcrumb={{ items: ITEMS, current: 'Design system' }}
          localControls={LOCAL}
        >
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Breadcrumb"] a[href="/"]').should('have.length', 1)
      cy.get('header nav[aria-label="Sections"]').then(($controls) => {
        cy.get('header nav[aria-label="Breadcrumb"]').then(($crumbs) => {
          expect($controls[0].getBoundingClientRect().top).to.be.gte(
            $crumbs[0].getBoundingClientRect().bottom
          )
        })
      })
    })

    it('has no axe accessibility violations', () => {
      cy.mountPage(
        <PageShell contextRow={false} breadcrumb={{ items: ITEMS, current: 'Lab' }}>
          {BODY}
        </PageShell>
      )
      cy.get('main#main-content').should('contain.text', 'Body')
      cy.checkA11y()
    })
  })

  describe('context row on', () => {
    it('has the landmarks: one header, one main, one footer', () => {
      cy.mountPage(
        <PageShell contextRow breadcrumb={{ items: ITEMS, current: 'Lab' }}>
          {BODY}
        </PageShell>
      )
      cy.get('header').should('have.length', 1)
      cy.get('main').should('have.length', 1).and('have.attr', 'id', 'main-content')
      cy.get('footer').should('have.length', 1)
    })

    it('drops the leading crumb that points home and keeps the others', () => {
      cy.mountPage(
        <PageShell contextRow breadcrumb={{ items: ITEMS, current: 'Design system' }}>
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Breadcrumb"] a[href="/"]').should('not.exist')
      cy.get('header nav[aria-label="Breadcrumb"] a[href="/lab"]').should('have.length', 1)
      cy.findByTestId('breadcrumb-current').should('have.text', 'Design system')
    })

    it('drops only a leading home crumb, not a "/" crumb further along the trail', () => {
      cy.mountPage(
        <PageShell
          contextRow
          breadcrumb={{
            items: [{ label: 'Lab', href: '/lab' as const }, ITEMS[0]],
            current: 'Design system',
          }}
        >
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Breadcrumb"] a[href="/lab"]').should('have.length', 1)
      cy.get('header nav[aria-label="Breadcrumb"] a[href="/"]').should('have.length', 1)
    })

    it('shows only the current crumb when the trail is just the home crumb', () => {
      cy.mountPage(
        <PageShell contextRow breadcrumb={{ items: [ITEMS[0]], current: 'Research' }}>
          {BODY}
        </PageShell>
      )
      cy.findByTestId('breadcrumb').find('a').should('not.exist')
      cy.findByTestId('breadcrumb-current').should('have.text', 'Research')
    })

    it('puts the local controls right of the breadcrumb from 768 up', () => {
      cy.viewport(1280, 800)
      cy.mountPage(
        <PageShell
          contextRow
          breadcrumb={{ items: ITEMS, current: 'Design system' }}
          localControls={LOCAL}
        >
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Sections"]').then(($controls) => {
        cy.findByTestId('breadcrumb').then(($crumbs) => {
          const controls = $controls[0].getBoundingClientRect()
          const crumbs = $crumbs[0].getBoundingClientRect()
          expect(controls.left).to.be.gte(crumbs.right)
          expect(Math.abs(controls.top - crumbs.top)).to.be.lessThan(crumbs.height)
        })
      })
    })

    it('removes the stacked margin the controls carry, so the row owns the spacing', () => {
      cy.mountPage(
        <PageShell
          contextRow
          breadcrumb={{ items: ITEMS, current: 'Design system' }}
          localControls={LOCAL}
        >
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Sections"]').should('have.css', 'margin-bottom', '0px')
    })

    it('wraps the local controls under the breadcrumb below 768', () => {
      cy.viewport(375, 667)
      cy.mountPage(
        <PageShell
          contextRow
          breadcrumb={{ items: ITEMS, current: 'Design system' }}
          localControls={LOCAL}
        >
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Sections"]').then(($controls) => {
        cy.findByTestId('breadcrumb').then(($crumbs) => {
          expect($controls[0].getBoundingClientRect().top).to.be.gte(
            $crumbs[0].getBoundingClientRect().bottom
          )
        })
      })
      cy.get('body').should(($body) => {
        expect($body[0].scrollWidth).to.be.lte(375)
      })
    })

    it('draws the current crumb in red by default', () => {
      cy.mountPage(
        <PageShell contextRow breadcrumb={{ items: ITEMS, current: 'Lab' }}>
          {BODY}
        </PageShell>
      )
      cy.findByTestId('breadcrumb-current').should('have.class', 'active-mark')
    })

    it('draws the current crumb in ink on request', () => {
      cy.mountPage(
        <PageShell contextRow currentCrumbInk breadcrumb={{ items: ITEMS, current: 'Lab' }}>
          {BODY}
        </PageShell>
      )
      cy.findByTestId('breadcrumb-current')
        .should('not.have.class', 'active-mark')
        .and('have.class', 'text-ink')
    })

    it('has no axe accessibility violations', () => {
      cy.mountPage(
        <PageShell
          contextRow
          breadcrumb={{ items: ITEMS, current: 'Design system' }}
          localControls={LOCAL}
        >
          {BODY}
        </PageShell>
      )
      cy.get('header nav[aria-label="Sections"]').should('be.visible')
      cy.checkA11y()
    })
  })
})

/**
 * Page shell — Cypress E2E spec
 *
 * Every route except the homepage is framed by PageShell: a <header> holding
 * the shared Breadcrumb (with a way back to the home page), <main id="main-content">
 * and a <footer>. Every route, the homepage included, starts with the SkipNav link.
 *
 * Per-route axe checks live in each route's own spec.
 */

const SHELL_ROUTES = [
  '/research',
  '/engineering',
  '/lab',
  '/lab/adr',
  '/lab/design-system',
  '/lab/design-system/colors',
  '/lab/design-system/typography',
  '/lab/design-system/atoms',
  '/lab/design-system/molecules',
  '/publications',
  '/projects/calques3d',
  '/case-studies',
  '/case-studies/calques3d/calques3d',
  '/case-studies/hivemq-edge/design-retro',
  '/case-studies/hivemq-edge/design-retro/problem-class',
]

function expectSkipNavFirst() {
  cy.get('body a').first().should('have.attr', 'data-slot', 'skip-nav')
  // Wait for hydration: until React attaches its handlers, a click is just the
  // browser's native anchor jump, which scrolls but does not move focus.
  cy.get("[data-slot='skip-nav']")
    .should('have.attr', 'href', '#main-content')
    .should(($a) => {
      expect(Object.keys($a[0]).some((key) => key.startsWith('__reactProps'))).to.eq(true)
    })
    .click({ force: true })
  cy.get('main#main-content').should('have.focus')
}

describe('page shell', () => {
  beforeEach(() => {
    cy.viewport(1280, 900)
  })

  SHELL_ROUTES.forEach((route) => {
    describe(route, () => {
      beforeEach(() => {
        cy.visit(route)
      })

      it('has a header with a breadcrumb back to the home page', () => {
        cy.get('header nav[aria-label="Breadcrumb"]').should('have.length', 1)
        cy.get('header nav[aria-label="Breadcrumb"] a[href="/"]').should('exist')
        cy.get('header nav[aria-label="Breadcrumb"] [aria-current="page"]').should('exist')
      })

      it('has exactly one main landmark, and a footer', () => {
        cy.get('main').should('have.length', 1)
        cy.get('main').should('have.attr', 'id', 'main-content')
        cy.get('footer').should('exist')
      })

      it('offers a skip link first, which moves focus to main', () => {
        expectSkipNavFirst()
      })
    })
  })

  describe('404 page', () => {
    const route = '/this-page-does-not-exist'

    beforeEach(() => {
      // Asserted explicitly: a failed visit must not mask a regular route that went missing.
      cy.request({ url: route, failOnStatusCode: false }).its('status').should('eq', 404)
      cy.visit(route, { failOnStatusCode: false })
    })

    it('has a header with a breadcrumb back to the home page', () => {
      cy.get('header nav[aria-label="Breadcrumb"]').should('have.length', 1)
      cy.get('header nav[aria-label="Breadcrumb"] a[href="/"]').should('exist')
      cy.get('header nav[aria-label="Breadcrumb"] [aria-current="page"]').should('exist')
    })

    it('has exactly one main landmark, and a footer', () => {
      cy.get('main').should('have.length', 1)
      cy.get('main').should('have.attr', 'id', 'main-content')
      cy.get('footer').should('exist')
    })

    it('offers a skip link first, which moves focus to main', () => {
      expectSkipNavFirst()
    })
  })

  describe('/ (homepage)', () => {
    beforeEach(() => {
      cy.visit('/')
    })

    it('offers a skip link first, which moves focus to main', () => {
      expectSkipNavFirst()
    })
  })

  // The flag is inlined at build time, so these run only against a server started with
  // NEXT_PUBLIC_FLAG_SITE_NAV=true, and Cypress started with --expose SITE_NAV=true.
  const siteNavFlagOn = String(Cypress.expose('SITE_NAV')) === 'true'
  const describeFlagOn = siteNavFlagOn ? describe : describe.skip

  const NAV_ROUTES: { route: string; current: string | null; status: number }[] = [
    { route: '/research', current: 'Research', status: 200 },
    { route: '/lab', current: 'Lab', status: 200 },
    { route: '/case-studies', current: 'Case studies', status: 200 },
    { route: '/case-studies/hivemq-edge/design-retro', current: 'Case studies', status: 200 },
    { route: '/this-page-does-not-exist', current: null, status: 404 },
  ]

  describeFlagOn('site nav in the root layout (siteNav flag on)', () => {
    NAV_ROUTES.forEach(({ route, current, status }) => {
      describe(route, () => {
        beforeEach(() => {
          cy.viewport(1280, 900)
          cy.request({ url: route, failOnStatusCode: false }).its('status').should('eq', status)
          cy.visit(route, { failOnStatusCode: false })
        })

        it('has the site nav exactly once, in flow and not fixed', () => {
          cy.get('nav[aria-label="Site navigation"]')
            .should('have.length', 1)
            .and('have.attr', 'id', 'site-nav')
            .and('be.visible')
            .and('not.have.css', 'position', 'fixed')
            .and('not.have.class', 'nav-hidden')
        })

        it('scrolls away with the page', () => {
          cy.get('nav#site-nav').then(($nav) => {
            expect($nav[0].getBoundingClientRect().top).to.be.gte(0)
          })
          cy.scrollTo(0, 1500)
          cy.get('nav#site-nav').should('have.css', 'position', 'static')
        })

        it('keeps the skip link as the first anchor and one main landmark', () => {
          cy.get('body a').first().should('have.attr', 'data-slot', 'skip-nav')
          cy.get('main#main-content').should('have.length', 1)
          cy.get('main').should('have.length', 1)
        })

        it('marks the current section with aria-current', () => {
          if (current === null) {
            cy.get('nav#site-nav a[aria-current="page"]').should('not.exist')
          } else {
            cy.get('nav#site-nav a[aria-current="page"]')
              .should('have.length', 1)
              .and('contain.text', current)
          }
        })

        it('lists the five sections', () => {
          cy.get('nav#site-nav ul a').should('have.length', 5)
        })

        it('has no axe violations', () => {
          cy.injectAxe()
          cy.get('nav#site-nav').should('be.visible')
          cy.checkA11y()
        })
      })
    })

    describe('phone panel', () => {
      beforeEach(() => {
        cy.viewport(375, 667)
        cy.visit('/research')
      })

      it('opens from the Menu button with the current section marked, and closes on Escape', () => {
        // A click before React hydrates the button does nothing; wait for the props React attaches.
        cy.contains('nav#site-nav button', 'Menu').should(($button) => {
          expect(
            Object.keys($button[0]).some((key) => key.startsWith('__reactProps')),
            'button is hydrated'
          ).to.equal(true)
        })
        cy.contains('nav#site-nav button', 'Menu').click()
        cy.findByRole('dialog', { name: 'Site menu' }).should('be.visible')
        cy.findByRole('list', { name: 'Sections' })
          .contains('a', 'Research')
          .should('have.attr', 'aria-current', 'page')
        cy.findByRole('dialog', { name: 'Site menu' }).type('{esc}')
        cy.findByRole('dialog', { name: 'Site menu' }).should('not.exist')
        cy.contains('nav#site-nav button', 'Menu').should('have.focus')
      })
    })

    describe('/ (homepage)', () => {
      beforeEach(() => {
        cy.viewport(1280, 900)
        cy.visit('/')
      })

      it('mounts the fixed bar once from the layout and keeps it hidden on load', () => {
        cy.get('nav[aria-label="Site navigation"]')
          .should('have.length', 1)
          .and('have.attr', 'id', 'site-nav')
          .and('have.css', 'position', 'fixed')
          .and('have.class', 'nav-hidden')
      })

      it('keeps the skip link first', () => {
        cy.get('body a').first().should('have.attr', 'data-slot', 'skip-nav')
        cy.get('main#main-content').should('have.length', 1)
      })
    })
  })
})

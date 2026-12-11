/// <reference types="@testing-library/cypress" />
// Custom Cypress commands.
// cypress-axe extends cy with: injectAxe(), configureAxe(), checkA11y()
// @testing-library/cypress extends cy with: findByTestId(), findByText(), etc.
import 'cypress-axe'
import '@testing-library/cypress/add-commands'
import type { Result, NodeResult } from 'axe-core'
import { wrapWithSection } from './A11yWrapper'
import { wrapWithRouter, type RouterWrapperOptions } from './RouterWrapper'
import { wrapWithIntl } from './IntlWrapper'
import messages from '../../../messages/en.json'

// ── Axe violation logger ──────────────────────────────────────────────────
// Passed to cy.checkA11y() as the violationCallback so that CI logs show
// the full rule ID, impact, description, and affected selectors — not just
// a count. Without this, failures are impossible to debug in headless runs.
function logA11yViolations(violations: Result[]): void {
  violations.forEach((violation) => {
    const selectors = violation.nodes.map((node: NodeResult) => node.target.join(', ')).join('\n  ')

    Cypress.log({
      name: `a11y [${violation.impact}]`,
      message: `${violation.id}: ${violation.description}`,
      consoleProps: () => ({
        id: violation.id,
        impact: violation.impact,
        description: violation.description,
        helpUrl: violation.helpUrl,
        nodes: violation.nodes,
      }),
    })

    // Also cy.log so the violation appears inline in the CI command log.
    cy.log(
      `**a11y violation** [${violation.impact}] \`${violation.id}\`\n` +
        `${violation.description}\n` +
        `Affected: ${selectors}`
    )
  })
}

// ── cy.injectAxe (overwrite) ──────────────────────────────────────────────
// color-contrast is explicitly enabled (not axe's default-on — this makes the
// intent visible after the ink-ghost sitewide contrast fix, see TRACKER.md).
Cypress.Commands.overwrite('injectAxe', (originalFn) => {
  originalFn()
  cy.configureAxe({ rules: [{ id: 'color-contrast', enabled: true }] })
})

// ── cy.checkA11y ──────────────────────────────────────────────────────────
// Override: always attach logA11yViolations so violations are readable in CI.
// Signature matches cypress-axe — context and options are optional pass-through.
Cypress.Commands.overwrite(
  'checkA11y',
  (
    originalFn: (
      context?: Parameters<typeof cy.checkA11y>[0],
      options?: Parameters<typeof cy.checkA11y>[1],
      violationCallback?: Parameters<typeof cy.checkA11y>[2],
      skipFailures?: Parameters<typeof cy.checkA11y>[3]
    ) => void,
    context?: Parameters<typeof cy.checkA11y>[0],
    options?: Parameters<typeof cy.checkA11y>[1],
    violationCallback?: Parameters<typeof cy.checkA11y>[2],
    skipFailures?: Parameters<typeof cy.checkA11y>[3]
  ) => {
    // Compose: call any caller-supplied callback first, then our logger.
    const combinedCallback = violationCallback
      ? (violations: Result[]) => {
          violationCallback(violations)
          logA11yViolations(violations)
        }
      : logA11yViolations

    return originalFn(context, options, combinedCallback, skipFailures)
  }
)

// ── cy.mountAccessible ────────────────────────────────────────────────────
// Convenience: mount + inject axe in one step for CT specs.
// Applies two wrappers:
// 1. wrapWithRouter — provides mock Next.js AppRouterContext + PathnameContext
//    so components using usePathname() / useRouter() work in CT without a
//    real Next.js server. Default pathname is "/".
// 2. wrapWithSection — inserts a visually-hidden h2 between the scaffold h1
//    and the component, giving heading hierarchy h1 → h2 → h3 (component).
// Use cy.mountAccessible(jsx) instead of cy.mount(jsx) + cy.injectAxe().
Cypress.Commands.add(
  'mountAccessible',
  (component: Parameters<typeof cy.mount>[0], routerOptions?: RouterWrapperOptions) => {
    cy.mount(wrapWithIntl(wrapWithRouter(wrapWithSection(component), routerOptions), messages))
    cy.injectAxe()
  }
)

// ── cy.mountPage ──────────────────────────────────────────────────────────
// For a component that is itself a page frame (PageShell): it renders its own
// <main>, so the scaffold's <main> and <h1> (component-index.html) must not be
// there, or axe reports duplicate and nested landmarks. The scaffold <main> is
// swapped for a <div>, its <h1> removed, and both put back when the test ends.
// The fixture supplies its own <h1>. No hidden h2 is inserted either.
// A second mountPage in the same test finds the <div> already in place and
// skips the swap: the first call's restore still runs when the test ends.
Cypress.Commands.add(
  'mountPage',
  (component: Parameters<typeof cy.mount>[0], routerOptions?: RouterWrapperOptions) => {
    cy.document().then((doc) => {
      const scaffoldMain = doc.getElementById('cy-component-root')
      if (scaffoldMain?.tagName === 'MAIN') {
        const scaffoldH1 = scaffoldMain.querySelector(':scope > h1')
        const frame = doc.createElement('div')
        frame.id = scaffoldMain.id
        scaffoldH1?.remove()
        frame.append(...Array.from(scaffoldMain.childNodes))
        scaffoldMain.replaceWith(frame)
        Cypress.once('test:after:run', () => {
          scaffoldMain.append(...Array.from(frame.childNodes))
          if (scaffoldH1) scaffoldMain.prepend(scaffoldH1)
          frame.replaceWith(scaffoldMain)
        })
      }
    })
    cy.mount(wrapWithIntl(wrapWithRouter(component, routerOptions), messages))
    cy.injectAxe()
  }
)

declare global {
  namespace Cypress {
    interface Chainable {
      mountAccessible(
        component: Parameters<typeof cy.mount>[0],
        routerOptions?: RouterWrapperOptions
      ): Chainable
      /** Like mountAccessible, for a component that renders its own <main>: no scaffold <main>, <h1> or <h2>. */
      mountPage(
        component: Parameters<typeof cy.mount>[0],
        routerOptions?: RouterWrapperOptions
      ): Chainable
    }
  }
}

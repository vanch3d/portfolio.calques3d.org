Status: resolved (raised 2026-12-07 from SonarCloud on PR #49; fixed by the sweep, the last PR of the `epic/site-nav` epic)

# Cypress tests without an explicit assertion (SonarCloud S2699)

## Problem

SonarCloud reports "Add at least one assertion to this test case" (rule S2699) on tests whose only check is `cy.checkA11y()`. The rule only recognises `.should(...)`, `.and(...)`, `expect(...)` and `assert...`, not custom commands that throw. Axe does fail such a test on a violation, so the test is not empty, but it proves nothing about the state it runs on.

SonarCloud only shows the issues in a PR's new code, which is why a handful appeared on PR #49. A read-only survey of the whole repo (`.local/tmp/survey-assertionless-tests.mjs`, 2026-12-07) found **161 `it()` blocks without a recognised assertion in 97 of 98 Cypress spec files**; 149 of them are axe-only. The count is an estimate: the script treats any `.then(` as an assertion, so it can undercount.

The pattern comes from `.claude/rules/accessibility.md`, whose examples were axe-only. That rule and a new `.claude/rules/cypress-tests.md` now require an assertion in every `it()`, placed before `cy.checkA11y()` and about the state under test.

## Scope

1. Axe-only tests (149): add one meaningful assertion on the state under test before `cy.checkA11y()` (open panel visible, populated field present, error message shown). No filler `exist` checks; if nothing meaningful can be asserted, fold the axe check into a test that already sets up the state.
2. Other cases (12): the three `page-shell.cy.ts` skip-link tests, the `CareerArc.responsive` viewport guard, `pr-snapshots.cy.ts` "skipped", and four component render tests that assert through helpers the survey does not recognise. Check each by hand.
3. Placeholder specs that only say "covered by E2E" (`IdentityBlock`, `AdrRegisterHeader`, `InsightCalloutStrip`): delete the file, the E2E carries the coverage.
4. After the sweep, re-run the survey script: zero remaining.

## Files (count of assertion-free `it()` blocks)

- `cypress/e2e/adr.cy.ts` (1)
- `cypress/e2e/case-study-figures.cy.ts` (1)
- `cypress/e2e/design-system.cy.ts` (4)
- `cypress/e2e/engineering.cy.ts` (1)
- `cypress/e2e/homepage.cy.ts` (1)
- `cypress/e2e/lab.cy.ts` (1)
- `cypress/e2e/page-shell.cy.ts` (3)
- `cypress/e2e/publications.cy.ts` (1)
- `cypress/e2e/research.cy.ts` (1)
- `cypress/pr-snapshots/pr-snapshots.cy.ts` (1)
- `src/app/_components/CareerArc.responsive.spec.cy.tsx` (3)
- `src/app/_components/CareerArc.spec.cy.tsx` (1)
- `src/app/_components/EraBlock.spec.cy.tsx` (2)
- `src/app/_components/EraColumn.spec.cy.tsx` (3)
- `src/app/_components/EraTimeline.spec.cy.tsx` (1)
- `src/app/_components/FeaturedCaseStudies.spec.cy.tsx` (2)
- `src/app/_components/HomepageScrollHandler.spec.cy.tsx` (1)
- `src/app/_components/IdentityBlock.spec.cy.tsx` (1)
- `src/app/_components/LegacySiteNav.spec.cy.tsx` (1)
- `src/app/_components/SiteNav.spec.cy.tsx` (1)
- `src/app/_components/SiteNavBar.spec.cy.tsx` (2)
- `src/app/case-studies/_components/CaseBeat.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseFigure.spec.cy.tsx` (3)
- `src/app/case-studies/_components/CaseSectionHeading.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseStatusMark.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseStudiesLead.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseStudiesLeadBody.spec.cy.tsx` (2)
- `src/app/case-studies/_components/CaseStudyBody.spec.cy.tsx` (2)
- `src/app/case-studies/_components/CaseStudyEntry.spec.cy.tsx` (2)
- `src/app/case-studies/_components/CaseStudyGroup.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseStudyOutro.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseStudyProjectLink.spec.cy.tsx` (1)
- `src/app/case-studies/_components/CaseTitleBlock.spec.cy.tsx` (2)
- `src/app/case-studies/_components/CaseWip.spec.cy.tsx` (1)
- `src/app/case-studies/_components/ChapterNav.spec.cy.tsx` (1)
- `src/app/case-studies/_components/ChapterRail.spec.cy.tsx` (2)
- `src/app/case-studies/_components/FigureLightbox.spec.cy.tsx` (1)
- `src/app/lab/adr/_components/AdrFilterBar.spec.cy.tsx` (2)
- `src/app/lab/adr/_components/AdrIndexClient.spec.cy.tsx` (1)
- `src/app/lab/adr/_components/AdrRegisterHeader.spec.cy.tsx` (1)
- `src/app/lab/adr/_components/AdrRegisterTable.spec.cy.tsx` (2)
- `src/app/lab/adr/_components/InsightCalloutStrip.spec.cy.tsx` (1)
- `src/app/lab/design-system/_components/ColorSwatch.spec.cy.tsx` (3)
- `src/app/lab/design-system/_components/NamedRuleCard.spec.cy.tsx` (3)
- `src/app/lab/design-system/_components/TypeSpecimen.spec.cy.tsx` (3)
- `src/app/lab/design-system/atoms/_components/FilterInputDemo.spec.cy.tsx` (2)
- `src/app/lab/design-system/molecules/_components/MoleculeFrame.spec.cy.tsx` (1)
- `src/app/lab/design-system/molecules/_components/PropsTable.spec.cy.tsx` (1)
- `src/app/lab/design-system/molecules/_components/TagFilterDrawerDemo.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ArtefactsBlock.spec.cy.tsx` (2)
- `src/app/projects/[slug]/_components/CaseStudiesBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ClassificationHeader.spec.cy.tsx` (2)
- `src/app/projects/[slug]/_components/ExternalAnchor.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ExternalLinksBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/GalleryBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/HighlightsBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ProjectNarrative.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ProjectNav.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ProjectTitle.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/PublicationsBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/RepositoryBlock.spec.cy.tsx` (2)
- `src/app/projects/[slug]/_components/ResourceAnnotationBar.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/ResourceBlockSection.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/RestrictedBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/SlidesBlock.spec.cy.tsx` (1)
- `src/app/projects/[slug]/_components/SpecimenIllustration.spec.cy.tsx` (2)
- `src/app/projects/[slug]/_components/TaxonomyPanel.spec.cy.tsx` (2)
- `src/app/publications/_components/PublicationHeader.spec.cy.tsx` (1)
- `src/app/publications/_components/PublicationMainClient.spec.cy.tsx` (1)
- `src/app/publications/_components/PublicationSearchBar.spec.cy.tsx` (1)
- `src/components/case-studies/Aside.spec.cy.tsx` (1)
- `src/components/case-studies/CaseStudyMarker.spec.cy.tsx` (1)
- `src/components/case-studies/ChapterList.spec.cy.tsx` (1)
- `src/components/case-studies/ReadingGuide.spec.cy.tsx` (1)
- `src/components/ui/Badge.spec.cy.tsx` (1)
- `src/components/ui/Breadcrumb.spec.cy.tsx` (1)
- `src/components/ui/Button.spec.cy.tsx` (4)
- `src/components/ui/Checkbox.spec.cy.tsx` (3)
- `src/components/ui/Collapsible.spec.cy.tsx` (2)
- `src/components/ui/ConstructionPanel.spec.cy.tsx` (3)
- `src/components/ui/Dialog.spec.cy.tsx` (1)
- `src/components/ui/Field.spec.cy.tsx` (3)
- `src/components/ui/Fieldset.spec.cy.tsx` (2)
- `src/components/ui/FilterInput.spec.cy.tsx` (2)
- `src/components/ui/Menu.spec.cy.tsx` (1)
- `src/components/ui/NavItem.spec.cy.tsx` (1)
- `src/components/ui/NavLink.spec.cy.tsx` (4)
- `src/components/ui/PeriodRuler.spec.cy.tsx` (3)
- `src/components/ui/PeriodStrip.spec.cy.tsx` (2)
- `src/components/ui/Popover.spec.cy.tsx` (1)
- `src/components/ui/Radio.spec.cy.tsx` (3)
- `src/components/ui/SectionLabel.spec.cy.tsx` (3)
- `src/components/ui/SegmentedControl.spec.cy.tsx` (5)
- `src/components/ui/SkipNav.spec.cy.tsx` (1)
- `src/components/ui/Switch.spec.cy.tsx` (3)
- `src/components/ui/Tag.spec.cy.tsx` (1)
- `src/components/ui/TagFilterDrawer.spec.cy.tsx` (4)

## Acceptance

- Survey script reports zero assertion-free `it()` blocks.
- Every touched spec still passes; no assertion added only to satisfy the rule.
- SonarCloud shows no S2699 issue on the PR.

## Answer

Resolved by the sweep (branch `test/cypress-assertion-sweep`), in seven batches: the e2e specs, the homepage components, the case-study route components, the lab components, the project page components, the publication and shared case-study components, and the ui atoms and molecules. Every axe-only test now asserts the state it runs on before `cy.checkA11y()`; the e2e route specs share one `itHasNoAxeViolations()` helper in `cypress/support/route-checks.ts`. The three placeholder specs (`IdentityBlock`, `AdrRegisterHeader`, `InsightCalloutStrip`) and the `pr-snapshots` "skipped" test are gone; the e2e describes carry the coverage. Four component render tests that used a bare `cy.contains(...)` now end in `.should('be.visible')`. The tests that assert through a helper (`page-shell`, `reading-preference`, `CareerArc.responsive`, `ReadingPreferenceApplier`) were already compliant and are unchanged.

The survey script now counts a call to a helper named `expectX()` or `assertX()` as an assertion and no longer counts `.then(`. It reports zero assertion-free `it()` blocks in 101 spec files. The file list above is the baseline from before the sweep.

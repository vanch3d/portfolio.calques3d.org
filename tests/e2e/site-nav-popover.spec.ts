import { test, expect, type Page } from '@playwright/test'

/**
 * Site nav popover on the home page, with real pointer and keyboard input.
 *
 * The home-page bar is fixed and slides away when the page scrolls back above 30% of the hero. Its popovers
 * are portalled out of the bar, so they must close with it, and a trigger that a mouse click left focused
 * must not keep the bar up (the bar reveals on keyboard focus only, :focus-visible).
 *
 * Deliberate exception to smoke.spec.ts's scope (page composition, no cross-page flows): Cypress's synthetic
 * events cannot tell pointer focus from keyboard focus, and the navigation case needs a real client-side
 * route change, so these run here. Waits poll the state instead of sleeping, for a cold deployed preview.
 */

test.use({ viewport: { width: 1280, height: 800 } })

const trigger = (page: Page) => page.getByRole('button', { name: 'Reading and shortcuts' })
const popover = (page: Page) => page.getByRole('dialog', { name: 'Reading and shortcuts' })
const barTop = (page: Page) =>
  page.evaluate(() => Math.round(document.getElementById('site-nav')!.getBoundingClientRect().top))

const expectBarShown = (page: Page) => expect.poll(() => barTop(page)).toBe(0)
const expectBarHidden = (page: Page) => expect.poll(() => barTop(page)).toBeLessThan(0)

/** A click before React hydrates the trigger does nothing: wait for the props React attaches to it. */
async function waitForHydration(page: Page) {
  await page.waitForFunction(() => {
    const button = document.querySelector('button[aria-label="Reading and shortcuts"]')
    return !!button && Object.keys(button).some((key) => key.startsWith('__reactProps'))
  })
}

async function scrollBy(page: Page, deltaY: number) {
  await page.mouse.move(640, 400)
  await page.mouse.wheel(0, deltaY)
}

async function revealBarAndOpenPopover(page: Page) {
  await scrollBy(page, 500)
  await expectBarShown(page)
  await trigger(page).click()
  await expect(popover(page)).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await waitForHydration(page)
})

test('scrolling back up closes the popover and hides the bar', async ({ page }) => {
  await revealBarAndOpenPopover(page)
  await scrollBy(page, -900)
  await expect(popover(page)).toHaveCount(0)
  await expectBarHidden(page)
})

test('the bar still hides after the popover was closed by a click outside', async ({ page }) => {
  await revealBarAndOpenPopover(page)
  await page.mouse.click(200, 600)
  await expect(popover(page)).toHaveCount(0)
  await scrollBy(page, -900)
  await expectBarHidden(page)
})

test('the popover closes with the bar while the pointer rests on the trigger', async ({ page }) => {
  await revealBarAndOpenPopover(page)
  const box = (await trigger(page).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, -900)
  await expect(popover(page)).toHaveCount(0)
  await expectBarHidden(page)
})

test('the popover still closes with the bar after navigating away and back', async ({ page }) => {
  await scrollBy(page, 500)
  await expectBarShown(page)
  await page.getByRole('link', { name: 'Research' }).first().click()
  await page.waitForURL('**/research')
  await page
    .getByRole('link', { name: /Nicolas Van Labeke/ })
    .first()
    .click()
  await page.waitForURL((url) => url.pathname === '/')
  await waitForHydration(page)
  await revealBarAndOpenPopover(page)
  await scrollBy(page, -900)
  await expect(popover(page)).toHaveCount(0)
  await expectBarHidden(page)
})

test('a keyboard user can open the popover from the hidden bar', async ({ page }) => {
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    if (await trigger(page).evaluate((el) => el === document.activeElement)) break
  }
  await page.keyboard.press('Enter')
  await expect(popover(page)).toBeVisible()
})

test('keyboard focus still reveals the hidden bar', async ({ page }) => {
  await expectBarHidden(page)
  await page.keyboard.press('Tab') // skip link
  await page.keyboard.press('Tab') // the site name, inside the bar
  await expectBarShown(page)
})

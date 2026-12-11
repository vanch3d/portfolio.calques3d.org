import { test, expect, type Page } from '@playwright/test'

/**
 * Site nav popover on the home page, with real pointer and keyboard input.
 *
 * The home-page bar is fixed and slides away when the page scrolls back above 30% of the hero. Its popovers
 * are portalled out of the bar, so they must close with it, and a trigger that a mouse click left focused
 * must not keep the bar up (the bar reveals on keyboard focus only, :focus-visible). Cypress's synthetic
 * events cannot tell pointer focus from keyboard focus, so these run here.
 */

test.use({ viewport: { width: 1280, height: 800 } })

const trigger = (page: Page) => page.getByRole('button', { name: 'Reading and shortcuts' })
const popover = (page: Page) => page.getByRole('dialog', { name: 'Reading and shortcuts' })
const barTop = (page: Page) =>
  page.evaluate(() => Math.round(document.getElementById('site-nav')!.getBoundingClientRect().top))

async function scrollBy(page: Page, deltaY: number) {
  await page.mouse.move(640, 400)
  await page.mouse.wheel(0, deltaY)
  await page.waitForTimeout(900) // scroll handlers, then the bar's 0.55 s slide
}

async function revealBarAndOpenPopover(page: Page) {
  await scrollBy(page, 500)
  expect(await barTop(page)).toBe(0)
  await trigger(page).click()
  await expect(popover(page)).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500) // hydration: a click before it does nothing
})

test('scrolling back up closes the popover and hides the bar', async ({ page }) => {
  await revealBarAndOpenPopover(page)
  await scrollBy(page, -900)
  await expect(popover(page)).toHaveCount(0)
  expect(await barTop(page)).toBeLessThan(0)
})

test('the bar still hides after the popover was closed by a click outside', async ({ page }) => {
  await revealBarAndOpenPopover(page)
  await page.mouse.click(200, 600)
  await expect(popover(page)).toHaveCount(0)
  await scrollBy(page, -900)
  expect(await barTop(page)).toBeLessThan(0)
})

test('the popover closes with the bar while the pointer rests on the trigger', async ({ page }) => {
  await revealBarAndOpenPopover(page)
  const box = (await trigger(page).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, -900)
  await page.waitForTimeout(900)
  await expect(popover(page)).toHaveCount(0)
  expect(await barTop(page)).toBeLessThan(0)
})

test('the popover still closes with the bar after navigating away and back', async ({ page }) => {
  await scrollBy(page, 500)
  await page.getByRole('link', { name: 'Research' }).first().click()
  await page.waitForURL('**/research')
  await page
    .getByRole('link', { name: /Nicolas Van Labeke/ })
    .first()
    .click()
  await page.waitForURL((url) => url.pathname === '/')
  await page.waitForTimeout(1500)
  await revealBarAndOpenPopover(page)
  await scrollBy(page, -900)
  await expect(popover(page)).toHaveCount(0)
  expect(await barTop(page)).toBeLessThan(0)
})

test('keyboard focus still reveals the hidden bar', async ({ page }) => {
  expect(await barTop(page)).toBeLessThan(0)
  await page.keyboard.press('Tab') // skip link
  await page.keyboard.press('Tab') // the site name, inside the bar
  await page.waitForTimeout(900)
  expect(await barTop(page)).toBe(0)
})

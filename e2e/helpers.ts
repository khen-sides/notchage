import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export const NOTCH = '.notch'

// Where the minimized pill sits (96x26 in notch units, flush with the top of the notch, centered).
export async function pillPoint(page: Page) {
  const box = await page.getByTestId('overlay').boundingBox()
  if (!box) throw new Error('the notch overlay is not on the page')
  const k = box.width / 300 // the overlay is drawn larger in the recording
  return { x: box.x + box.width / 2, y: box.y + 13 * k }
}

export async function glide(page: Page, x: number, y: number, steps = 24) {
  await page.mouse.move(x, y, { steps })
}

// Rest the pointer on the pill, as a user would, and wait for the notch to open.
export async function openNotch(page: Page) {
  const { x, y } = await pillPoint(page)
  await glide(page, x, y)
  await expect(page.locator(NOTCH)).toHaveAttribute('data-open', 'true')
  // the rings slide to the corners; wait until they stop moving
  await page.waitForTimeout(300)
}

export async function leaveNotch(page: Page) {
  // well clear of the notch, whatever panel is open (the details panel is the tallest)
  await glide(page, 200, 440)
  await expect(page.locator(NOTCH)).toHaveAttribute('data-open', 'false')
}

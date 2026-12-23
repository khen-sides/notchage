import fs from 'node:fs'

import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { NOTCH, glide, leaveNotch, openNotch, pillPoint } from './helpers'

const say = (page: Page, text: string) => page.evaluate((t) => window.__demo?.caption(t), text)
const pause = (page: Page, ms: number) => page.waitForTimeout(ms)

// Records /demo in a real Chromium window (see playwright.demo.config.ts). Every step is also asserted,
// so a recording can never show something the interface does not actually do.
test('record the notch demo', async ({ page }) => {
  await page.goto('/demo')
  await expect(page.getByTestId('overlay')).toBeVisible()
  await glide(page, 220, 330, 1)

  await say(page, 'Notchage: a notch for your AI coding agents.')
  await pause(page, 2600)

  await say(page, 'Minimized, it is a 96 px pill. Tabs under it still work.')
  const pill = await pillPoint(page)
  await glide(page, pill.x - 140, pill.y, 30)
  // one quick move onto the pill and an immediate click: too brief to count as a rest, so it passes through to the tab
  await page.mouse.move(pill.x, pill.y)
  await page.mouse.click(pill.x, pill.y)
  await expect(page.getByRole('tab', { name: 'Inbox' })).toHaveAttribute('aria-selected', 'true')
  await glide(page, pill.x - 320, 200, 20)
  await pause(page, 1800)

  await say(page, 'Rest the pointer on it and it opens.')
  await openNotch(page)
  await pause(page, 2600)
  await say(page, 'Both limits, when they reset, and every session.')
  await pause(page, 2600)

  await say(page, 'Start a session in a terminal and it shows up.')
  await page.getByRole('button', { name: 'Start a Claude session' }).click()
  await expect(page.locator('.status-slot')).toContainText('1')
  await pause(page, 1600)
  await say(page, 'Minimized, the logo animates and a count shows how many agents are working.')
  await pause(page, 3200)

  await say(page, 'Codex and OpenCode sessions join the same list.')
  await page.getByRole('button', { name: 'Start a Codex session' }).click()
  await pause(page, 1200)
  await openNotch(page)
  await expect(page.getByRole('listitem').filter({ hasText: 'billing-service' })).toBeVisible()
  await pause(page, 3200)

  await say(page, 'When a session finishes: a chime, the name spoken aloud, a green label. (Sound is off in the browser.)')
  await page.getByRole('button', { name: 'Finish a session' }).click()
  await pause(page, 600)
  await openNotch(page)
  await expect(page.locator('.done-label')).toContainText('done')
  await pause(page, 3400)

  await say(page, 'Click a ring for every limit, your plan, and Codex too.')
  await page.locator('.ring-slot-l').click()
  await expect(page.getByText('Claude · Team')).toBeVisible()
  await pause(page, 3800)

  await leaveNotch(page)
  await say(page, 'Settings are in the notch: pick a side, a display mode, which agent the rings follow.')
  await openNotch(page)
  await page.getByRole('button', { name: 'Settings' }).click()
  await pause(page, 2400)
  await page.getByRole('group', { name: 'Where on the screen' }).getByRole('button', { name: 'Right' }).click()
  await pause(page, 1800)
  await say(page, 'The logo and the rings follow the agent you pick.')
  await page.getByRole('group', { name: 'The two circles show' }).getByRole('button', { name: 'Codex limits' }).click()
  await expect(page.locator('svg.codex-logo')).toBeVisible()
  await pause(page, 3200)
  await page.getByRole('group', { name: 'Where on the screen' }).getByRole('button', { name: 'Center' }).click()
  await pause(page, 1800)

  await say(page, 'Notchage. Claude Code, Codex and OpenCode in one notch, on Windows.')
  await pause(page, 3200)
  await glide(page, 300, 300, 12)
  await pause(page, 600)
  await expect(page.locator(NOTCH)).toBeAttached()

  fs.mkdirSync('public', { recursive: true })
  await page.close()
  await page.video()?.saveAs('public/demo.webm')
})

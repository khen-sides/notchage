import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { NOTCH, glide, leaveNotch, openNotch, pillPoint } from './helpers'

test.describe('notch demo (/demo)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demo')
    await expect(page.getByTestId('overlay')).toBeVisible()
  })

  test('starts minimized: rings hidden, nothing open', async ({ page }) => {
    await expect(page.locator(NOTCH)).toHaveAttribute('data-open', 'false')
    await expect(page.locator('.ring-slot-l')).toHaveCSS('opacity', '0')
  })

  test('resting on the pill opens it, leaving closes it', async ({ page }) => {
    await openNotch(page)
    await expect(page.locator('.ring-slot-l')).toHaveCSS('opacity', '1')
    await expect(page.getByText('docs-site-4')).toBeVisible()
    await leaveNotch(page)
  })

  test('a quick pass over the pill does not open it', async ({ page }) => {
    const { x, y } = await pillPoint(page)
    await glide(page, x - 200, y, 2)
    await glide(page, x + 200, y, 12)
    await page.waitForTimeout(600)
    await expect(page.locator(NOTCH)).toHaveAttribute('data-open', 'false')
  })

  test('the minimized pill never blocks the tab under it', async ({ page }) => {
    const { x, y } = await pillPoint(page)
    await page.mouse.click(x, y)
    // Inbox is the middle tab, directly under the pill
    await expect(page.getByRole('tab', { name: 'Inbox' })).toHaveAttribute('aria-selected', 'true')
  })

  test('an ended session is remembered as closed and clicking it resumes it', async ({ page }) => {
    await openNotch(page)
    await page.evaluate(() => (window.__demo as unknown as { endSession: () => void }).endSession())
    const closed = page.getByRole('button', { name: /docs-site-4 closed/ })
    await expect(closed).toBeVisible()

    await closed.click()
    await expect(page.getByText('Opening the session in a new terminal')).toBeVisible()
    await expect(page.getByText('docs-site-4')).toHaveCount(0)
  })

  test('a closed session can be forgotten with the x', async ({ page }) => {
    await openNotch(page)
    await page.evaluate(() => (window.__demo as unknown as { endSession: () => void }).endSession())
    await page.getByRole('button', { name: 'Forget docs-site-4' }).click()
    await expect(page.getByText('docs-site-4')).toHaveCount(0)
  })

  test('a session starts, shows a busy count, then finishes with a done label', async ({ page }) => {
    await page.getByRole('button', { name: 'Start a Claude session' }).click()
    await expect(page.locator('.status-slot')).toContainText('1')
    await openNotch(page)
    // The buddy names the session too, so look in the session list.
    await expect(page.getByRole('listitem').filter({ hasText: 'api-server-12' })).toBeVisible()
    await expect(page.getByText('working')).toBeVisible()
    await expect(page.locator('.buddy')).toContainText('api-server-12 is on it')

    await page.getByRole('button', { name: 'Finish a session' }).click()
    await openNotch(page)
    await expect(page.locator('.done-label')).toContainText('api-server-12 done')
    await expect(page.getByText('working')).toHaveCount(0)
  })

  test('clicking a ring shows every limit for both agents', async ({ page }) => {
    await openNotch(page)
    await page.locator('.ring-slot-l').click()
    await expect(page.getByText('Claude · Team')).toBeVisible()
    await expect(page.getByText('5-hour session').first()).toBeVisible()
    await expect(page.getByText('Codex · Plus')).toBeVisible()
  })

  test('settings: position, display mode and the agent the rings follow', async ({ page }) => {
    await openNotch(page)
    await page.getByRole('button', { name: 'Settings' }).click()

    await page.getByRole('group', { name: 'Where on the screen' }).getByRole('button', { name: 'Right' }).click()
    const stage = await page.getByTestId('stage').boundingBox()
    const overlay = await page.getByTestId('overlay').boundingBox()
    expect(stage && overlay && Math.abs(stage.x + stage.width - 16 - (overlay.x + overlay.width))).toBeLessThan(2)

    await page.getByRole('group', { name: 'How it shows' }).getByRole('button', { name: 'Always open' }).click()
    await expect(page.locator(NOTCH)).toHaveAttribute('data-open', 'true')
    // "Always open" stays open even with the pointer well away from it
    await glide(page, 300, 300)
    await page.waitForTimeout(700)
    await expect(page.locator(NOTCH)).toHaveAttribute('data-open', 'true')

    await page.getByRole('group', { name: 'The two circles show' }).getByRole('button', { name: 'Codex limits' }).click()
    await expect(page.locator('svg.codex-logo')).toBeVisible()
    await expect(page.locator('svg.claude-logo')).toHaveCount(0)
  })

  test('turning an agent off hides its sessions', async ({ page }) => {
    await page.getByRole('button', { name: 'Start a Codex session' }).click()
    await openNotch(page)
    await expect(page.getByRole('listitem').filter({ hasText: 'billing-service' })).toBeVisible()
    await page.getByRole('button', { name: 'Settings' }).click()
    await page.getByRole('tab', { name: 'Sessions' }).click()
    await page.getByRole('group', { name: 'AI apps to watch' }).getByRole('button', { name: 'Codex' }).click()
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page.getByText('billing-service')).toHaveCount(0)
  })

  test('the focus timer starts, counts down in the notch, and stops', async ({ page }) => {
    await openNotch(page)
    await page.getByRole('button', { name: 'Focus timer' }).click()
    await page.getByRole('group', { name: 'Focus length' }).getByRole('button', { name: /25/ }).click()
    await expect(page.getByText('Focusing')).toBeVisible()
    await expect(page.locator('.status-slot')).toContainText(/2[45]:\d\d/)
    await page.getByRole('button', { name: 'Stop' }).click()
    await expect(page.getByText('Focusing')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Focus timer' })).toBeVisible()
  })
})

test.describe('landing page (/)', () => {
  test('has the hero, the screens and a working command palette', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Your coding agents, in a notch.')
    await expect(page.getByTestId('overlay')).toBeVisible()
    await expect(page.locator('#tour .frame')).toHaveCount(4)

    await page.keyboard.press('Control+k')
    const palette = page.getByRole('dialog', { name: 'Command palette' })
    await expect(palette).toBeVisible()
    await page.getByLabel('Search commands').fill('three agents')
    await page.keyboard.press('Enter')
    await expect(palette).toBeHidden()
    await expect(page).toHaveURL(/#agents$/)
  })

  test('has a browser tab icon and a home-screen icon that really load', async ({ page, request }) => {
    for (const path of ['/', '/privacy']) {
      await page.goto(path)
      for (const rel of ['icon', 'apple-touch-icon']) {
        const href = await page.locator(`link[rel="${rel}"]`).first().getAttribute('href')
        expect(href, `${path} should declare a ${rel}`).toBeTruthy()
        const response = await request.get(new URL(href!, page.url()).toString())
        expect(response.status(), `${rel} on ${path}`).toBe(200)
        expect(response.headers()['content-type']).toBe('image/png')
      }
    }
  })

  test('has a privacy policy, linked from the footer, that says what is sent', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click()
    await expect(page).toHaveURL(/\/privacy$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy')
    await expect(page.getByText('api.anthropic.com')).toBeVisible()
    await expect(page.getByText('Nothing goes to the developer.')).toBeVisible()
  })

  test('the install, good-to-know and usage-internals sections are gone', async ({ page }) => {
    await page.goto('/')
    for (const id of ['#install', '#good-to-know', '#numbers']) await expect(page.locator(id)).toHaveCount(0)
    for (const name of ['Install it', 'Good to know', 'Usage numbers without API calls']) {
      await expect(page.getByRole('heading', { name })).toHaveCount(0)
    }
  })

  // How bright a computed colour is, 0-255, read back through a canvas so any colour syntax works.
  const brightness = (page: Page, selector: string, property: 'backgroundColor' | 'color') =>
    page.evaluate(
      ([sel, prop]) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = getComputedStyle(document.querySelector(sel)!)[prop as 'backgroundColor' | 'color']
        ctx.fillRect(0, 0, 1, 1)
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
        return (r + g + b) / 3
      },
      [selector, property] as const,
    )

  test('follows the system colour scheme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    expect(await brightness(page, 'body', 'backgroundColor')).toBeGreaterThan(235)
    expect(await brightness(page, 'h1', 'color')).toBeLessThan(80)

    await page.emulateMedia({ colorScheme: 'dark' })
    expect(await brightness(page, 'body', 'backgroundColor')).toBeLessThan(40)
    expect(await brightness(page, 'h1', 'color')).toBeGreaterThan(200)
    // text on the filled accent button stays dark enough to read in dark mode
    expect(await brightness(page, 'a.btn-primary', 'color')).toBeLessThan(60)
  })

  test('the download button serves the installer that was built', async ({ page, request }) => {
    const latestFile = path.join('public', 'downloads', 'latest.json')
    test.skip(!fs.existsSync(latestFile), 'no installer built yet: run npm run release')
    const latest = JSON.parse(fs.readFileSync(latestFile, 'utf8'))
    const expectedHref = latest.url ?? `/downloads/${latest.file}`

    await page.goto('/')
    const link = page.getByRole('link', { name: 'Download for Windows' }).first()
    await expect(link).toHaveAttribute('href', expectedHref)
    // the nav carries a Download link to the same file, and the SmartScreen note sits next to the hero button
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Download' })).toHaveAttribute('href', expectedHref)
    await expect(page.getByText('Windows SmartScreen will warn')).toBeVisible()
    await page.getByText('Verify the download').click()
    await expect(page.getByText(latest.sha256)).toBeVisible()

    if (latest.url) {
      // Hosted elsewhere: the link must really answer, with a file of the size the manifest promises. This is the check
      // that would have caught a download link that 404s once the site is deployed.
      const head = await request.fetch(latest.url, { method: 'HEAD' })
      expect(head.status(), `${latest.url} should be downloadable`).toBe(200)
      expect(Number(head.headers()['content-length'])).toBe(latest.bytes)
      return
    }

    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    expect(download.suggestedFilename()).toBe(latest.file)
    const saved = await download.path()
    expect(fs.statSync(saved).size).toBe(latest.bytes)
    expect(crypto.createHash('sha256').update(fs.readFileSync(saved)).digest('hex')).toBe(latest.sha256)
  })

  for (const width of [320, 375, 414, 768]) {
    test(`does not scroll sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await expect(page.getByTestId('overlay')).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
})

test.describe('electron window (/notch)', () => {
  test('is transparent and renders the notch without the landing page', async ({ page }) => {
    await page.goto('/notch')
    await expect(page.locator(NOTCH)).toBeAttached()
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0)
  })
})

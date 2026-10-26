// Captures the Microsoft Store screenshots (1920x1080) from the /demo page of the exported site.
// They show the real notch interface on sample data, never a real account. Run `npm run build` first.
// Usage: node scripts/make-store-screenshots.js
const fs = require('fs')
const path = require('path')
const { chromium } = require('@playwright/test')
const { createStaticServer } = require('../electron/static-server')

const OUT = path.join('store', 'screenshots')
const NOTCH = '.notch'

async function main() {
  const server = createStaticServer(path.join(__dirname, '..', 'out'))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`

  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch()
  // 1200 x 675 css pixels at 1.6x is exactly 1920 x 1080
  const page = await browser.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 1.6, colorScheme: 'light' })
  await page.goto(`${base}/demo`)
  await page.getByTestId('overlay').waitFor()
  // The demo's own buttons and pointer are not part of the app, so they stay out of the Store screenshots.
  // The sessions are started through the demo's API instead.
  await page.addStyleTag({ content: '.demo-controls, .demo-cursor { display: none !important } .demo[data-variant="recording"] .demo-stage { height: 627px !important }' })

  const caption = (text) => page.evaluate((t) => window.__demo.caption(t), text)
  const demo = (call) => page.evaluate((c) => window.__demo[c.method](...c.args), call)
  const shot = async (name) => {
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(OUT, `${name}.png`) })
    console.log(`wrote ${path.join(OUT, `${name}.png`)}`)
  }
  const pill = async () => {
    const box = await page.getByTestId('overlay').boundingBox()
    return { x: box.x + box.width / 2, y: box.y + (13 * box.width) / 300 }
  }
  const open = async () => {
    const p = await pill()
    await page.mouse.move(p.x, p.y, { steps: 12 })
    await page.waitForFunction((sel) => document.querySelector(sel)?.dataset.open === 'true', NOTCH)
    await page.waitForTimeout(350)
  }
  const leave = async () => {
    await page.mouse.move(200, 440, { steps: 12 })
    await page.waitForFunction((sel) => document.querySelector(sel)?.dataset.open === 'false', NOTCH)
  }

  await page.mouse.move(200, 440)
  await caption('Minimized, it is a small pill that never blocks your tabs.')
  await shot('01-minimized')

  await demo({ method: 'startSession', args: ['claude'] })
  await demo({ method: 'startSession', args: ['codex'] })
  await open()
  await caption('Usage limits and every running agent session, in one place.')
  await shot('02-usage-and-sessions')

  await page.locator('.ring-slot-l').dblclick()
  await caption('Double-click a ring for every limit and your plan.')
  await shot('03-details')

  await leave()
  await open()
  await page.getByRole('button', { name: '⚙ Settings' }).click()
  await caption('Choose where it sits, when it shows, and which agents to watch.')
  await shot('04-settings')

  await leave()
  await demo({ method: 'finishSession', args: [] })
  await open()
  await caption('See and hear when a session finishes.')
  await shot('05-done')

  await browser.close()
  server.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

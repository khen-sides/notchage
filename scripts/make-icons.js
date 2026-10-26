// Draws the Notchage icon once as SVG and renders every size the installer, the MSIX package and the Store listing need.
// Original artwork: a cobalt square, a dark notch hanging from the top edge, and a usage ring. No one's logo is used.
// Usage: node scripts/make-icons.js
const fs = require('fs')
const path = require('path')
const { chromium } = require('@playwright/test')

const COBALT = '#2e6cf0'
const INK = '#0b0d12'
const TRACK = '#ffffff40'
const RING = '#f6f9ff'

// A 1024 x 1024 mark. `rounded` gives the app-icon squircle; the Store box art puts it on a solid plate instead.
const mark = (rounded = true) => `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="100%" height="100%">
    <clipPath id="shape"><rect width="1024" height="1024" rx="${rounded ? 224 : 0}"/></clipPath>
    <g clip-path="url(#shape)">
      <rect width="1024" height="1024" fill="${COBALT}"/>
      <path d="M272 0H752V232A120 120 0 0 1 632 352H392A120 120 0 0 1 272 232Z" fill="${INK}"/>
      <circle cx="512" cy="676" r="176" fill="none" stroke="${TRACK}" stroke-width="60"/>
      <circle cx="512" cy="676" r="176" fill="none" stroke="${RING}" stroke-width="60" stroke-linecap="round"
        stroke-dasharray="${(2 * Math.PI * 176 * 0.7).toFixed(1)} ${(2 * Math.PI * 176).toFixed(1)}" transform="rotate(-90 512 676)"/>
    </g>
  </svg>`

// width, height, what to draw, background colour for opaque art (null = transparent)
const OUTPUTS = [
  ['build/icon.png', 1024, 1024, 'mark', null],
  ['build/appx/StoreLogo.png', 50, 50, 'mark', null],
  ['build/appx/Square44x44Logo.png', 44, 44, 'mark', null],
  ['build/appx/Square150x150Logo.png', 150, 150, 'mark', null],
  ['build/appx/Wide310x150Logo.png', 310, 150, 'wide', null],
  ['store/art/box-art-1080.png', 1080, 1080, 'plate', INK],
  // The landing page's tab icon and home-screen icon. Next.js turns these files into <link rel="icon"> tags.
  ['app/(site)/icon.png', 512, 512, 'mark', null],
  ['app/(site)/apple-icon.png', 180, 180, 'square', null],
]

function html(kind, width, height, background) {
  const body =
    kind === 'wide'
      ? `<div style="width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center"><div style="width:${height - 16}px;height:${height - 16}px">${mark()}</div></div>`
      : kind === 'square'
        ? `<div style="width:${width}px;height:${height}px">${mark(false)}</div>`
        : kind === 'plate'
        ? `<div style="width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center"><div style="width:${Math.round(width * 0.64)}px;height:${Math.round(width * 0.64)}px">${mark()}</div></div>`
        : `<div style="width:${width}px;height:${height}px">${mark()}</div>`
  return `<!doctype html><html><body style="margin:0;background:${background ?? 'transparent'}">${body}</body></html>`
}

async function main() {
  const browser = await chromium.launch()
  for (const [file, width, height, kind, background] of OUTPUTS) {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.setContent(html(kind, width, height, background))
    fs.mkdirSync(path.dirname(file), { recursive: true })
    await page.screenshot({ path: file, omitBackground: background === null, clip: { x: 0, y: 0, width, height } })
    await page.close()
    console.log(`wrote ${file} (${width}x${height})`)
  }
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})

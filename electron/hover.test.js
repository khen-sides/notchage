const test = require('node:test')
const assert = require('node:assert')
const { inRect, collapsedRect, heldOver } = require('./hover')

const win = { x: 500, y: 0, width: 380, height: 320 }

test('minimized pill is 96x26, centered in the window, flush with the top', () => {
  assert.deepStrictEqual(collapsedRect(win), { x: 642, y: 0, width: 96, height: 26 })
})

test('inRect includes the top-left corner and excludes the far edges', () => {
  const r = collapsedRect(win)
  assert.strictEqual(inRect({ x: 642, y: 0 }, r), true)
  assert.strictEqual(inRect({ x: 737, y: 25 }, r), true)
  assert.strictEqual(inRect({ x: 738, y: 10 }, r), false)
  assert.strictEqual(inRect({ x: 700, y: 26 }, r), false)
  assert.strictEqual(inRect({ x: 520, y: 10 }, r), false)
})

test('a pointer left below a notch that just shrank still counts as over it, until it moves out', () => {
  const below = { x: 600, y: 280 }
  assert.strictEqual(heldOver(below, win, 250, 300), true)
  assert.strictEqual(heldOver({ x: 600, y: 310 }, win, 250, 300), false)
  assert.strictEqual(heldOver({ x: 600, y: 100 }, win, 250, 300), false)
  assert.strictEqual(heldOver(below, win, 250, 0), false)
})

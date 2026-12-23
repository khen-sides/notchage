const test = require('node:test')
const assert = require('node:assert')
const { startFocus, startBreak, advance } = require('./focus')

const MIN = 60 * 1000

test('a focus starts only with an offered length', () => {
  assert.deepStrictEqual(startFocus(25, 1000), { phase: 'focus', minutes: 25, endsAt: 1000 + 25 * MIN })
  assert.strictEqual(startFocus(7, 1000), null)
  assert.strictEqual(startFocus('25', 1000), null)
  assert.strictEqual(startFocus(undefined, 1000), null)
})

test('a running timer is unchanged until its end, then waits as ended', () => {
  const f = startFocus(15, 0)
  assert.strictEqual(advance(f, 15 * MIN - 1), f)
  assert.deepStrictEqual(advance(f, 15 * MIN), { phase: 'ended', from: 'focus', minutes: 15, endsAt: 15 * MIN })
  const ended = advance(f, 20 * MIN)
  assert.strictEqual(advance(ended, 99 * MIN), ended)
  assert.strictEqual(advance(null, 0), null)
})

test('a break lasts 5 minutes and remembers the focus length', () => {
  const b = startBreak({ phase: 'ended', from: 'focus', minutes: 45, endsAt: 0 }, 1000)
  assert.deepStrictEqual(b, { phase: 'break', minutes: 45, endsAt: 1000 + 5 * MIN })
  assert.strictEqual(advance(b, 1000 + 5 * MIN).from, 'break')
})

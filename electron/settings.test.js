const test = require('node:test')
const assert = require('node:assert')
const { DEFAULTS, normalize } = require('./settings')

test('empty or junk input gives the defaults', () => {
  assert.deepStrictEqual(normalize(undefined), DEFAULTS)
  assert.deepStrictEqual(normalize('nope'), DEFAULTS)
  assert.deepStrictEqual(normalize({}), DEFAULTS)
})

test('invalid values fall back per field and valid ones are kept', () => {
  const s = normalize({ display: 'sideways', position: 'right', alert: 'loud', followSessions: false, agents: { codex: false, claude: 'x' } })
  assert.strictEqual(s.display, 'minimized')
  assert.strictEqual(s.position, 'right')
  assert.strictEqual(s.alert, 'female')
  assert.strictEqual(s.followSessions, false)
  assert.deepStrictEqual(s.agents, { claude: true, codex: false, opencode: true })
})

test('the alert choice is kept, and an old sound-off setting becomes alert off', () => {
  assert.strictEqual(normalize({ alert: 'male' }).alert, 'male')
  assert.strictEqual(normalize({ alert: 'chime' }).alert, 'chime')
  assert.strictEqual(normalize({ sound: false }).alert, 'off')
  assert.strictEqual(normalize({ sound: true }).alert, 'female')
})

test('the come-back reminder is on by default and can be turned off', () => {
  assert.strictEqual(normalize({}).awayReminder, true)
  assert.strictEqual(normalize({ awayReminder: false }).awayReminder, false)
  assert.strictEqual(normalize({ awayReminder: 'no' }).awayReminder, true)
})

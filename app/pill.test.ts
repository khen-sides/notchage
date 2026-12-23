import { test } from 'node:test'
import assert from 'node:assert/strict'

import { pillLabel } from './pill.ts'

test('the pill label goes away, then done, then waiting, then a finished timer', () => {
  const ended = { phase: 'ended' as const, from: 'focus' as const, minutes: 25, endsAt: 0 }
  assert.equal(pillLabel({ away: true, open: false, done: ['a'], waiting: ['b'] })?.id, 'away')
  assert.equal(pillLabel({ open: false, done: ['a'], waiting: ['b'] })?.verb, 'done')
  assert.deepEqual(pillLabel({ open: false, done: null, waiting: ['b', 'c'] })?.name, '2 sessions')
  assert.equal(pillLabel({ open: false, done: null, waiting: ['b', 'c'] })?.verb, 'need you')
  assert.equal(pillLabel({ open: false, done: null, waiting: [], focus: ended })?.id, 'focus-done')
  // Open, the focus bar explains a finished timer instead.
  assert.equal(pillLabel({ open: true, done: null, waiting: [], focus: ended }), null)
  assert.equal(pillLabel({ open: false, done: [], waiting: [] }), null)
})

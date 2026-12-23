import { test } from 'node:test'
import assert from 'node:assert/strict'

import { buddyLine } from './buddy.ts'

const s = (name: string, status: 'busy' | 'waiting' | 'idle') => ({ id: name, agent: 'claude', name, cwd: '', status, entrypoint: 'cli', updatedAt: 0 }) as never

test('the most urgent state speaks first: away, then needs you, then done', () => {
  const sessions = [s('a', 'busy'), s('b', 'waiting')]
  assert.equal(buddyLine({ sessions, done: ['c'], away: true }).text, 'Come back to your laptop')
  const waiting = buddyLine({ sessions, done: ['c'] })
  assert.equal(waiting.text, 'b needs your OK')
  assert.match(waiting.sub, /1 other is still working/)
  assert.equal(buddyLine({ sessions: [s('a', 'busy')], done: ['c'] }).pose, 'cheer')
})

test('focus, working, idle and empty each get their own line', () => {
  assert.equal(buddyLine({ sessions: [], done: null, focus: { phase: 'focus', minutes: 25, endsAt: 1 } }).pose, 'focus')
  assert.equal(buddyLine({ sessions: [], done: null, focus: { phase: 'ended', from: 'break', minutes: 25, endsAt: 1 } }).text, 'Break is over')
  assert.equal(buddyLine({ sessions: [s('a', 'busy'), s('b', 'busy')], done: null }).text, '2 sessions on it')
  assert.equal(buddyLine({ sessions: [s('a', 'idle')], done: null }).text, 'All done for now')
  assert.equal(buddyLine({ sessions: [], done: null }).pose, 'sleep')
})

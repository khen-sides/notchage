const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { transcriptPath, readAiTitle, focusClaudeSession } = require('./focus')

function transcript(cwd, sessionId, lines) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'focus-'))
  const file = transcriptPath(sessionId, cwd, home)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, lines.join('\n') + '\n')
  return home
}

test('transcript path turns every non-alphanumeric of the folder into a dash', () => {
  const p = transcriptPath('abc', 'C:\\Users\\paler\\Desktop\\UPSKILL\\personal-website', '/h')
  assert.ok(p.endsWith(path.join('C--Users-paler-Desktop-UPSKILL-personal-website', 'abc.jsonl')))
})

test('reads the latest ai-title from the end of a transcript', () => {
  const cwd = 'C:\\work\\my app'
  const home = transcript(cwd, 's1', [
    '{"type":"ai-title","aiTitle":"Old title","sessionId":"s1"}',
    '{"type":"user","message":"hello"}',
    '{"type":"ai-title","aiTitle":"Fix \\"login\\" bug","sessionId":"s1"}',
  ])
  assert.strictEqual(readAiTitle('s1', cwd, home), 'Fix "login" bug')
})

test('a missing or title-less transcript gives an empty title, never an error', () => {
  const home = transcript('C:\\x', 's2', ['{"type":"user"}'])
  assert.strictEqual(readAiTitle('s2', 'C:\\x', home), '')
  assert.strictEqual(readAiTitle('nope', 'C:\\x', home), '')
})

test('only Claude sessions with a real process id can be revealed', async () => {
  for (const session of [undefined, { agent: 'codex', pid: 5 }, { agent: 'claude' }, { agent: 'claude', pid: -1 }, { agent: 'claude', pid: '5; calc' }]) {
    assert.deepStrictEqual(await focusClaudeSession(session), { ok: false, reason: 'unsupported' })
  }
})

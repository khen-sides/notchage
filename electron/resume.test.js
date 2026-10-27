const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { EventEmitter } = require('events')
const { openResumeTerminal } = require('./resume')

const ID = '54a0d18c-c3a0-42a5-913a-34201080fd3a'

// A stand-in for child_process.spawn that records its call and "exits" with a chosen code.
function fakeSpawn(code = 0) {
  const calls = []
  const fn = (command, args, options) => {
    calls.push({ command, args, options })
    const child = new EventEmitter()
    setImmediate(() => child.emit('exit', code))
    return child
  }
  return { fn, calls }
}

test('resume opens a new terminal with the exact command, in the session folder', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'))
  const { fn, calls } = fakeSpawn()
  assert.deepStrictEqual(await openResumeTerminal({ id: ID, cwd: folder }, { spawnFn: fn, hasWt: () => false, platform: 'win32' }), { ok: true })
  assert.strictEqual(calls.length, 1)
  assert.strictEqual(calls[0].command, 'cmd.exe')
  assert.deepStrictEqual(calls[0].args, ['/d', '/s', '/c', `start "" powershell.exe -NoExit -Command "claude --resume ${ID}"`])
  assert.strictEqual(calls[0].options.cwd, folder)
})

test('resume uses Windows Terminal when it is installed, so the shell keeps a living parent', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'))
  const { fn, calls } = fakeSpawn()
  await openResumeTerminal({ id: ID, cwd: folder }, { spawnFn: fn, hasWt: () => true, platform: 'win32' })
  assert.strictEqual(calls[0].args[3], `start "" wt.exe -d . powershell.exe -NoExit -Command "claude --resume ${ID}"`)
})

test('resume refuses an id that is not a UUID, and never starts anything', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'))
  const { fn, calls } = fakeSpawn()
  for (const id of ['', 'abc', `${ID}"; calc`, `${ID} && del`, undefined]) {
    assert.deepStrictEqual(await openResumeTerminal({ id, cwd: folder }, { spawnFn: fn }), { ok: false, reason: 'unsupported' })
  }
  assert.strictEqual(calls.length, 0)
})

test('resume says so when the session folder no longer exists, instead of failing inside the new terminal', async () => {
  const { fn, calls } = fakeSpawn()
  assert.deepStrictEqual(await openResumeTerminal({ id: ID, cwd: path.join(os.tmpdir(), 'gone-folder-xyz') }, { spawnFn: fn }), { ok: false, reason: 'folder-missing' })
  assert.strictEqual(calls.length, 0)
})

test('a launcher that fails is reported as failed', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'))
  assert.deepStrictEqual(await openResumeTerminal({ id: ID, cwd: folder }, { spawnFn: fakeSpawn(1).fn, platform: 'win32' }), { ok: false, reason: 'failed' })
})

test('on Linux resume skips terminals that are not installed and opens the first that is', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'))
  const calls = []
  const fn = (command, args, options) => {
    calls.push({ command, args, options })
    const child = new EventEmitter()
    setImmediate(() => (command === 'konsole' ? child.emit('spawn') : child.emit('error', new Error('ENOENT'))))
    return child
  }
  assert.deepStrictEqual(await openResumeTerminal({ id: ID, cwd: folder }, { spawnFn: fn, platform: 'linux' }), { ok: true })
  assert.deepStrictEqual(calls.map((c) => c.command), ['x-terminal-emulator', 'gnome-terminal', 'konsole'])
  assert.deepStrictEqual(calls[2].args.slice(0, 3), ['-e', 'sh', '-c'])
  assert.ok(calls[2].args[3].startsWith(`claude --resume ${ID};`))
  assert.strictEqual(calls[2].options.cwd, folder)
})

test('on Linux resume reports failed when no terminal is installed', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'))
  const fn = () => {
    const child = new EventEmitter()
    setImmediate(() => child.emit('error', new Error('ENOENT')))
    return child
  }
  assert.deepStrictEqual(await openResumeTerminal({ id: ID, cwd: folder }, { spawnFn: fn, platform: 'linux' }), { ok: false, reason: 'failed' })
})


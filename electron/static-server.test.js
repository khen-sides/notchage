const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { createStaticServer, resolveFile } = require('./static-server')

function site() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'))
  fs.writeFileSync(path.join(root, 'index.html'), 'home')
  fs.writeFileSync(path.join(root, 'notch.html'), 'notch')
  fs.writeFileSync(path.join(root, 'clip.webm'), '0123456789')
  return path.resolve(root)
}

test('routes resolve to index and .html files, and cannot escape the root', () => {
  const root = site()
  assert.strictEqual(resolveFile(root, '/'), path.join(root, 'index.html'))
  assert.strictEqual(resolveFile(root, '/notch'), path.join(root, 'notch.html'))
  assert.strictEqual(resolveFile(root, '/missing'), null)
  assert.strictEqual(resolveFile(root, '/../secret'), null)
  assert.strictEqual(resolveFile(root, '/..%2Fsecret'), null)
})

test('serves files and honours Range requests', async () => {
  const server = createStaticServer(site())
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    assert.strictEqual(await (await fetch(`${base}/notch`)).text(), 'notch')
    assert.strictEqual((await fetch(`${base}/nope`)).status, 404)
    const part = await fetch(`${base}/clip.webm`, { headers: { Range: 'bytes=2-5' } })
    assert.strictEqual(part.status, 206)
    assert.strictEqual(await part.text(), '2345')
    assert.strictEqual(part.headers.get('content-range'), 'bytes 2-5/10')
  } finally {
    server.close()
  }
})

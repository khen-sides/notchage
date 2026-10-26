const fs = require('fs')
const http = require('http')
const path = require('path')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
}

// Next's static export writes /notch as notch.html, so a bare route falls back to its .html file.
function resolveFile(root, urlPath) {
  const rel = decodeURIComponent(urlPath.split('?')[0])
  const file = path.resolve(root, `.${rel === '/' ? '/index.html' : rel}`)
  if (file !== root && !file.startsWith(root + path.sep)) return null
  for (const candidate of [file, `${file}.html`]) {
    try {
      if (fs.statSync(candidate).isFile()) return candidate
    } catch {
      // try the next candidate
    }
  }
  return null
}

// Loopback server for the exported site. Used by the Electron window and by the Playwright tests.
// Supports Range so the recorded demo video can seek.
function createStaticServer(root) {
  const base = path.resolve(root)
  return http.createServer((req, res) => {
    const file = resolveFile(base, req.url)
    if (!file) {
      res.writeHead(404).end()
      return
    }
    const size = fs.statSync(file).size
    const headers = { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : size - Number(range[2])
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
      if (start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end()
        return
      }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 })
      fs.createReadStream(file, { start, end }).pipe(res)
      return
    }
    res.writeHead(200, { ...headers, 'Content-Length': size })
    fs.createReadStream(file).pipe(res)
  })
}

module.exports = { createStaticServer, resolveFile }

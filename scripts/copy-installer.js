// After `electron-builder`: copy the installer into public/downloads under a stable name, with a small manifest the
// landing page reads for the version, size and SHA-256. Usage: npm run release
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const pkg = require('../package.json')

const source = path.join('dist', `Notchage-Setup-${pkg.version}.exe`)
if (!fs.existsSync(source)) {
  console.error(`${source} is missing: run \`npm run dist\` first.`)
  process.exit(1)
}

const name = 'Notchage-Setup.exe'
const outDir = path.join('public', 'downloads')
fs.mkdirSync(outDir, { recursive: true })
fs.copyFileSync(source, path.join(outDir, name))

const bytes = fs.statSync(source).size
const sha256 = crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex')
fs.writeFileSync(path.join(outDir, 'latest.json'), JSON.stringify({ file: name, version: pkg.version, bytes, sha256, builtAt: new Date().toISOString() }, null, 2))

console.log(`wrote ${path.join(outDir, name)} (${(bytes / 1048576).toFixed(1)} MB)`)
console.log(`sha256 ${sha256}`)

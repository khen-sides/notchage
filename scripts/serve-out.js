// Serves the exported site (out/) for the Playwright tests and recording. Usage: node scripts/serve-out.js [port]
const path = require('path')
const { createStaticServer } = require('../electron/static-server')

const port = Number(process.argv[2]) || 4173
createStaticServer(path.join(__dirname, '..', 'out')).listen(port, '127.0.0.1', () => console.log(`serving out/ on http://127.0.0.1:${port}`))

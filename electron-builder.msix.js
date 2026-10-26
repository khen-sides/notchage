// MSIX / AppX build for the Microsoft Store: `npm run dist:msix`.
// The three identity values come from Partner Center (the product's "Product identity" page) and are passed as
// environment variables, so nothing account-specific is committed. The Store signs the package, so no certificate is needed.
const pkg = require('./package.json')

const REQUIRED = {
  STORE_IDENTITY_NAME: 'Package/Identity/Name, for example 12345Name.Notchage',
  STORE_PUBLISHER: 'Package/Identity/Publisher, for example CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
  STORE_PUBLISHER_DISPLAY_NAME: 'Package/Properties/PublisherDisplayName, the name shown on the Store listing',
}

const missing = Object.keys(REQUIRED).filter((key) => !process.env[key])
if (missing.length) {
  throw new Error(`Missing environment variables from Partner Center (Product management > Product identity):\n${missing.map((k) => `  ${k}: ${REQUIRED[k]}`).join('\n')}`)
}

module.exports = {
  ...pkg.build,
  directories: { output: 'dist-store' },
  win: { icon: 'build/icon.png', target: [{ target: 'appx', arch: ['x64'] }] },
  appx: {
    identityName: process.env.STORE_IDENTITY_NAME,
    publisher: process.env.STORE_PUBLISHER,
    publisherDisplayName: process.env.STORE_PUBLISHER_DISPLAY_NAME,
    applicationId: 'Notchage',
    displayName: 'Notchage',
    backgroundColor: 'transparent',
    languages: ['en-US'],
    // Electron apps run as a full-trust desktop app. This is a restricted capability: Partner Center asks you to justify it.
    capabilities: ['runFullTrust'],
  },
}

# Submitting Notchage to the Microsoft Store

Partner Center, Apps and games, **New product**. The menu offers *MSIX or PWA app* and *EXE or MSI app*. Notchage can go either way. The text to paste is in [LISTING.md](LISTING.md).

## Which route

|  | MSIX (recommended) | EXE or MSI |
|---|---|---|
| Who signs it | The Store signs the package, so you need no certificate and Store installs do not get the SmartScreen warning. | You host the installer. Code signing is "highly recommended" but not required. Ours is unsigned. |
| What you upload | A `.msix`/`.appx` file built with the identity Partner Center gives you. | An HTTPS link to the installer. It must never change after you submit, so use a versioned URL. |
| Updates | Upload a new package in a new submission. | A new submission with a new versioned URL. |
| Extra work | Reserve the name first (the identity comes from it), justify the full-trust capability. | The installer must install silently (`/S` for ours), be offline and standalone, and uninstall cleanly. |
| Time | Certification can take up to about three business days. | Same. |

Use MSIX unless you want to publish before reserving the name or hosting is easier for you.

## Before either route

1. **Reserve the name** *Notchage* (New product, then the type, then *Check availability*, then *Reserve product name*). It is held for three months. If it is taken, pick another and tell me, since the name appears in a few files.
2. **Privacy policy.** Deploy the landing page and use `https://<your-site>/privacy`. Build with `NEXT_PUBLIC_CONTACT_EMAIL=you@example.com` so the policy shows a contact address.
3. **Screenshots and logo.** Already made: `store/screenshots/*.png` and `store/art/box-art-1080.png`. Regenerate with `npm run store:screenshots` and `npm run icons`.
4. **Version.** Packages are version 0.1.0. If Partner Center rejects a major version of 0, change `version` in `package.json` to `1.0.0`. I have not confirmed whether it does.

## Route A: MSIX

1. In Partner Center open the reserved product, then **Product management, Product identity**. Copy three values:
   - **Package/Identity/Name**, for example `12345KhenPaler.Notchage`
   - **Package/Identity/Publisher**, for example `CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`
   - **Package/Properties/PublisherDisplayName**
2. Build the package (PowerShell):

   ```powershell
   $env:STORE_IDENTITY_NAME = '12345KhenPaler.Notchage'
   $env:STORE_PUBLISHER = 'CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX'
   $env:STORE_PUBLISHER_DISPLAY_NAME = 'Khen Harold Paler'
   npm run dist:msix
   ```

   The package is `dist-store/Notchage 0.1.0.appx`. It is unsigned on purpose: the Store signs it. **Only upload a package built with your real identity.** A package built with a placeholder identity is rejected.
3. **Start submission** and fill in: pricing and availability (free), properties (category *Developer tools*, privacy policy URL), age ratings, **Packages** (upload the `.appx`), store listing (text from LISTING.md, screenshots, box art), and submission options (notes for certification and the *runFullTrust* justification, both in LISTING.md).
4. **Submit for certification.**

## Route B: EXE or MSI

1. Build and publish the installer at a versioned HTTPS URL that will never change, for example the release asset this project already has: `https://github.com/Khenpaler/notchage-downloads/releases/download/v0.1.0/Notchage-Setup-0.1.0.exe`. Do not use a "latest" link, because the file behind it changes.
2. Run `npm run dist`. The installer is `dist/Notchage-Setup-0.1.0.exe`.
3. In the submission, **Packages**: paste the URL, architecture x64, app type EXE, language English, and **installer parameters `/S`** (silent install is required).
4. Fill the rest from LISTING.md, including the license terms (required for this route), then submit.

## Things that can still fail certification

- **Trademarks.** The app draws the Claude Code mascot and a Codex-style cloud by eye, and its text names Claude, Codex and OpenCode. The Store's policies reject apps that use other companies' marks in a way that suggests an affiliation. The listing says "not affiliated" and the app icon is original, but the in-app mascot and cloud are the weak point. Swapping them for neutral shapes for the Store build is the safe option. I have not done this.
- **No agent installed.** Reviewers may have none. The first-launch welcome, the Ctrl+Alt+T test alert and the certification notes are there for that.
- **Unsigned EXE** (route B only) may be flagged by security scans more easily than a signed one.
- **MSIX specifics I could not test:** the package has not been run through the Windows App Certification Kit, and an unsigned package cannot be installed locally to try it. Run the kit on the real package before submitting if you have the Windows SDK.

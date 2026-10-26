---
name: release
description: Build the Notchage Windows installer and publish it as a new GitHub release, then point the landing page at it. Use after a commit that changes the app, or when the user says "release", "make a release" or "update the installer".
---

# Release Notchage

The user wants a release for every commit that changes the app, without being reminded. Run all of this yourself.

## When to release

Release after a commit that touches app code: `app/`, `components/`, `electron/`, `public/`, `build/`, `package.json` dependencies, or config that ends up in the installer.

Do **not** release for commits that only touch `README.md`, `store/`, `e2e/`, `scripts/`, `.claude/`, or for a commit whose message starts with `release:` (that is the release's own commit).

If the working tree has uncommitted app changes, say so and release only what is committed: ask the user to commit first.

## Steps

1. **Tests.** `npm test` must pass (unit tests). If it fails, stop and report; do not release. Run `npx playwright test` too when UI files changed.
2. **Version.** Bump the patch number in `package.json` (`0.2.1` becomes `0.2.2`). Use a minor bump for a visible new feature and ask before a major bump. Never reuse a version: a release tag cannot be replaced.
3. **Build and write the manifest.** In PowerShell or bash, with `<v>` the new version:
   ```bash
   INSTALLER_URL=https://github.com/Khenpaler/notchage-downloads/releases/download/v<v>/Notchage-Setup-<v>.exe npm run release
   ```
   This runs `npm run dist`, copies the installer to `public/downloads/` and rewrites `public/downloads/latest.json` (version, size, sha256, url). It takes a few minutes.
4. **Publish.** The installer goes to the public downloads-only repo, never to this one:
   ```bash
   gh release create v<v> dist/Notchage-Setup-<v>.exe --repo Khenpaler/notchage-downloads --title "Notchage <v>" --notes "<one or two plain sentences: what changed for users>"
   ```
   Write the notes from `git log` since the previous release tag's commit, in plain words a user understands.
5. **Commit the manifest.** Commit `package.json` and `public/downloads/latest.json` with the message `release: v<v>`. Do not push. The user pushes, and Netlify redeploys the landing page from `main`.
6. **Report** the release URL, the version, and that `latest.json` is committed and waiting for a push. Say plainly that the installer itself was not run or tested.

## Rules

- The installer is unsigned and the `.exe` is git-ignored (too big for git). Never commit it.
- Do not touch the Microsoft Store package: `npm run dist:msix` needs the user's Partner Center identity values and is a separate, manual submission.
- Do not publish if tests fail, the version already has a release (`gh release view v<v> --repo Khenpaler/notchage-downloads` succeeds), or the build errors.
- Do not push, and do not delete or edit older releases.

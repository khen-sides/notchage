# Notchage

A small notch pinned to the top edge of your Windows screen. It shows how much of your Claude usage limit is left, lists your running AI coding agent sessions (Claude Code, Codex, OpenCode), and plays a chime and says the session name when one finishes. Where it sits and when it shows are configurable from a settings screen inside the notch.

Built with **Next.js** (static export for the UI) and **Electron** (window, polling, sounds, installer). Personal tool: Next.js is more than it strictly needs, it was chosen on purpose.

Inspired by [Codenotch](https://github.com/vinzdg/codenotch) and [Notchy for Windows](https://notchyforwindows.com/story). The code is not copied from either.

---

## What it does

| Feature | Details |
|---|---|
| **Two usage rings** | Left ring is the 5-hour session limit, right ring is the weekly limit. The number inside is percent used. |
| **Logo + status** | The logo in the middle follows the agent the rings show: the Claude Code mascot for Claude (it marches and flaps while a session works), a cloud with a ">_" prompt for Codex (the underscore blinks while a session works). A count of busy sessions sits beside it, or the time left while a focus timer runs. |
| **Rest on it to expand** | The collapsed notch is a small 96 x 26 px pill, showing only the Claude logo, that never intercepts clicks, so browser tabs under it still work. Rest the pointer on it for about 0.35 seconds and it grows to the full notch with the rings, reset times and the list of running sessions. Move the pointer off and it collapses. |
| **Click a ring, or Usage** | Opens the full usage panel: plan, every limit with a bar and reset time, extra-usage credits, last checked time. Click Back, or move the pointer away, to close. |
| **Session list** | Every live session from the agents you watch (up to 5 shown, then "and N more"), working ones first, with "working", "needs your OK" or "ready · 5m ago". When more than one agent is running, each row gets a small agent tag. |
| **Focus timer** | Click **Focus timer** at the bottom of the expanded notch and pick 15, 25, 45 or 60 minutes. The pill shows the time left. When it ends you get a chime, a spoken reminder and a "Focus done" notice, with a button for a 5-minute break. The timer keeps the notch visible while it runs. |
| **Settings** | Click "Settings" at the bottom of the expanded notch. How it shows, where on the screen, which agent the circles show, sounds, and which sessions to follow. See [Settings](#settings). |
| **Other agents** | Codex and OpenCode sessions appear alongside Claude's. See [Other agents](#other-agents-codex-and-opencode). |
| **Done alert** | When a session goes from working to idle you get a three-tone chime, a spoken "<session name> is done", and a green "done" label for about 6 seconds. The small pill widens to show the label, as it does for "needs you". In Settings, **When an AI finishes** picks a female voice (default), a male voice, the chime only, or no sound. |
| **Auto show / rest** | The notch appears by itself when a session from any watched agent starts and rests (hides) when none are running. Can be turned off in Settings. |
| **Hide with Ctrl+Alt+H** | Hides the notch. See [Showing and hiding](#showing-and-hiding). |

---

## Install (Windows)

There is an installer. It is an Electron app packaged with `electron-builder` (NSIS).

1. Get the installer: use the **Download for Windows** button on the landing page, or build it yourself (see [Build the installer](#build-the-installer)). It is `Notchage-Setup-0.1.0.exe`, about 116 MB.
2. Double-click the installer. It installs for the current user only, with no admin prompt and no wizard.
3. **Windows SmartScreen will warn** ("Windows protected your PC") because the installer is not code-signed. Click **More info**, then **Run anyway**.
4. Launch **Notchage** from the Start menu.

After the first run you do not need a terminal or `npm start`. Changing the code means rebuilding and reinstalling.

### What the installed app adds
- **A tray icon** with *Show or hide the notch* and *Quit Notchage*. Left-click it to show or hide the notch.
- **A first-launch welcome.** If no agent is running, the notch opens for about 8 seconds so a new user can see the app started, then rests until a session starts.
- **No error without Claude.** If Claude Code is not installed or not signed in, the notch just shows no Claude numbers instead of an error.

## Install (Linux)

Notchage also runs on Linux, packaged as an AppImage (works on any distribution, no install step).

1. Build it on a Linux machine (electron-builder cannot make Linux packages from Windows): `npm install`, then `npm run dist:linux`. The file is `dist/Notchage-<version>.AppImage`.
2. `chmod +x Notchage-*.AppImage`, then run it.
3. **Resume** from the notch opens the first terminal it finds: `x-terminal-emulator`, `gnome-terminal`, `konsole`, `xfce4-terminal` or `xterm`.

Needs a desktop with a compositor (the notch is a transparent, always-on-top window). On GNOME the tray icon needs the AppIndicator extension. It reads the same `~/.claude`, `~/.codex` and `~/.local/share/opencode` folders as on Windows. To show a Linux button on the landing page, set `LINUX_INSTALLER_URL` to where the AppImage is hosted when running `npm run release`; the page then picks the Windows or Linux download from the visitor's system.

### Not included yet
- **Start at login.** It does not launch with Windows by itself. Start it from the Start menu.
- **Code signing.** Hence the SmartScreen warning.

---

## Requirements

- Windows 10 or 11.
- At least one supported agent installed: Claude Code, Codex or OpenCode. For Claude usage numbers, Claude Code must be **signed in** at least once. The notch reads that login from `%USERPROFILE%\.claude\.credentials.json`.
- Node.js 22 or newer and npm, only to run from source or build the installer.

---

## Showing and hiding

The notch follows your terminals:

- **An agent session starts** (a new terminal running `claude`, `codex` or `opencode`): the notch appears. This can be turned off in [Settings](#settings).
- **Sessions already running when the notch launches:** it appears.
- **The last session closes:** the notch hides (rests).
- **Ctrl+Alt+H:**
  - If the notch is visible, it hides it. It stays hidden until the next *new* session starts. While hidden, finished sessions still play the chime and voice, but the notch does not pop back up.
  - If the notch is hidden, it shows it and keeps it open even when no sessions are running.

The notch is a transparent window. While collapsed it is fully click-through, so it never blocks clicks on whatever is under it (for example browser tabs). It only starts catching the mouse once it has expanded. The pointer position is sampled every 100 ms, because a click-through window cannot receive hover events itself.

It still draws over the middle of a browser's tab bar. Press Ctrl+Alt+H to hide it when you want the tabs clear.

**Warning:** Ctrl+Alt+H is registered system-wide. While the notch is running it overrides Ctrl+Alt+H in every other app. To change the key, edit `TOGGLE_KEY` in `electron/main.js`, for example `'Control+Shift+H'`.

Which sessions count: every live session from the agents you watch (see [Settings](#settings)), not only ones in Windows Terminal. A Claude session from another entry point is counted too.

## Settings

Rest the pointer on the notch so it expands, then click **Settings** at the bottom. Changes apply immediately and are saved to `settings.json` in the app's user-data folder (`%APPDATA%\notchage` when run from source, `%APPDATA%\Notchage` when installed).

| Setting | Choices | What it does |
|---|---|---|
| **How it shows** | Small pill (default) | A small pill with just the logo. Rest the pointer on it and it grows to the full notch. |
| | Always open | The full notch is always open. It only catches the mouse over the visible notch, never the transparent area around it. |
| | On hover | Invisible until you rest the pointer on its spot at the top edge, then it opens. Moving away hides it again. |
| **Where on the screen** | Left / Center / Right | Pins the notch to the left corner, the middle or the right corner of the primary monitor, with a 16 px margin at the sides. The hover spot moves with it. |
| **The two circles show** | Claude limits / Codex limits | Which agent's 5-hour and weekly numbers the two rings display. |
| **Show only while an AI is running** | on / off | On: the notch appears when an agent session starts and hides when none are running. Off: it stays visible until you press Ctrl+Alt+H. |
| **When an AI finishes** | Female voice / Male voice / Chime / Silent | The done alert sound. The green "done" label still shows when silent. |
| **Remind me when I step away** | on (default) / off | After you step away from the computer, the notch widens with a "Come back to your laptop" label and a chime. Off: no reminder. It stays quiet during a focus break. |
| **Keep closed sessions to reopen** | on (default) / off | Remembers Claude sessions whose terminal was closed, so one click reopens them. |
| **AI apps to watch** | Claude, Codex, OpenCode | Which agents' sessions are listed and counted. Turning one off also stops reading its files. |

Settings that are missing or invalid in the file fall back to the defaults, so you can delete `settings.json` to reset everything.

Ctrl+Alt+H and the "follow sessions" behavior are described in [Showing and hiding](#showing-and-hiding).

## Other agents: Codex and OpenCode

The notch is no longer Claude-only. Each agent has its own reader, and all of them are local files, with no network calls and no logins read.

| | Claude Code | Codex | OpenCode |
|---|---|---|---|
| **Sessions** | `~/.claude/sessions/<pid>.json`, live processes only, real busy/idle status | `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl` written in the last 30 min | `session` table in `~/.local/share/opencode/opencode.db`, updated in the last 30 min |
| **"Working"** | The session file says `busy`, or one of its subagents is still running | The log file was written in the last 20 s | The session row was updated in the last 2 min |
| **Usage rings** | Yes (status line feed, endpoint fallback) | Yes, from the limits Codex records in its own logs | **No**: OpenCode's plan limits need its own credentials, which the notch does not read |
| **Done alert** | Yes | Yes | Yes |

How the "working to idle" done alert works is the same for all three: the session was working on one check and idle on the next.

**Honest limits:**
- **Codex was not tested against real data.** It is not installed on the machine this was built on. The readers are covered by unit tests with sample Codex log files only. If your Codex logs are laid out differently, Codex sessions or usage may not show. Everything else is unaffected.
- **Codex and OpenCode "working" are guesses from file activity**, not a real status flag. A long quiet stretch inside a turn can briefly look idle.
- **OpenCode has no process check**, so a session you closed less than 30 minutes ago still shows as idle.
- Codex's primary limit is treated as the 5-hour window and its secondary as the weekly one.
- Spoken and shown names for non-Claude sessions are prefixed with the agent, for example "Codex api".

## Test shortcut
- **Ctrl+Alt+T**: fires a fake "session done" alert (chime, voice, green label), so you can test the sound without waiting for a real session.

---

## How it works

### Usage numbers: two sources

**1. The status line feed (preferred, no API calls).** Claude Code passes its own 5-hour and weekly numbers (`rate_limits`) to a configured status line command after each reply. A tiny script, `scripts/notch-statusline-tap.js`, saves them to `%USERPROFILE%\.claude\notch-usage.json` and prints nothing, so your status line stays empty. The notch reads that file every 5 seconds. While the file is less than 30 minutes old, the usage endpoint is called only every 10 minutes, which avoids rate limits. That call still matters: the feed only sees replies in Claude Code on this PC, not use in Claude Desktop, claude.ai or on another computer, which counts against the same limits.

Set it up once:
1. Copy `scripts/notch-statusline-tap.js` to `%USERPROFILE%\.claude\notch-statusline-tap.js`.
2. Add this to `%USERPROFILE%\.claude\settings.json` (use forward slashes in the path):
   ```json
   "statusLine": { "type": "command", "command": "node \"C:/Users/<you>/.claude/notch-statusline-tap.js\"" }
   ```
   If you already have a `statusLine`, do not replace it. Make your existing script also save its stdin, or the notch falls back to source 2.
3. Send any message in Claude Code. `notch-usage.json` appears and the notch picks it up.

Notes: the file only updates when a Claude Code session is replying. It carries the 5-hour and weekly windows, but no extra-usage credits and no per-model limits. A window whose reset time has passed is dropped, as Claude Code does. Verified on a **Team** plan. The Claude Code docs say `rate_limits` is only sent for Pro and Max plans or behind a gateway, so on some plans it may be absent.

**2. The usage endpoint (fallback).**
- With no fresh feed: every 5 minutes while a session is busy, every 10 minutes when none is (the "rest" mode), the app asks Anthropic's usage endpoint: `GET https://api.anthropic.com/api/oauth/usage` with your Claude Code OAuth token. With a fresh feed: every 10 minutes. The newest reading, from either source, is shown. A window whose reset time has passed shows 0% until the next reading.
- This endpoint is **undocumented**. It is the one Claude Code's own `/usage` command uses, and it can change without notice. It is also easily rate limited, which is why the feed is preferred.
- The response is turned into the session and weekly windows, every limit, and extra-usage credits.
- The plan name (for example "Team") comes from your login file.
- A refresh also happens right after a session finishes and when you show the notch with Ctrl+Alt+H, but never more than once a minute, never while it is backing off an error, and never while the feed is fresh.

### Errors and rate limits
- If a request fails, the notch keeps the last good numbers, greys the rings, shows a small amber "!" beside the logo, and shows the error message when expanded.
- On HTTP 429 (rate limited) it waits at least 5 minutes. After other failures it waits 1 minute, then 2, 4 and so on, capped at 15 minutes.
- The last good reading is saved to disk (`usage-cache.json` in the app's user-data folder), so after a restart during a rate limit you see greyed numbers instead of dashes.
- If your login token has expired, the notch says so. It **never refreshes the token itself**. Open Claude Code and it refreshes the file.

### Sessions
- Claude Code writes one file per running session to `%USERPROFILE%\.claude\sessions\<pid>.json`, with the name, folder and a `busy` or `idle` status.
- That status is only the main conversation's: it goes idle while background subagents still work. So for an idle session the app also reads the small `agent-*.meta.json` files in the session's `subagents` folder under `~/.claude/projects`, and shows "working" until each one is marked finished. A subagent with no activity for 15 minutes is treated as stopped. Older Claude Code versions that do not mark subagents finished keep the plain status.
- The app reads those files every 5 seconds (local files only, no network). Dead processes are dropped.
- The same folder holds `.key` files. **They are secrets and are never opened.**
- "Done" means the same session changed from busy to idle, so it waits for background subagents too. A session that disappears (closed) does not count as done.
- There is no "needs permission" state: the session files only say busy or idle. Detecting permission prompts would need Claude Code hooks, which are not set up.

### Closed sessions and resuming them

If a Claude session disappears, for example because you closed its terminal by accident, the notch remembers it as a **closed** row (up to 10, for 24 hours, only conversations that had content). Click it and a new terminal opens running `claude --resume <id>` in the session's folder. The × forgets it.

- The list is kept in `closed-sessions.json` in the app's data folder. To get the conversation's title the app reads the end of its transcript file in `~/.claude/projects`.
- A session whose terminal was closed but whose `claude.exe` is still running stays in the normal list. To clean those up, end the `claude.exe` entries in Task Manager (Details tab).
- Turn it off with **Remember closed sessions** in Settings; the list is then cleared and nothing is stored.

### Sound and voice
- The chime is generated in code (two short tones), so there is no audio file.
- The spoken name uses the Windows speech voices. The female setting picks a female voice when one is installed (for example Microsoft Zira) and the male setting a male one (for example Microsoft David); otherwise the default voice is used. Trailing counters and hyphens are dropped, so `personal-website-75` is spoken as "personal website".
- To add more voices: Windows Settings, Time & language, Speech, Add voices.

---

## Run from source

```bash
cd notchage
npm install
node node_modules/electron/install.js   # only if the Electron binary did not download
npm start
```

- `npm start` builds the Next.js UI and launches Electron. Quit the old copy first, because only one instance can run at a time.
- `npm run dev` runs Next.js on port 3333 with hot reload and Electron pointed at it. The landing page is at `http://localhost:3333/` and the notch at `/notch`.
- The app serves its UI from `http://127.0.0.1:3334` on your machine only. If a dev copy and an installed copy run at once, they compete for that port. Set `NOTCH_PORT` to use another one, which is also how a test copy can run beside your real one.

## Build the installer

```bash
npm run dist
```

This runs `next build` then `electron-builder --win`. Output goes to `dist/`:

- `Notchage-Setup-0.1.0.exe`: the installer
- `win-unpacked/`: the unpacked app (run `Notchage.exe` inside it to try it without installing)

Next.js and React are dev dependencies on purpose. The UI is already exported to static files, so they are not bundled into the installer. The landing page (`out/index.*`), the demo page, the recorded video and the downloads folder are excluded too.

### Put the installer on the landing page

```bash
npm run release
```

This builds the installer, copies it to `public/downloads/Notchage-Setup.exe` with a `latest.json` (version, size, SHA-256), and rebuilds the site. The page's **Download for Windows** buttons (hero and install section) then point at `/downloads/Notchage-Setup.exe`, and the install section shows the real SHA-256. If no installer has been built, the button falls back to **Build the installer** and links to the build steps.

- A browser test downloads the file through the button and checks its size and SHA-256 against `latest.json`.
- Only `public/downloads/*.exe` is git-ignored: the installer is a build output and too big for a normal git repository. `latest.json` (version, size, SHA-256) is small, so commit it: a deploy that builds from git then still shows the right details.
- **Where the installer is hosted.** The 116 MB file is git-ignored, so a site that deploys from git has no copy of it and the link would 404. Host it somewhere public and tell the release which URL to use: `INSTALLER_URL=<url> npm run release` writes it into `latest.json` as `url`, and the buttons link there. Commit `latest.json`. This project uses a **public downloads-only repo**, `Khenpaler/notchage-downloads`, because the source repo is private and a release on a private repo is not downloadable by visitors. `NEXT_PUBLIC_INSTALLER_URL` overrides it at build time.
- **Releasing a new version:** bump `version` in `package.json`, run `npm run dist`, upload `dist/Notchage-Setup-<version>.exe` as a release of the downloads repo (`gh release create v<version> ... --repo Khenpaler/notchage-downloads`), run `INSTALLER_URL=<that asset url> npm run release`, then commit and push `latest.json`.
- The installer is **not code-signed**, so Windows SmartScreen warns on first run. The page says so next to the button.

## Tests

```bash
npm test
```

Runs the Node test runner over the usage parsing, backoff, session reading, the usage feed, hover geometry, settings, the Codex and OpenCode readers and the static file server (19 tests).

```bash
npm run build      # the browser tests run against the exported site in out/
npm run test:e2e   # Playwright, Chromium (17 tests)
```

The end-to-end tests drive the landing page and the demo in a real browser: the pill opens only after a rest and not on a quick pass, clicks reach the tab under the minimized pill, a session starts and finishes with the busy count and the done label, clicking a ring opens the details, the focus timer starts and stops, settings move the notch and swap the logo, turning an agent off hides its sessions, the Ctrl+K palette works, there is no sideways scroll at 320, 375, 414 and 768 px, and `/notch` is transparent. The Electron window itself, sounds and the real file readers on a live machine are not covered by automated tests.

---

## Landing page and demo recording

The same Next.js app also holds a landing page, so the project can be shown to people.

| Route | What it is |
|---|---|
| `/` | The landing page: a live interactive demo of the real notch, a **Download for Windows** button (with the SmartScreen note and a "Verify the download" SHA-256), four stills of the real screens, the recorded video, and the three-agent comparison. It follows the system light or dark setting. |
| `/demo` | A clean full-width stage with captions and a visible pointer. The recording is made from this page. |
| `/privacy` | The privacy policy the Microsoft Store listing links to. |
| `/notch` | What the Electron window loads. Transparent, never scrolls. |

The landing page and the Electron window are separate Next.js route groups with their own root layout, so the landing page's scrolling and background never reach the transparent notch window.

**How the demo runs the real UI in a browser.** The notch UI only reads a small `window.notch` bridge. Electron's preload provides it in the app. On the landing page, `app/(site)/_demo/mockNotch.ts` provides a stand-in with sample data that applies settings and fires the same events (state, done, expand, collapse), so the exact same React components run unchanged. The stage copies the app's pointer rules: a rest of 350 ms on the 96 x 26 pill opens it, moving off closes it, the minimized pill never blocks the tabs under it, and the notch stays open for 4 seconds after you change its side so you can follow it. Everything shown is sample data, and sound is off by default in the browser.

The stills are drawn from the same components, so they cannot drift from the app. The tab row in the stage is a plain row of labelled tabs with no address bar or window buttons: it is there to show the notch overlapping tabs, not to imitate a browser.

**Recording the video.**

```bash
npm run demo
```

This builds the site, records a scripted run of `/demo` with Playwright in a real Chromium window (1280 x 720, about 47 seconds), converts it to MP4 with ffmpeg if it is installed, writes a poster frame, and rebuilds so the landing page includes the video. The script asserts what it shows as it goes, so a recording cannot show something the interface does not do. Outputs: `public/demo.webm`, `public/demo.mp4`, `public/demo-poster.png`.

The recording has no sound. The chime and spoken name are real in the app and off in the browser demo.

**Not in the installer.** The installer only packages `/notch` and its assets. The landing page and the video are left out, so the installer stays about 120 MB.

**Hosting the landing page.** `out/` after `npm run build` is a plain static site, so any static host works. Run `npm run release` instead to include the installer behind the **Download for Windows** button (see [Put the installer on the landing page](#put-the-installer-on-the-landing-page), including the file-size limit some hosts have).

---

## Project layout

```
notchage/
├── app/
│   ├── (notch)/            # root layout for the Electron window (transparent, no scroll)
│   │   └── notch/page.tsx  # the notch, route /notch
│   ├── (site)/             # root layout for the landing page
│   │   ├── page.tsx        # route /
│   │   ├── demo/page.tsx   # route /demo (the recording stage)
│   │   ├── tokens.css      # the Cobalt colour and font tokens, nothing is written inline
│   │   ├── site.css        # landing styles and the demo stage
│   │   ├── _components/    # Hero, Tour, Watch, Agents, Numbers, Install, GoodToKnow, nav, Ctrl+K palette
│   │   └── _demo/          # mockNotch.ts (the stand-in bridge), DemoStage.tsx, StaticNotch.tsx
│   ├── notch-ui.css        # notch shape, clip-path animation, logo animations (shared by both)
│   ├── types.ts            # shared types and the window.notch bridge
│   ├── format.ts           # reset-time and "5m ago" formatting
│   └── useNotch.ts         # state, chime, voice, expand/collapse and view state
├── components/
│   ├── NotchView.tsx       # the notch, pure and prop-driven (app, demo and stills all use it)
│   ├── Notch.tsx           # NotchView wired to the window.notch bridge
│   ├── Ring.tsx            # usage ring
│   ├── AgentLogo.tsx       # picks the Claude mascot or the Codex cloud
│   ├── ClaudeLogo.tsx      # pixel Claude Code mascot (drawn by eye)
│   ├── CodexLogo.tsx       # cloud with a ">_" prompt (drawn by eye)
│   ├── StatusIndicator.tsx # logo, busy count, error "!", green done label
│   ├── UsageDetails.tsx    # 5-hour and weekly reset times
│   ├── UsagePanel.tsx      # full usage panel (click a ring or Usage)
│   ├── SessionList.tsx     # session rows with agent tags
│   ├── SettingsPanel.tsx   # the settings screen
│   ├── FocusPanel.tsx      # pick a focus length
│   ├── FocusBar.tsx        # running timer, break and "focus done" actions
│   ├── PanelHeader.tsx     # title and Back for the inner screens
│   └── Icons.tsx           # small stroke icons
├── e2e/                    # Playwright: notch.spec.ts (checks), record-demo.spec.ts (the recording)
├── scripts/                # serve-out.js, finish-demo.js, copy-installer.js, notch-statusline-tap.js
├── public/                 # demo.webm, demo.mp4, demo-poster.png (npm run demo), downloads/ (npm run release)
├── playwright.config.ts    # functional tests
├── playwright.demo.config.ts # the recording (video on)
└── electron/
    ├── main.js             # window, polling, shortcuts, show/hide logic, cache
    ├── preload.js          # safe bridge between Electron and the page
    ├── static-server.js    # loopback server for out/, with Range support (Electron and Playwright share it)
    ├── usage.js            # credentials, usage request, parsing, backoff
    ├── sessions.js         # reads ~/.claude/sessions (Claude)
    ├── agents.js           # combines every agent's sessions, display names
    ├── settings.js         # defaults, validation, load/save of settings.json
    ├── focus.js            # focus timer rules: lengths, break, when it ends
    ├── providers/          # codex.js and opencode.js readers (+ tests)
    ├── hover.js            # collapsed-pill geometry for the pointer check
    └── *.test.js
```

## Constants you can change

Most options are in the in-app [Settings](#settings) screen. These constants, at the top of `electron/main.js`, are not:

| Constant | Default | Meaning |
|---|---|---|
| `POLL_MS` | 5 min | Usage poll interval while a session is busy |
| `REST_POLL_MS` | 10 min | Usage poll interval when nothing is busy |
| `MIN_REFRESH_GAP_MS` | 1 min | Minimum gap between forced refreshes |
| `DWELL_MS` | 350 ms | How long the pointer rests on the pill before it expands |
| `LEAVE_MS` | 300 ms | How long the pointer must be off the notch before it collapses |
| `MOVE_GRACE_MS` | 4 s | After you change the position in Settings the notch jumps away from the pointer, so it stays open this long to be followed |
| `TOGGLE_KEY` | `Control+Alt+H` | Hide/show shortcut |
| `WIDTH` / `HEIGHT` | 300 / 360 | Window size. The window is exactly as wide as the notch, so nothing transparent sits beside it |
| `EDGE_MARGIN` | 16 px | Gap from the screen corner when the position is Left or Right |

---

## Security and privacy

- The OAuth token is read from `.credentials.json`, used only in the Electron main process, and sent only to `api.anthropic.com`. It is never logged and never passed to the page.
- The page runs with `contextIsolation` on and `nodeIntegration` off. It only receives usage numbers, plan name and session names through a small bridge.
- The app never writes to your Claude files. Its only file write is the usage cache in its own user-data folder.
- The `.key` files next to the session files are never read.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Rings show "–" and are greyed, amber "!" | Expand the notch to read the error. Most often a 429 rate limit. Wait; it retries by itself. Avoid restarting repeatedly, each launch makes a request. |
| Rate limited again and again | Every app using your Claude login shares the same usage endpoint and, it seems, the same limit. Codenotch, Notchy or a second copy of this notch polling at the same time will trip it. Run only one usage notch. |
| "Login expired" | Open Claude Code once so it refreshes `.credentials.json`. |
| "No Claude login found" | Run `claude` once and sign in. |
| Notch does not appear | No agent session is running, you hid it with Ctrl+Alt+H, or Display is set to "On hover" (then rest the pointer on its spot at the top edge). Start a new session, press Ctrl+Alt+H again, or change Display in Settings. |
| No spoken name, only the chime | No usable speech voice. Check Windows Settings, Time & language, Speech. |
| Voice is male | No female voice installed. Add one (see above). |
| A second copy will not start | Only one instance runs at a time. Quit the old one from its tray icon or Task Manager. |
| Ctrl+Alt+H stopped working in my editor | The notch has taken it. Change `TOGGLE_KEY`. |
| SmartScreen warning on install | The installer is unsigned. More info, then Run anyway. |

## Known limits

- Uses an undocumented endpoint that can change or be rate limited.
- Primary monitor only.
- The Claude logo is a hand-drawn pixel version of the Claude Code mascot, not the official file. Replace `components/ClaudeLogo.tsx` with the official SVG if exact branding matters. Claude's marks belong to Anthropic.
- Codex support is untested against real Codex data (see Other agents).
- OpenCode shows sessions only, no usage numbers.
- A recycled process ID could briefly show a dead session as alive.
- The 5-second session check keeps running even when the notch is hidden. It only reads local files.

## Changes made outside this folder

Setting up the status line feed edits your Claude config:
- Adds `%USERPROFILE%\.claude\notch-statusline-tap.js`.
- Adds a `statusLine` entry to `%USERPROFILE%\.claude\settings.json`. A backup of the original was saved as `settings.json.bak-before-notch`.

To undo: delete the `statusLine` entry (or restore the backup) and delete the tap script. The notch keeps working through the endpoint fallback.

## Landing page theme

The landing page follows the system setting (`prefers-color-scheme`), with no toggle. The colours are tokens in `app/(site)/tokens.css`: the light set is the default, and a dark set replaces the same names under `@media (prefers-color-scheme: dark)`. Dark keeps the hues and moves lightness and chroma: a tinted near-black paper, near-white ink, a lighter and softer blue for the accent, and dark text on the accent button so it stays readable. A browser test flips the scheme and checks the page really changes. The recorded video was made in light mode, so it looks bright on the dark page.

## Microsoft Store

Notchage can be published to the Microsoft Store as an MSIX package (the Store signs it) or as an EXE/MSI installer you host. Everything needed is in [`store/`](store):

- [`store/SUBMIT.md`](store/SUBMIT.md): the two routes compared, the exact steps, and what can still fail certification.
- [`store/LISTING.md`](store/LISTING.md): text for every Partner Center field (description, features, keywords, age rating answers, notes for certification, license terms, the full-trust justification).
- `store/screenshots/` (five 1920 x 1080 screenshots) and `store/art/box-art-1080.png` (the square logo).

| Command | What it does |
|---|---|
| `npm run icons` | Draws the app icon, the four MSIX tile images and the Store box art from one SVG (`scripts/make-icons.js`). |
| `npm run store:screenshots` | Rebuilds the site and captures the Store screenshots from `/demo`, on sample data, with the demo's own buttons hidden. |
| `npm run dist:msix` | Builds the unsigned MSIX package in `dist-store/`. It needs `STORE_IDENTITY_NAME`, `STORE_PUBLISHER` and `STORE_PUBLISHER_DISPLAY_NAME` from Partner Center, and refuses to run without them. |

The privacy policy is the `/privacy` page of the landing page. Build with `NEXT_PUBLIC_CONTACT_EMAIL` set to show a contact address on it.

**Not tested:** the package was only built with a placeholder identity, checked by reading its manifest, never installed, and not run through the Windows App Certification Kit. The icon and the screenshots are original or sample data, but the in-app Claude mascot and Codex-style cloud are hand-drawn imitations of other companies' marks, which is the main certification risk (see `store/SUBMIT.md`).

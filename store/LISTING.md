# Store listing text

Copy these into Partner Center. Everything here describes what the app really does.

## Product name

Notchage

## Description (limit 10,000 characters)

Notchage puts a small notch at the top of your Windows screen for the AI coding agents you run in a terminal.

- See how much of your Claude Code or Codex usage limit is left, with a 5-hour ring and a weekly ring.
- See every running agent session (Claude Code, Codex, OpenCode) and whether it is working or idle.
- When a session finishes, see a green label and hear the session's name spoken aloud.
- It rests as a tiny pill until you rest the pointer on it, and it never blocks the tabs underneath.
- Choose where it sits (left, center or right), when it shows, and which agents to watch.
- It only reads local files. No account, no analytics, and nothing is sent to the developer.

Notchage works with the agents you already have installed. It shows nothing for an agent that is not installed, and its usage rings need Claude Code to be signed in (or Codex to have run).

Notchage is an independent tool. It is not made by, or affiliated with, Anthropic, OpenAI or OpenCode. Claude, Codex and OpenCode are their respective owners' names.

## Short description

A small notch for your AI coding agents: usage limits, running sessions, and a spoken alert when one finishes.

## App features (limit 200 characters each)

1. Usage rings for your 5-hour and weekly limits.
2. Every running Claude Code, Codex and OpenCode session in one list.
3. A chime, a spoken session name and a green label when a session finishes.
4. A tiny pill that never blocks the tabs under it.
5. Place it left, center or right; always show, minimize, or show on hover.
6. Reads local files only. No account, no analytics.

## What's new in this version

First release.

## Keywords (7 terms, 40 characters each)

AI coding agent, usage limit, developer tool, session monitor, notch, terminal, productivity

(These avoid other companies' names on purpose. Adding "Claude Code" or "Codex" as keywords may draw an IP complaint.)

## Category

Developer tools

## Age rating questionnaire

Answer **No** to every question about violence, sexual content, language, gambling, drugs, user-generated content, location sharing and online interaction. Notchage has none of these. Expect the lowest rating.

## Does the product access, collect or transmit personal information?

Answer **Yes** and give the privacy policy URL. It reads the user's local agent files and, optionally, sends the user's own Claude Code token to Anthropic to fetch usage. The policy says exactly this: `/privacy` on the landing page.

## Store logos

`store/art/box-art-1080.png` (1:1, 1080 x 1080).

## Screenshots (at least 1, 4 or more recommended)

`store/screenshots/01-minimized.png` to `05-done.png` (1920 x 1080). They show the real interface on sample data, with a caption. The grey tab row behind the notch is an illustration of a browser, not part of the app. Do not describe it as a screenshot of a user's real setup.

## Copyright and trademark info

Copyright (c) 2026 Khen Harold Paler. Claude, Codex and OpenCode are the property of their respective owners. Not affiliated.

## Developed by

Khen Harold Paler

## Notes for certification (limit 2,000 characters)

Notchage is a small tray app: a notch window at the top of the screen plus a system tray icon (right-click it for Quit). No sign-in is needed to try it.

On first launch the notch opens for about 8 seconds, then rests because no AI agent session is running. To see it work without any agent installed:
1. Press Ctrl+Alt+T. This fires a test alert: a chime, a spoken session name and a green "done" label. (Ctrl+Alt+H shows or hides the notch.)
2. Rest the pointer on the top-center edge of the screen to open the notch. Double-click a ring for usage details. Click "Settings" to change where it sits and when it shows.
3. Right-click the tray icon, then Quit, to close it.

With Claude Code, Codex or OpenCode installed and a session running, the notch appears by itself and lists the sessions. It only reads local files. The only network request is optional: one HTTPS call to api.anthropic.com for the user's own Claude usage numbers, made only when Claude Code is signed in. The privacy policy is linked in the listing.

## License terms (required for EXE/MSI submissions)

DRAFT. Read it and change it before you use it. This is not legal advice.

> Notchage is provided free of charge and as is, without warranty of any kind. You may install and use it on your own devices for personal or work use. You may not sell it, or claim it as your own. The developer is not liable for any loss arising from its use. Notchage is not affiliated with Anthropic, OpenAI or OpenCode. It reads files that other programs create on your PC and may send your own Claude Code sign-in token to Anthropic to fetch your usage numbers, as described in the privacy policy.

## Restricted capability: runFullTrust (MSIX only)

Notchage is an Electron desktop app, so it runs as a full-trust desktop application. It needs this to (1) read the agent session files in the user's profile (.claude, .codex and .local\share\opencode), (2) draw a transparent, always-on-top window at the top edge of the screen, and (3) register global keyboard shortcuts (Ctrl+Alt+H to hide or show, Ctrl+Alt+T for a test alert), and (4) read the list of running programs through a short local PowerShell command, to tell whether an agent session still has a terminal. Nothing from this leaves the PC.

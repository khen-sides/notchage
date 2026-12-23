# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

The notch is a Next.js page rendered in a frameless, transparent, always-on-top Electron window on Windows (Linux AppImage build exists). The same UI also runs on the landing page demo with sample data.

## Users

People who run AI coding agents (Claude Code, Codex, OpenCode) on their own PC but are not programmers by trade: vibe-coders, founders, designers, students. While the AI works in a terminal they are doing something else, and they glance at the top edge of the screen to know whether the AI is still working, is done, or needs their OK, and how much of their usage limit is left.

## Product Purpose

Notchage is a small notch at the top of the screen that keeps AI coding sessions in view without switching windows. Success: the user never misses a finished or blocked session, never runs out of usage by surprise, and never has to understand the terminal to know what is going on.

## Positioning

Ambient glance. It lives at the top edge like a phone's notch, so status and limits are visible without opening any app. It speaks when a session finishes or needs permission, reminds you to come back after you step away, and has a focus timer. The AI apps themselves only show this inside their own windows.

## Operating Context

- Windows desktop. The notch sits over browser tabs and other apps, so the collapsed pill must stay small and never block clicks.
- Interaction is by pointer only: the window never takes keyboard focus (no text input).
- Opens on a short rest of the pointer on the pill, closes when the pointer leaves. Display modes: small pill, always open, on hover only. Position: left, center or right of the top edge.
- Alerts: chime plus spoken session name (female or male voice), green "done" label, amber "needs you" label, come-back reminder after 2 minutes idle, focus timer end.

## Capabilities and Constraints

- Two usage circles: 5-hour and weekly limits, for Claude or Codex.
- Session list across agents (up to 5 shown), with working / needs your OK / ready states; closed Claude sessions can be reopened in a new terminal.
- Full usage panel with every limit, plan and extra-usage credits.
- Focus timer: 15/25/45/60 minutes, then an optional 5 minute break.
- Settings: how it shows, where on the screen, which agent the circles show, alert sound, come-back reminder, follow sessions, keep closed sessions, which agents to watch.
- Fixed window: 340 px wide, 520 px tall. The collapsed pill is 96 x 26 px, centered, flush with the top edge.
- Reads only local files plus Claude's usage endpoint; nothing is sent elsewhere.

## Brand Commitments

- The notch shape hanging from the top edge, growing on hover.
- The animated pixel Claude mascot and the Codex cloud logo as the agent marks.
- A dark, black base that reads like hardware.
- The two usage circles for the 5-hour and weekly limits.
- Plain language for non-technical people; terminal jargon stays out of the UI.

## Evidence on Hand

- Real UI and sample data in `app/(site)/_demo/mockNotch.ts`.
- No testimonials, user counts or press. Do not invent any.

## Product Principles

1. A glance is enough: the most important state reads from the pill without opening it.
2. Never in the way: small, click-through when collapsed, quiet unless something needs the user.
3. Plain words over technical terms.
4. One thing at a time: fewer, larger things beat many small ones.

## Accessibility & Inclusion

Readable at a glance on a busy screen: text contrast at least 4.5:1, state never carried by color alone, motion reduced under prefers-reduced-motion.

---
version: 1
slug: "components-notchview-tsx"
primary_target: "components/NotchView.tsx"
related_targets: ["components/SettingsPanel.tsx","components/UsagePanel.tsx","components/FocusPanel.tsx"]
---

# Notch window (components/NotchView.tsx)

Scope: the desktop notch in the Electron window and the landing-page demo: pill, open main view, usage, focus and settings panels. Mode: Operate.

Audience and job: non-coders running AI coding agents glance at the top edge to know whether the AI is working, done or needs them, and how much limit is left. Constraints: 340 x 520 window, 96 x 26 pill, pointer only, no keyboard focus, brand commitments in PRODUCT.md (notch shape, mascots, dark base, two usage circles).

User asks behind this redesign: looks plain and generic, too crowded, settings feel long. Wanted: modern and sleek, with personality, calmer and simpler.

## Direction contract

THESIS: The mascot is your buddy in the notch. It tells you what is happening in one plain sentence and shows it with a pose. Refused: the category default of a status chip plus a dense, line-divided list.

OWN-WORLD: Warm black ground, soft raised tiles with large radii, warm white text with one muted warm grey, the mascot terracotta as the only brand colour (meters too). State colours appear only for state: amber needs you, green done, sky away or break. A white speech bubble with black text is the one bright surface. Windows' own Segoe UI Variable, a semibold display line for the sentence. No divider lines; spacing groups.

STORY: A glance at the pose and bubble says the state, the sentence says who and what, the tiles say how much limit is left, the short list shows the rest, three quiet links lead to Focus, Usage and Settings.

FIRST VIEWPORT: Open main view top to bottom: the usage circles at the header corners (as today); the buddy stage, an 80 px mascot tile with its bubble on the left and the sentence plus one sub-line on the right; one quiet line under the circles naming each limit and when it resets; the focus bar when a timer runs; the session list without rules; three icon links at the foot. Settings is three tabs (Look, Sounds, Sessions) that each fit without scrolling.

FORM: Pixel buddy, my own top-ranked grounded candidate (1 of 7), seed:479bf7e852f1ed32. Signature interaction: the buddy's pose and bubble change with state (working marches, needs you waves, done jumps, focus closes its eyes, idle breathes).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Codex as the circles' agent shows the Codex cloud in the buddy tile; its poses are limited to the existing bob and cursor blink.

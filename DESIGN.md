---
name: Notchage
description: A pixel buddy in the notch that says, in one plain sentence, whether your AI is working, done or needs you.
colors:
  terracotta: "#d97757"
  warm-black: "#13110f"
  raised-warm: "#1f1b19"
  mascot-tile: "#2b1d17"
  tile-amber: "#3a2814"
  tile-green: "#1d2a1c"
  tile-sky: "#1c2830"
  warm-white: "oklch(97% 0.001 106.424)"
  label-grey: "oklch(86.9% 0.005 56.366)"
  muted-grey: "oklch(70.9% 0.01 56.259)"
  hollow-grey: "oklch(55.3% 0.013 58.071)"
  idle-grey: "oklch(44.4% 0.011 73.639)"
  needs-you-amber: "oklch(82.8% 0.189 84.429)"
  done-green: "oklch(79.2% 0.209 151.711)"
  done-green-hover: "oklch(87.1% 0.15 154.449)"
  away-sky: "oklch(82.8% 0.111 230.318)"
  away-sky-hover: "oklch(90.1% 0.058 230.902)"
  ink: "#000000"
typography:
  display:
    fontFamily: "'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  body-small:
    fontFamily: "'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
  bubble:
    fontFamily: "'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif"
    fontSize: "10px"
    fontWeight: 700
    lineHeight: 1.25
rounded:
  row: "8px"
  bubble: "9px"
  pill: "13px"
  tile: "16px"
  notch: "22px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "20px"
  header-inset: "36px"
components:
  notch-shell:
    backgroundColor: "{colors.warm-black}"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.notch}"
    padding: "6px 20px 0"
    width: "340px"
  buddy-tile:
    backgroundColor: "{colors.mascot-tile}"
    rounded: "{rounded.notch}"
    size: "80px"
  buddy-tile-needs-you:
    backgroundColor: "{colors.tile-amber}"
  buddy-tile-done:
    backgroundColor: "{colors.tile-green}"
  buddy-tile-away:
    backgroundColor: "{colors.tile-sky}"
  speech-bubble:
    backgroundColor: "{colors.warm-white}"
    textColor: "{colors.ink}"
    typography: "{typography.bubble}"
    rounded: "{rounded.bubble}"
    padding: "2px 6px"
  buddy-sentence:
    textColor: "{colors.warm-white}"
    typography: "{typography.display}"
  raised-tile:
    backgroundColor: "{colors.raised-warm}"
    rounded: "{rounded.tile}"
    padding: "10px 12px"
  segmented-track:
    backgroundColor: "{colors.raised-warm}"
    rounded: "{rounded.full}"
    padding: "4px"
  segment:
    textColor: "{colors.label-grey}"
    rounded: "{rounded.full}"
    padding: "6px 4px"
  segment-selected:
    backgroundColor: "rgb(255 255 255 / 0.15)"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.full}"
  toggle-on:
    backgroundColor: "{colors.terracotta}"
    rounded: "{rounded.full}"
    width: "36px"
    height: "20px"
  toggle-off:
    backgroundColor: "rgb(255 255 255 / 0.15)"
    rounded: "{rounded.full}"
    width: "36px"
    height: "20px"
  state-action-done:
    backgroundColor: "{colors.done-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  state-action-done-hover:
    backgroundColor: "{colors.done-green-hover}"
  state-action-away:
    backgroundColor: "{colors.away-sky}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  state-action-away-hover:
    backgroundColor: "{colors.away-sky-hover}"
  quiet-action:
    backgroundColor: "rgb(255 255 255 / 0.08)"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  footer-link:
    textColor: "{colors.muted-grey}"
    typography: "{typography.body-small}"
    rounded: "{rounded.full}"
    padding: "6px 10px"
  focus-length-tile:
    backgroundColor: "{colors.raised-warm}"
    textColor: "{colors.warm-white}"
    rounded: "{rounded.tile}"
    padding: "12px 0"
  focus-length-tile-hover:
    backgroundColor: "{colors.warm-white}"
    textColor: "{colors.ink}"
---

# Design System: Notchage

## Overview

**Creative North Star: "The Buddy in the Notch"**

This system covers the notch window itself: the 96 x 26 px pill hanging from the top edge of the screen and the 340 px panel it opens into, as rendered in the Electron window and mirrored by the landing page's demo. It does not describe the landing page's own marketing styling. The notch is a small piece of warm black hardware. Inside it lives the pixel mascot, which tells you what is happening in one plain sentence and shows it with a pose. Everything else in the panel is quieter than the buddy: two usage rings at the header corners, one line saying when each limit resets, a short session list, and three icon links at the foot.

Density is low and calm on purpose. Groups are made by spacing and by soft raised tiles, never by divider rules between rows or sections. Colour is rationed: terracotta belongs to the mascot and to progress, and amber, green and sky appear only when they mean a state. The only bright thing at rest is the buddy's black-on-white speech bubble. The type is Windows' own Segoe UI Variable, which keeps the notch feeling like part of the operating system; the buddy's sentence takes its Display cut, and everything else uses Text.

Motion is a state signal, never decoration. The mascot breathes and blinks when idle, marches and flaps when an AI is working, waves when you are needed, hops when something is done, and closes its eyes for focus and sleep. Every animation is transform or opacity only, and all of it stops under reduced motion.

**Key Characteristics:**
- A warm black notch (340 px wide, at most 520 px tall) that grows out of a 96 x 26 px pill.
- An 80 px mascot tile, tinted by state, with a white speech bubble and a 19 px sentence beside it.
- Terracotta as the single brand colour, carried by the mascot, the rings, progress and toggles.
- State colours (amber, green, sky) used only to mean needs you, done, and away or break.
- No divider lines between rows or sections; spacing and raised tiles do the grouping.
- Large, soft radii: 22 px for the notch and buddy tile, 16 px for raised tiles, full pills for controls.

## Colors

A warm black ground, two warmer raised greys, one terracotta brand colour and three state colours that stay silent until they mean something.

### Primary
- **Mascot Terracotta** (terracotta): the colour of the Claude pixel mascot. It also fills the usage rings below 80%, the busy session dot, the focus progress bar and usage meters, the on state of toggles, and the active settings tab underline. It is the brand, so it marks the agent and its limits, not general interactivity.

### Secondary
- **Needs-You Amber** (needs-you-amber): a session waiting on the user: its dot (pulsing), its "needs your OK" label, the pill's needs-you notice. It also flags trouble with limits: usage-check errors and high-usage meters.
- **Done Green** (done-green): a session just finished and a focus session ended: the pill's done notice and the solid "Take a 5 min break" action. Hover lifts to Done Green Hover (done-green-hover).
- **Away Sky** (away-sky): the user stepped away, or a break is running or over: the "Come back to your laptop" notice, the break countdown, the break progress bar and the solid "Focus again" action. Hover lifts to Away Sky Hover (away-sky-hover).

### Tertiary
- **State Tiles**: the buddy's 80 px tile takes a dark tint of the state colour so the whole stage reads at a glance: Ember Amber Tile (tile-amber) for needs you, Moss Tile (tile-green) for done, Night Sky Tile (tile-sky) for away. With no state, it sits on the Clay Tile (mascot-tile), a warm brown that lets the terracotta mascot glow.
- State action groups sit on a 10% wash of their state colour (green-400/10 after focus, sky-300/10 after a break).

### Neutral
- **Warm Black** (warm-black): the notch ground and the collapsed pill. Warm rather than neutral, so it reads like hardware, not like a web page.
- **Raised Warm** (raised-warm): every raised surface: the running focus bar, usage cards, focus length tiles, segmented control tracks.
- **Warm White** (warm-white): primary text, the speech bubble, the toggle knob, and the hover fill of focus length tiles.
- **Label Grey** (label-grey): the names of the two limits under the rings, and unselected segment labels.
- **Muted Grey** (muted-grey): every secondary line: sub-lines, reset times, session state labels, footer links, panel helper copy.
- **Hollow Grey** (hollow-grey): the outline of a closed session's hollow dot.
- **Idle Grey** (idle-grey): the dot of an idle session.
- **Ink** (ink): text on the speech bubble and on solid state actions.
- White overlays carry interaction on the dark ground: white/7 for hover on links and rows, white/8 for quiet actions, white/10 for meter tracks, white/15 for selected segments, toggle off and quiet borders, white/12 for the empty ring track.

### Named Rules
**The One Bright Surface Rule.** At rest, the speech bubble is the only large light surface in the panel. Selected segments are a raised white/15 fill, never a white chip. Solid colour appears only on state actions the user is being asked to take.

**The State-Only Colour Rule.** Amber, green and sky mean needs you, done, and away or break. They are never used for decoration, branding or generic emphasis.

**The One Brand Colour Rule.** Terracotta is the only brand colour. The Codex mark keeps its own lavender-to-blue gradient as an agent logo, but that gradient never spreads to the interface.

## Typography

**Display Font:** Segoe UI Variable Display (with Segoe UI, system-ui)
**Body Font:** Segoe UI Variable Text (with Segoe UI, system-ui)

**Character:** Windows' own variable sans, so the notch reads as part of the operating system. The Display cut is reserved for the buddy's sentence, the one loud line in the panel.

### Hierarchy
- **Display** (600, 19px, 1.15, -0.01em): the buddy's sentence only. One per view. Wraps to at most two lines with `text-wrap: pretty`.
- **Title** (600, 15px, -0.01em): the panel name at the top of Usage, Focus timer and Settings.
- **Body** (400, 12px): session names in the list.
- **Body Small** (400, 11.5px, 1.375): sub-lines, panel copy, footer links, settings controls, focus bar.
- **Label** (600, 11px): pill notices ("needs you", "done", "Come back to your laptop"), limit names under the rings, and right-aligned session state labels (400 unless the label is "needs your OK").
- **Bubble** (700, 10px): the speech bubble's word ("psst!", "done!", "zzz").
- Component-specific sizes: 18px semibold tabular numerals on focus length tiles, 12px tab labels, 10px agent tags, 9px semibold numerals inside the rings.

### Named Rules
**The One Loud Line Rule.** Only the buddy's sentence uses the Display cut and a size above 15px (the focus length numerals excepted). Every other line steps back.

**The Tabular Time Rule.** Countdowns and numerals that change in place (focus time left, focus lengths, usage percentages) use tabular figures so they never jitter.

## Layout

The open notch is a single 340 px column with 20 px side padding. Top to bottom on the main view: a 34 px header with the two 30 px rings pushed 36 px out to the corners; the reset line (left half under the left ring, right half under the right ring); the buddy stage (80 px tile, 14 px gap, sentence plus sub-line); the focus bar when a timer runs; the session list; and the footer links. The notch is capped at 520 px tall, and only the session list shrinks or scrolls (at most 220 px, five sessions, then "and N more"). Scrollbars are 4 px dark thumbs at white/25 with no track or arrows.

Collapsed, the same element is clipped to a 96 x 26 px pill centred at the top. A notice swells the pill to 268 x 30 px, with the label 18 px in from each end. Every size change is a damped spring sampled into CSS `linear()` (the `--spring-*` properties on `.notch`): a notice swells with a bouncy spring that overshoots and settles (784 ms), opening pours out with no bounce (606 ms), closing folds back firmly (422 ms), and height changes while open spring between sizes (`app/useHeightMorph.ts`). Content blurs and drops into place in a short stagger when the panel opens or changes screen, and blurs away when it closes. Never a timed ease-out slide.

Spacing groups content instead of rules. Tight steps (4, 6, 8 px) sit inside a group, 12 px separates groups, 20 px is the panel inset. There are no breakpoints: the window size is fixed.

### Named Rules
**The Spacing Groups Rule.** Rows and sections are never separated by divider lines. Use space, or a raised tile when a group needs a surface.

**The Fixed Frame Rule.** The panel never grows past 520 px. When content overflows, the session list gives way first; the buddy stage, rings and footer always stay visible.

## Elevation & Depth

The system is flat and tonal. There are no shadows. Depth comes from three warm steps: the Warm Black ground, the Raised Warm tile, and white overlays (7%, 8%, 15%) for hover and selection. The state-tinted buddy tile is the one coloured surface, and the speech bubble is the one light surface, so it reads as closest to the user.

### Named Rules
**The No-Shadow Rule.** Surfaces never cast shadows. Raise a surface by stepping its fill, not by adding a shadow.

## Shapes

Soft, large radii everywhere. The notch hangs from the screen edge with square top corners and 22 px bottom corners; the collapsed pill has 13 px bottom corners. The buddy tile matches the notch at 22 px. Raised tiles and focus length tiles use 16 px. Every control (segments, toggles, actions, footer links, back links) is a full pill. Closed-session rows highlight with an 8 px radius. The speech bubble is a 9 px rounded rectangle with a 3 px bottom-left corner that points it at the mascot. The pixel mascot is the one square-edged form, drawn on a 16 x 10 grid.

## Components

### Buddy Stage (signature)
The heart of the panel: the mascot speaks for the state.
- **Tile:** 80 px square, 22 px radius, filled with the state tile colour (amber, green, sky) or the Clay Tile with no state. The mascot is 54 px wide.
- **Bubble:** Warm White, Ink text, 10px bold, pinned to the tile's top-right corner and overlapping it. It pops in from its bottom-left corner (320 ms, `cubic-bezier(0.16, 1, 0.3, 1)`, from 40% scale) each time its word changes.
- **Sentence:** Display type in Warm White, then an optional Body Small sub-line in Muted Grey, 4 px below.
- **Poses (Claude mascot):** idle breathes (1 px bob, 3.4 s) and blinks (4.6 s); working marches (legs 0.25 s) and flaps its arms (0.5 s); waving swings the right arm (0.45 s alternate); cheer hops 5 px (0.9 s) with both arms raised 40 degrees; focus and sleep squint the eyes to 25%, and sleep slows the bob to 5 s. The Codex cloud only bobs, and blinks its cursor while working.
- **Priority:** away, then needs you, then done, then focus ended, then focus running, then working, then idle, then empty.

### Usage Rings
- **Shape:** 30 px ring, 3.5 px stroke, round cap, starting at 12 o'clock, on a white/12 track.
- **Colour:** terracotta, switching to amber at 80% or more. 9px semibold white numeral in the centre, an en dash with no data. Stale data dims the ring to 40%.
- **Behaviour:** hidden in the pill, they fade in and slide 36 px to the corners when the notch opens. Clicking either opens Usage.

### Reset Line
One quiet Label/Body Small line under the rings: the limit name in Label Grey semibold, the reset time below it in Muted Grey. The left half sits under the left ring, the right half right-aligned under the right ring. It replaces any duplicated usage tiles on the main view.

### Buttons
- **State action** (done / away): solid done-green or away-sky, Ink text, 11.5px semibold, full pill, 6 x 12 px padding. Hover lifts one step lighter. Shown only on the tile that ends a focus session or a break, on a 10% wash of the same colour.
- **Quiet action:** white/8 fill, Warm White text, same shape; hover white/15. Sits beside a state action ("I'm done").
- **Outline action:** white/15 1 px border, Muted Grey text, full pill ("Stop", "End break"); on hover the border goes and a white/10 fill appears.
- **Footer link:** icon plus label, Muted Grey, full pill, no fill; on hover white/7 fill and Warm White text. The Focus timer link is hidden while a timer exists.
- **Back link:** chevron plus "Back", the same treatment as a footer link, at the right of every panel header.

### Segmented Control
- **Track:** Raised Warm, full pill, 4 px inner padding, 4 px gap.
- **Segment:** full pill, Label Grey text, hover white/7.
- **Selected:** white/15 fill, Warm White semibold. Never a light chip.
- **Agent toggle variant:** an unwatched agent is Muted Grey with a line through it.

### Toggle
36 x 20 px full pill with a 16 px Warm White knob. Off is white/15, on is terracotta. Colour and knob position transition together. The whole row is the hit target, label on the left.

### Tabs
Settings has three tabs (Look, Sounds, Sessions), 12px, 16 px apart. The active tab is Warm White semibold with a 2 px terracotta underline; inactive tabs are Muted Grey, Warm White on hover. Each tab fits the notch without scrolling.

### Cards / Containers
- **Corner Style:** 16 px.
- **Background:** Raised Warm; state-action tiles use a 10% wash of their state colour.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none.
- **Internal Padding:** 10 x 12 px for cards, 8 px for the state-action tile.
- **Meters inside cards:** 4 px full-pill bar on white/10, filled terracotta (amber when the limit is flagged).

### Focus Length Tiles
A four-column grid of Raised Warm 16 px tiles, each an 18px semibold tabular number over an 11px "min" in Muted Grey. Hover inverts the tile to Warm White with Ink text. A length is one click, because the notch window never takes keyboard focus.

### Session List
Rows with no dividers: an 8 px status dot (terracotta pulsing for working, amber pulsing for needs you, Idle Grey for ready, a hollow Hollow Grey ring for closed), the name in Body, and the state in Label size at the far right. A small white/7 agent tag appears only when more than one agent is running. Closed sessions are buttons with an 8 px radius hover, followed by a forget icon.

### Pill Notices
In the collapsed pill, a notice replaces the logo: an 8 px dot in the state colour (pulsing for needs you, away and break over) plus 11px semibold text in the same colour. Only the session name truncates; "needs you" and "done" always show.

### Icons
One stroke icon set on a 16 px grid: 1.5 px stroke, round caps and joins, `currentColor`, drawn at 11 to 13 px. Every control uses a drawn icon, not a text glyph.

## Do's and Don'ts

### Do:
- **Do** let the buddy say the state: one plain sentence in the Display cut, one Muted Grey sub-line, and a pose that matches.
- **Do** tint the buddy tile with the state (tile-amber, tile-green, tile-sky) and leave it on the Clay Tile when nothing needs attention.
- **Do** keep the speech bubble the only light surface at rest; selected segments use a white/15 fill.
- **Do** group with spacing and Raised Warm tiles (16 px radius) instead of lines.
- **Do** make every control a full pill and every animation transform or opacity, stopped under `prefers-reduced-motion`.
- **Do** keep the notch at 340 px wide and at most 520 px tall, letting only the session list scroll.
- **Do** use tabular figures for anything that counts down or changes in place.

### Don't:
- **Don't** draw divider lines between rows or sections.
- **Don't** use amber, green or sky for anything but needs you, done, and away or break.
- **Don't** add a second brand colour, or spread the Codex gradient beyond its logo.
- **Don't** add shadows; raise a surface by stepping its fill.
- **Don't** repeat the rings' numbers in tiles on the main view; the reset line says which ring is which and when it frees up.
- **Don't** use text glyphs as icons; draw them in the stroke icon set.
- **Don't** add motion that does not report a state.

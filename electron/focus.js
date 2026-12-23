// Focus timer: work for a set time, then an optional short break. Pure, so main.js owns the clock and this stays testable.
// A timer is { phase: 'focus' | 'break' | 'ended', minutes, endsAt, from? }. `minutes` is always the chosen focus length,
// so "Focus again" after a break repeats it. 'ended' waits for the user; `from` says whether a focus or a break just ended.
const FOCUS_MINUTES = [15, 25, 45, 60]
const BREAK_MINUTES = 5
const MIN_MS = 60 * 1000

// Only the offered lengths are accepted: anything else from the page is ignored.
function startFocus(minutes, now) {
  return FOCUS_MINUTES.includes(minutes) ? { phase: 'focus', minutes, endsAt: now + minutes * MIN_MS } : null
}

function startBreak(focus, now) {
  return { phase: 'break', minutes: focus?.minutes ?? 25, endsAt: now + BREAK_MINUTES * MIN_MS }
}

// What a timer becomes at `now`: unchanged while it runs, 'ended' once its time is up.
function advance(focus, now) {
  if (!focus || focus.phase === 'ended' || now < focus.endsAt) return focus
  return { phase: 'ended', from: focus.phase, minutes: focus.minutes, endsAt: focus.endsAt }
}

module.exports = { FOCUS_MINUTES, BREAK_MINUTES, startFocus, startBreak, advance }

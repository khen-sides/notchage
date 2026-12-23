'use client'

import { useEffect, useRef, useState } from 'react'

import type { FocusAction, NotchState, ResumeResult, Settings } from './types'

const DONE_MS = 6000
const NOTE_MS = 6000
const DEFAULT_SETTINGS: Settings = {
  display: 'minimized',
  position: 'center',
  followSessions: true,
  alert: 'female',
  rememberClosed: true,
  awayReminder: true,
  ringAgent: 'claude',
  agents: { claude: true, codex: true, opencode: true },
}

export type View = 'main' | 'details' | 'settings' | 'focus'

// Plain words for what happened when a session was clicked. Success is quiet apart from one line, since a terminal opens.
export function resumeNote(result: ResumeResult): string | null {
  if (result.ok) return 'Opening the session in a new terminal…'
  if (result.reason === 'folder-missing') return "That session's folder no longer exists, so it cannot be resumed."
  if (result.reason === 'unsupported') return null
  return 'Could not open a terminal.'
}

// Three rising tones, synthesised so there is no audio asset to ship. Loud enough to notice over music, short enough not to nag.
function chime() {
  const ctx = new AudioContext()
  ctx.resume()
  const t = ctx.currentTime
  ;[660, 880, 1320].forEach((freq, i) => {
    const start = t + i * 0.18
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.7, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.55)
  })
  setTimeout(() => ctx.close(), 1500)
}

// Windows voice names by gender; falls back to the default voice if none of that gender is installed.
const FEMALE_VOICE = /zira|aria|jenny|hazel|susan|eva|catherine|sonia|libby/i
const MALE_VOICE = /david|mark|guy|ryan|george|james|richard|christopher|eric|roger|davis/i

// "personal-website-75" -> "personal website": drop the trailing counter and the hyphens so it reads naturally.
function speak(names: string[], gender: 'female' | 'male', one: string, many: string) {
  const spoken = names.map((n) => n.replace(/-\d+$/, '').replace(/[-_]/g, ' '))
  const text = spoken.length > 1 ? `${spoken.length} ${many}` : `${spoken[0]} ${one}`
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = window.speechSynthesis.getVoices().find((v) => (gender === 'female' ? FEMALE_VOICE : MALE_VOICE).test(v.name) && v.lang.startsWith('en'))
  if (voice) utterance.voice = voice
  utterance.rate = 1.05
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

export function useNotch() {
  const [state, setState] = useState<NotchState>({
    usage: null,
    plan: null,
    error: null,
    updatedAt: null,
    sessions: [],
    closed: [],
    agentUsage: {},
    settings: DEFAULT_SETTINGS,
  })
  const [now, setNow] = useState(() => Date.now())
  const [expanded, setExpanded] = useState(false)
  const [done, setDone] = useState<string[] | null>(null)
  const [away, setAway] = useState(false)
  const [view, setView] = useState<View>('main')
  const [note, setNote] = useState<string | null>(null)
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const doneTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const notchRef = useRef<HTMLDivElement>(null)
  const alertRef = useRef(state.settings.alert)
  alertRef.current = state.settings.alert

  useEffect(() => {
    if (!window.notch) return
    window.speechSynthesis.getVoices() // the voice list loads lazily; touch it so it is ready by the first alert
    window.notch.getState().then(setState)
    const offState = window.notch.onState(setState)
    const sound = (names: string[], one: string, many: string) => {
      const mode = alertRef.current
      if (mode !== 'off') chime()
      if (mode === 'female' || mode === 'male') setTimeout(() => speak(names, mode, one, many), 800)
    }
    const offDone = window.notch.onDone((names) => {
      sound(names, 'is done', 'sessions are done')
      setDone(names)
      clearTimeout(doneTimer.current)
      doneTimer.current = setTimeout(() => setDone(null), DONE_MS)
    })
    // No timer here: the amber label comes from the session's own status and stays until the prompt is answered.
    const offWaiting = window.notch.onWaiting((names) => sound(names, 'needs your permission', 'sessions need your permission'))
    // The user asked for this reminder, so it chimes even with session alerts off; the voice still follows the setting.
    const offAway = window.notch.onAway(() => {
      const mode = alertRef.current
      setAway(true)
      chime()
      if (mode === 'female' || mode === 'male') setTimeout(() => speak(['Hey'], mode, 'come back to your laptop', ''), 800)
    })
    const offBack = window.notch.onBack(() => setAway(false))
    // Like the away reminder, the user set this timer, so it always chimes; the voice follows the setting.
    const offFocusEnd = window.notch.onFocusEnd((from) => {
      const mode = alertRef.current
      chime()
      if (mode !== 'female' && mode !== 'male') return
      setTimeout(() => (from === 'focus' ? speak(['Focus time'], mode, 'is over. Take a break', '') : speak(['Your break'], mode, 'is over', '')), 800)
    })
    const offExpand = window.notch.onExpand(() => setExpanded(true))
    const offCollapse = window.notch.onCollapse(() => {
      setExpanded(false)
      setView('main')
      setNote(null)
    })
    const tick = setInterval(() => setNow(Date.now()), 30000)
    return () => {
      offState()
      offDone()
      offWaiting()
      offAway()
      offBack()
      offFocusEnd()
      offExpand()
      offCollapse()
      clearInterval(tick)
      clearTimeout(doneTimer.current)
    }
  }, [])

  // The main process only lets the visible notch catch the mouse, so it needs to know how tall that is.
  useEffect(() => {
    const el = notchRef.current
    if (!el || !window.notch) return
    const observer = new ResizeObserver(() => window.notch.reportHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The countdown needs a 1s clock while a timer runs; tick at once so a new 25:00 never starts as 25:30.
  const counting = state.focus?.phase === 'focus' || state.focus?.phase === 'break'
  useEffect(() => {
    if (!counting) return
    setNow(Date.now())
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [counting, state.focus?.endsAt])

  const open = expanded || state.settings.display === 'always'

  function openDetails() {
    setView('details')
  }

  function focus(action: FocusAction, minutes?: number) {
    window.notch.focus(action, minutes)
    setView('main')
  }

  function showNote(text: string | null) {
    setNote(text)
    clearTimeout(noteTimer.current)
    if (text) noteTimer.current = setTimeout(() => setNote(null), NOTE_MS)
  }

  async function resume(id: string) {
    showNote(resumeNote(await window.notch.resumeSession(id)))
  }

  function forget(id: string) {
    window.notch.forgetSession(id)
  }

  return { state, now, open, done, away, view, setView, openDetails, notchRef, note, resume, forget, focus }
}

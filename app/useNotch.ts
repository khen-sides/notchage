'use client'

import { useEffect, useRef, useState } from 'react'

import type { NotchState, Settings } from './types'

const DONE_MS = 6000
const DEFAULT_SETTINGS: Settings = {
  display: 'minimized',
  position: 'center',
  followSessions: true,
  sound: true,
  ringAgent: 'claude',
  agents: { claude: true, codex: true, opencode: true },
}

export type View = 'main' | 'details' | 'settings'

// Two short rising tones, synthesised so there is no audio asset to ship.
function chime() {
  const ctx = new AudioContext()
  const t = ctx.currentTime
  ;[660, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t + i * 0.14)
    gain.gain.exponentialRampToValueAtTime(0.2, t + i * 0.14 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.25)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t + i * 0.14)
    osc.stop(t + i * 0.14 + 0.3)
  })
  setTimeout(() => ctx.close(), 800)
}

// Windows voice names that are female; falls back to the default voice if none is installed.
const FEMALE_VOICE = /zira|aria|jenny|hazel|susan|eva|catherine|sonia|libby/i

// "personal-website-75" -> "personal website": drop the trailing counter and the hyphens so it reads naturally.
function speakDone(names: string[]) {
  const spoken = names.map((n) => n.replace(/-\d+$/, '').replace(/[-_]/g, ' '))
  const text = spoken.length > 1 ? `${spoken.length} sessions are done` : `${spoken[0]} is done`
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = window.speechSynthesis.getVoices().find((v) => FEMALE_VOICE.test(v.name) && v.lang.startsWith('en'))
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
    agentUsage: {},
    settings: DEFAULT_SETTINGS,
  })
  const [now, setNow] = useState(() => Date.now())
  const [expanded, setExpanded] = useState(false)
  const [done, setDone] = useState<string[] | null>(null)
  const [view, setView] = useState<View>('main')
  const doneTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const notchRef = useRef<HTMLDivElement>(null)
  const soundRef = useRef(true)
  soundRef.current = state.settings.sound

  useEffect(() => {
    if (!window.notch) return
    window.speechSynthesis.getVoices() // the voice list loads lazily; touch it so it is ready by the first alert
    window.notch.getState().then(setState)
    const offState = window.notch.onState(setState)
    const offDone = window.notch.onDone((names) => {
      if (soundRef.current) {
        chime()
        setTimeout(() => speakDone(names), 500)
      }
      setDone(names)
      clearTimeout(doneTimer.current)
      doneTimer.current = setTimeout(() => setDone(null), DONE_MS)
    })
    const offExpand = window.notch.onExpand(() => setExpanded(true))
    const offCollapse = window.notch.onCollapse(() => {
      setExpanded(false)
      setView('main')
    })
    const tick = setInterval(() => setNow(Date.now()), 30000)
    return () => {
      offState()
      offDone()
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

  const open = expanded || state.settings.display === 'always'

  function toggleDetails() {
    setView((v) => (v === 'details' ? 'main' : 'details'))
  }

  return { state, now, open, done, view, setView, toggleDetails, notchRef }
}

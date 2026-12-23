'use client'

import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

import Notch from '@/components/Notch'

import type { Settings } from '@/app/types'

import { DEMO_SETTINGS, createMockNotch } from './mockNotch'
import type { DemoControls, MockNotch } from './mockNotch'

// Same timings and geometry as the real app (electron/main.js, electron/hover.js).
const DWELL_MS = 350
const LEAVE_MS = 300
const MOVE_GRACE_MS = 4000
const NOTCH_W = 340
const PILL_W = 96
const PILL_H = 26

const TABS = ['Pull request', 'Docs', 'Inbox', 'Dashboard', 'Localhost']

export interface DemoApi extends DemoControls {
  caption: (text: string) => void
}

declare global {
  interface Window {
    __demo?: DemoApi
  }
}

let mock: MockNotch | null = null

// One bridge per page. It must exist before <Notch> mounts, because the notch reads window.notch in its effects.
function ensureMock(): MockNotch {
  if (!mock) {
    mock = createMockNotch()
    window.notch = mock.bridge
  }
  return mock
}

interface Props {
  variant: 'inline' | 'recording'
}

export default function DemoStage({ variant }: Props) {
  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState<Settings>(DEMO_SETTINGS)
  const [tab, setTab] = useState(0)
  const [caption, setCaption] = useState('')
  const [opened, setOpened] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const expandedRef = useRef(false)
  const settingsRef = useRef(settings)
  const graceUntil = useRef(0)
  const dwellTimer = useRef<number>(undefined)
  const leaveTimer = useRef<number>(undefined)
  settingsRef.current = settings

  useEffect(() => {
    const m = ensureMock()
    window.__demo = { ...m.controls, caption: setCaption }
    const offState = m.bridge.onState((s) => {
      // Changing the side moves the notch away from the pointer; keep it open for a moment so it can be followed.
      if (s.settings.position !== settingsRef.current.position) {
        graceUntil.current = Date.now() + MOVE_GRACE_MS
        window.clearTimeout(leaveTimer.current)
        leaveTimer.current = undefined
      }
      setSettings(s.settings)
    })
    const offExpand = m.bridge.onExpand(() => {
      expandedRef.current = true
      setOpened(true)
    })
    const offCollapse = m.bridge.onCollapse(() => {
      expandedRef.current = false
      setOpened(false)
    })
    setReady(true)
    return () => {
      offState()
      offExpand()
      offCollapse()
      window.clearTimeout(dwellTimer.current)
      window.clearTimeout(leaveTimer.current)
    }
  }, [])

  // The real window cannot receive hover while it is click-through, so the app samples the pointer against
  // known rectangles. This does the same: a rest on the minimized pill opens the notch, and moving off it closes it.
  // While minimized the notch ignores clicks (see data-capture), so tabs underneath keep working.
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (cursorRef.current) {
      const stage = e.currentTarget.getBoundingClientRect()
      cursorRef.current.style.transform = `translate(${e.clientX - stage.left}px, ${e.clientY - stage.top}px)`
    }
    const overlay = overlayRef.current?.getBoundingClientRect()
    const notch = overlayRef.current?.querySelector<HTMLElement>('.notch')
    if (!overlay || !notch || !mock) return
    const inside = (x: number, y: number, w: number, h: number) => e.clientX >= x && e.clientX < x + w && e.clientY >= y && e.clientY < y + h
    // the overlay may be scaled (larger in the recording, smaller on a phone), so measure in its own units
    const k = overlay.width / NOTCH_W
    const overFull = inside(overlay.left, overlay.top, overlay.width, notch.offsetHeight * k)
    const overPill = inside(overlay.left + (overlay.width - PILL_W * k) / 2, overlay.top, PILL_W * k, PILL_H * k)

    if (settingsRef.current.display === 'always') return
    if (!expandedRef.current) {
      if (overPill && dwellTimer.current === undefined) {
        dwellTimer.current = window.setTimeout(() => {
          dwellTimer.current = undefined
          mock?.controls.expand()
        }, DWELL_MS)
      } else if (!overPill && dwellTimer.current !== undefined) {
        window.clearTimeout(dwellTimer.current)
        dwellTimer.current = undefined
      }
      return
    }
    if (overFull) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = undefined
    } else if (leaveTimer.current === undefined && Date.now() >= graceUntil.current) {
      leaveTimer.current = window.setTimeout(() => {
        leaveTimer.current = undefined
        mock?.controls.collapse()
      }, LEAVE_MS)
    }
  }

  function toggleNotch() {
    if (expandedRef.current) mock?.controls.collapse()
    else mock?.controls.expand()
  }

  return (
    <div className='demo' data-variant={variant}>
      <div className='demo-stage' onPointerMove={onPointerMove} data-testid='stage'>
        <div className='demo-tabs' role='tablist' aria-label='Sample browser tabs'>
          {TABS.map((title, i) => (
            <button key={title} type='button' role='tab' aria-selected={tab === i} className='demo-tab' onClick={() => setTab(i)}>
              {title}
            </button>
          ))}
        </div>
        <div className='demo-page' aria-hidden='true'>
          <p className='demo-page-title'>{TABS[tab]}</p>
          <span className='demo-bar' style={{ width: '72%' }} />
          <span className='demo-bar' style={{ width: '58%' }} />
          <span className='demo-bar' style={{ width: '66%' }} />
          <span className='demo-bar' style={{ width: '40%' }} />
        </div>
        {ready && (
          <div ref={overlayRef} className='demo-overlay' data-position={settings.position} data-capture={opened || settings.display === 'always'} data-testid='overlay'>
            <Notch />
          </div>
        )}
        {variant === 'recording' && <div ref={cursorRef} className='demo-cursor' aria-hidden='true' />}
        {caption && (
          <p className='demo-caption' role='status'>
            {caption}
          </p>
        )}
      </div>

      <div className='demo-controls'>
        <button type='button' className='demo-btn' onClick={() => mock?.controls.startSession('claude')}>
          Start a Claude session
        </button>
        <button type='button' className='demo-btn' onClick={() => mock?.controls.startSession('codex')}>
          Start a Codex session
        </button>
        <button type='button' className='demo-btn' onClick={() => mock?.controls.finishSession()}>
          Finish a session
        </button>
        <button type='button' className='demo-btn' aria-pressed={opened} onClick={toggleNotch}>
          {opened ? 'Close the notch' : 'Open the notch'}
        </button>
      </div>
    </div>
  )
}

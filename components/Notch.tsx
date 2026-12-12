'use client'

import NotchView from '@/components/NotchView'

import { useNotch } from '@/app/useNotch'

// The live notch: state comes from the window.notch bridge, which Electron's preload (or the landing page's mock) provides.
export default function Notch() {
  const { state, now, open, done, away, view, setView, toggleDetails, notchRef, note, resume, forget } = useNotch()

  return (
    <NotchView
      state={state}
      now={now}
      open={open}
      done={done}
      away={away}
      view={view}
      setView={setView}
      toggleDetails={toggleDetails}
      note={note}
      onResume={resume}
      onForget={forget}
      onSettingsChange={(change) => window.notch.setSettings(change)}
      notchRef={notchRef}
    />
  )
}

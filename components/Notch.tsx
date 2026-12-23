'use client'

import NotchView from '@/components/NotchView'

import { useNotch } from '@/app/useNotch'

// The live notch: state comes from the window.notch bridge, which Electron's preload (or the landing page's mock) provides.
export default function Notch() {
  const { state, now, open, done, away, view, setView, openDetails, notchRef, note, resume, forget, focus } = useNotch()

  return (
    <NotchView
      state={state}
      now={now}
      open={open}
      done={done}
      away={away}
      view={view}
      setView={setView}
      openDetails={openDetails}
      onFocus={focus}
      note={note}
      onResume={resume}
      onForget={forget}
      onSettingsChange={(change) => window.notch.setSettings(change)}
      notchRef={notchRef}
    />
  )
}

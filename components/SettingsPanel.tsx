'use client'

import { useState } from 'react'

import PanelHeader from './PanelHeader'

import { AGENT_IDS, AGENT_LABELS } from '@/app/types'
import type { Settings, SettingsChange } from '@/app/types'

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onSelect: (value: T) => void
}

function Segmented<T extends string>({ label, value, options, onSelect }: SegmentedProps<T>) {
  return (
    <div className='mt-3'>
      <p className='mb-1.5 text-stone-400'>{label}</p>
      <div role='group' aria-label={label} className='flex gap-1 rounded-full bg-[#1f1b19] p-1'>
        {options.map((o) => (
          <button
            key={o.value}
            type='button'
            aria-pressed={value === o.value}
            onClick={() => onSelect(o.value)}
            className={`flex-1 whitespace-nowrap rounded-full px-1 py-1.5 leading-tight ${value === o.value ? 'bg-white/15 font-semibold text-stone-100' : 'text-stone-300 hover:bg-white/[0.07]'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

interface ToggleProps {
  label: string
  checked: boolean
  onToggle: () => void
}

function Toggle({ label, checked, onToggle }: ToggleProps) {
  return (
    <button type='button' role='switch' aria-checked={checked} onClick={onToggle} className='mt-3 flex w-full items-center justify-between gap-3 py-0.5 text-left'>
      <span>{label}</span>
      <span className={`flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition-colors ${checked ? 'bg-[#d97757]' : 'bg-white/15'}`}>
        <span className={`size-4 rounded-full bg-stone-100 transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </span>
    </button>
  )
}

interface Props {
  settings: Settings
  onChange: (change: SettingsChange) => void
  onBack: () => void
}

type Tab = 'look' | 'sounds' | 'sessions'

const TABS: { value: Tab; label: string }[] = [
  { value: 'look', label: 'Look' },
  { value: 'sounds', label: 'Sounds' },
  { value: 'sessions', label: 'Sessions' },
]

// Three short tabs instead of one long scroll, grouped as non-technical people think about it:
// how it looks, what you hear, which sessions it follows. Each tab fits the notch.
export default function SettingsPanel({ settings, onChange, onBack }: Props) {
  const [tab, setTab] = useState<Tab>('look')
  return (
    <div className='pb-4 pt-2.5 text-[11.5px] leading-tight'>
      <PanelHeader title='Settings' onBack={onBack} />
      <div role='tablist' aria-label='Settings sections' className='mt-2.5 flex gap-4'>
        {TABS.map((t) => (
          <button
            key={t.value}
            type='button'
            role='tab'
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={`border-b-2 pb-1 text-[12px] ${tab === t.value ? 'border-[#d97757] font-semibold text-stone-100' : 'border-transparent text-stone-400 hover:text-stone-100'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'look' && (
        <div role='tabpanel' aria-label='Look'>
          <Segmented
            label='How it shows'
            value={settings.display}
            onSelect={(display) => onChange({ display })}
            options={[
              { value: 'minimized', label: 'Small pill' },
              { value: 'always', label: 'Always open' },
              { value: 'hover', label: 'On hover' },
            ]}
          />
          <p className='mt-1.5 text-pretty leading-snug text-stone-400'>
            {settings.display === 'minimized'
              ? 'A small pill. Rest the pointer on it to open it.'
              : settings.display === 'always'
                ? 'Always open at full size.'
                : 'Invisible until you rest the pointer on its spot at the top of the screen.'}
          </p>

          <Segmented
            label='Where on the screen'
            value={settings.position}
            onSelect={(position) => onChange({ position })}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
            ]}
          />

          <Segmented
            label='The two circles show'
            value={settings.ringAgent}
            onSelect={(ringAgent) => onChange({ ringAgent })}
            options={[
              { value: 'claude', label: 'Claude limits' },
              { value: 'codex', label: 'Codex limits' },
            ]}
          />
        </div>
      )}

      {tab === 'sounds' && (
        <div role='tabpanel' aria-label='Sounds'>
          <Segmented
            label='When an AI finishes'
            value={settings.alert}
            onSelect={(alert) => onChange({ alert })}
            options={[
              { value: 'female', label: 'Female voice' },
              { value: 'male', label: 'Male voice' },
              { value: 'chime', label: 'Chime' },
              { value: 'off', label: 'Silent' },
            ]}
          />
          <Toggle label='Remind me when I step away' checked={settings.awayReminder} onToggle={() => onChange({ awayReminder: !settings.awayReminder })} />
          <p className='mt-1 text-pretty leading-snug text-stone-400'>After two minutes away, the notch calls you back with a chime.</p>
        </div>
      )}

      {tab === 'sessions' && (
        <div role='tabpanel' aria-label='Sessions'>
          <Toggle label='Show only while an AI is running' checked={settings.followSessions} onToggle={() => onChange({ followSessions: !settings.followSessions })} />
          <Toggle label='Keep closed sessions to reopen' checked={settings.rememberClosed} onToggle={() => onChange({ rememberClosed: !settings.rememberClosed })} />

          <p className='mb-1.5 mt-3 text-stone-400'>AI apps to watch</p>
          <div role='group' aria-label='AI apps to watch' className='flex gap-1 rounded-full bg-[#1f1b19] p-1'>
            {AGENT_IDS.map((id) => (
              <button
                key={id}
                type='button'
                aria-pressed={settings.agents[id]}
                onClick={() => onChange({ agents: { [id]: !settings.agents[id] } })}
                className={`flex-1 rounded-full px-1 py-1.5 ${settings.agents[id] ? 'bg-white/15 font-semibold text-stone-100' : 'text-stone-400 line-through hover:bg-white/[0.07]'}`}
              >
                {AGENT_LABELS[id]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

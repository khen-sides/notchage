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
    <div className='mt-2'>
      <p className='mb-1 text-white/50'>{label}</p>
      <div role='group' aria-label={label} className='flex gap-1'>
        {options.map((o) => (
          <button
            key={o.value}
            type='button'
            aria-pressed={value === o.value}
            onClick={() => onSelect(o.value)}
            className={`flex-1 rounded-md px-1 py-1 ${value === o.value ? 'bg-white text-black' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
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
    <button type='button' role='switch' aria-checked={checked} onClick={onToggle} className='mt-2 flex w-full items-center justify-between'>
      <span>{label}</span>
      <span className={`flex h-4 w-7 items-center rounded-full px-0.5 ${checked ? 'bg-white' : 'bg-white/20'}`}>
        <span className={`size-3 rounded-full transition-transform ${checked ? 'translate-x-3 bg-black' : 'bg-white/70'}`} />
      </span>
    </button>
  )
}

interface Props {
  settings: Settings
  onChange: (change: SettingsChange) => void
  onBack: () => void
}

export default function SettingsPanel({ settings, onChange, onBack }: Props) {
  return (
    <div className='max-h-[430px] overflow-y-auto border-t border-white/10 pb-3 pt-2 text-[11px] leading-tight'>
      <div className='flex items-center justify-between'>
        <p className='font-semibold'>Settings</p>
        <button type='button' onClick={onBack} className='text-white/60 hover:text-white'>
          Back
        </button>
      </div>

      <Segmented
        label='Display'
        value={settings.display}
        onSelect={(display) => onChange({ display })}
        options={[
          { value: 'minimized', label: 'Minimized' },
          { value: 'always', label: 'Always show' },
          { value: 'hover', label: 'On hover' },
        ]}
      />
      <p className='mt-1 text-white/60'>Minimized is a small pill. On hover is invisible until you rest the pointer on the top edge.</p>

      <Segmented
        label='Position on the top edge'
        value={settings.position}
        onSelect={(position) => onChange({ position })}
        options={[
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ]}
      />

      <Segmented
        label='Rings show usage for'
        value={settings.ringAgent}
        onSelect={(ringAgent) => onChange({ ringAgent })}
        options={[
          { value: 'claude', label: 'Claude' },
          { value: 'codex', label: 'Codex' },
        ]}
      />

      <Segmented
        label='When a session finishes'
        value={settings.alert}
        onSelect={(alert) => onChange({ alert })}
        options={[
          { value: 'female', label: 'Female voice' },
          { value: 'male', label: 'Male voice' },
          { value: 'chime', label: 'Chime' },
          { value: 'off', label: 'Off' },
        ]}
      />

      <Toggle label='Follow my agent sessions' checked={settings.followSessions} onToggle={() => onChange({ followSessions: !settings.followSessions })} />
      <Toggle label='Remember closed sessions' checked={settings.rememberClosed} onToggle={() => onChange({ rememberClosed: !settings.rememberClosed })} />

      <p className='mb-1 mt-3 text-white/50'>Agents to watch</p>
      <div role='group' aria-label='Agents to watch' className='flex gap-1'>
        {AGENT_IDS.map((id) => (
          <button
            key={id}
            type='button'
            aria-pressed={settings.agents[id]}
            onClick={() => onChange({ agents: { [id]: !settings.agents[id] } })}
            className={`flex-1 rounded-md px-1 py-1 ${settings.agents[id] ? 'bg-white text-black' : 'bg-white/10 text-white/50 line-through hover:bg-white/20'}`}
          >
            {AGENT_LABELS[id]}
          </button>
        ))}
      </div>
    </div>
  )
}

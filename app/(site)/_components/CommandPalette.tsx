'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { OS_INFO } from './useDownload'
import type { Build, Os } from './useDownload'

interface Command {
  label: string
  href?: string
  file?: string
}

const SECTIONS: Command[] = [
  { label: 'See the screens', href: '#tour' },
  { label: 'Watch the recording', href: '#watch' },
  { label: 'Compare the three agents', href: '#agents' },
]

interface Props {
  open: boolean
  onClose: () => void
  os: Os
  build: Build | null
}

// A real palette, not a decoration: opens with Ctrl+K, filters as you type, arrows move, Enter runs, Esc closes.
export default function CommandPalette({ open, onClose, os, build }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    if (open) setQuery('')
  }, [open])

  const commands = useMemo(() => (build ? [{ label: `Download for ${OS_INFO[os].name}`, file: build.href }, ...SECTIONS] : SECTIONS), [os, build])
  const matches = useMemo(() => commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase())), [commands, query])

  function run(command: Command) {
    onClose()
    if (command.href) window.location.hash = command.href
    if (command.file) {
      const link = document.createElement('a')
      link.href = command.file
      link.download = ''
      link.click()
    }
  }

  function moveFocus(e: KeyboardEvent<HTMLElement>, delta: number) {
    const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = buttons[Math.min(Math.max(index + delta, 0), buttons.length - 1)]
    if (next) {
      e.preventDefault()
      next.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className='palette'
      aria-label='Command palette'
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
    >
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Jump to a section…'
        aria-label='Search commands'
        className='w-full rounded-t-[10px] border-b border-rule bg-paper px-4 py-3 font-mono text-sm text-ink outline-none placeholder:text-muted'
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') moveFocus(e, 1)
          if (e.key === 'Enter' && matches[0]) run(matches[0])
        }}
      />
      <ul ref={listRef} className='max-h-72 overflow-y-auto p-2'>
        {matches.map((c) => (
          <li key={c.label}>
            <button
              type='button'
              onClick={() => run(c)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') moveFocus(e, 1)
                if (e.key === 'ArrowUp') moveFocus(e, -1)
              }}
              className='flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-paper-2 focus-visible:bg-paper-2'
            >
              <span>{c.label}</span>
              {c.file && <span className='label'>{OS_INFO[os].ext}</span>}
            </button>
          </li>
        ))}
        {matches.length === 0 && <li className='px-3 py-2 text-sm text-muted'>Nothing matches “{query}”.</li>}
      </ul>
    </dialog>
  )
}

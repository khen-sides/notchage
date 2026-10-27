'use client'

import { useEffect, useState } from 'react'

import CommandPalette from './CommandPalette'
import { useDownload } from './useDownload'
import type { Downloads } from './useDownload'

const LINKS = [
  { href: '#tour', label: 'Screens' },
  { href: '#watch', label: 'Video' },
  { href: '#agents', label: 'Agents' },
]

interface Props {
  downloads: Downloads
}

export default function SiteNav({ downloads }: Props) {
  const [open, setOpen] = useState(false)
  const { os, build } = useDownload(downloads)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <header className='sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur'>
        <nav className='wrap flex h-14 items-center justify-between gap-4' aria-label='Main'>
          <div className='flex items-center gap-8'>
            <a href='#top' className='font-display text-lg font-semibold tracking-tight text-ink'>
              Notchage
            </a>
            <ul className='hidden items-center gap-6 md:flex'>
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className='whitespace-nowrap text-sm text-body hover:text-ink'>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={() => setOpen(true)}
              className='flex items-center gap-2 whitespace-nowrap rounded-md border border-rule px-3 py-2 text-sm text-muted hover:border-accent hover:text-ink'
              aria-label='Open the command palette'
            >
              <span className='hidden sm:inline'>Jump to</span>
              <kbd className='font-mono text-xs text-ink'>Ctrl K</kbd>
            </button>
            {build && (
              <a href={build.href} download className='btn btn-primary'>
                Download
              </a>
            )}
          </div>
        </nav>
      </header>
      <CommandPalette open={open} onClose={() => setOpen(false)} os={os} build={build} />
    </>
  )
}

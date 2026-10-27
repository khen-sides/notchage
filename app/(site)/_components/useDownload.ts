'use client'

import { useEffect, useState } from 'react'

export interface Build {
  href: string
  version: string
  bytes: number
  sha256: string
}

export interface Downloads {
  windows: Build | null
  linux: Build | null
}

export type Os = 'windows' | 'linux'

export const OS_INFO = {
  windows: { name: 'Windows', ext: '.exe' },
  linux: { name: 'Linux', ext: '.AppImage' },
}

// Picks the build for the visitor's system. The page is exported statically, so the first render is Windows and the
// real system is read after mount. Android reports "Linux" too but cannot run either file, so it keeps the default.
export function useDownload(downloads: Downloads) {
  const [os, setOs] = useState<Os>('windows')
  useEffect(() => {
    const ua = navigator.userAgent
    if (/Linux/.test(ua) && !/Android/.test(ua)) setOs('linux')
  }, [])
  return { os, build: downloads[os] }
}

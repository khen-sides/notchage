import fs from 'node:fs'
import path from 'node:path'

import DownloadChoice from './DownloadChoice'
import type { Build, Downloads } from './useDownload'

interface Release {
  file: string
  version: string
  bytes: number
  sha256: string
  url?: string
}

// Written by `npm run release`: the Windows build at the top level, the Linux one (if any) under `linux`.
type Latest = Release & { linux?: Release }

// Read at build time, so the exported page carries the real size and checksum.
function readLatest(): Latest | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'downloads', 'latest.json'), 'utf8'))
  } catch {
    return null
  }
}

// Where a button points: the url written into latest.json (a file hosted elsewhere), else the copy served by this site.
// NEXT_PUBLIC_INSTALLER_URL overrides the Windows link at build time. The big files are git-ignored, so a site that
// deploys from git has no local copy: it needs the url.
function toBuild(r: Release | undefined, override?: string): Build | null {
  if (!r) return null
  return { href: override || r.url || `/downloads/${r.file}`, version: r.version, bytes: r.bytes, sha256: r.sha256 }
}

export function getInstaller(): { downloads: Downloads } {
  const latest = readLatest()
  return { downloads: { windows: toBuild(latest ?? undefined, process.env.NEXT_PUBLIC_INSTALLER_URL), linux: toBuild(latest?.linux) } }
}

export default function DownloadButton() {
  return <DownloadChoice downloads={getInstaller().downloads} />
}

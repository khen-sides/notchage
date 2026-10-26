import fs from 'node:fs'
import path from 'node:path'

interface Latest {
  file: string
  version: string
  bytes: number
  sha256: string
  url?: string
}

// Written by `npm run release`. Read at build time, so the exported page carries the real size and checksum.
function readLatest(): Latest | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'downloads', 'latest.json'), 'utf8'))
  } catch {
    return null
  }
}

// Where the button points: NEXT_PUBLIC_INSTALLER_URL if set at build time, else the url written into latest.json
// (an installer hosted elsewhere), else the copy served by this site. The 116 MB file is git-ignored, so a site that
// deploys from git has no local copy: it needs one of the first two.
export function getInstaller() {
  const latest = readLatest()
  const href = process.env.NEXT_PUBLIC_INSTALLER_URL || latest?.url || (latest ? `/downloads/${latest.file}` : null)
  return { latest, href }
}

export default function DownloadButton() {
  const { latest, href } = getInstaller()

  if (!href) {
    return (
      <p className='max-w-[22rem] text-sm text-muted'>
        The installer has not been built yet. Run <code className='font-mono text-ink'>npm run release</code> to add it here.
      </p>
    )
  }

  const size = latest ? `${Math.round(latest.bytes / 1048576)} MB` : null

  return (
    <div>
      <a href={href} download className='btn btn-primary'>
        Download for Windows
      </a>
      <p className='mt-3 text-sm text-muted'>
        {latest ? `Version ${latest.version} · ` : ''}Windows 10 and 11{size ? ` · ${size}` : ''}
      </p>
      <p className='mt-1 max-w-[26rem] text-sm text-muted'>Not code-signed, so Windows SmartScreen will warn. Choose More info, then Run anyway.</p>
      {latest && (
        <details className='mt-2 max-w-[26rem] text-sm text-muted'>
          <summary className='cursor-pointer'>Verify the download</summary>
          <p className='mt-1 break-all text-xs'>
            SHA-256 <code className='font-mono text-ink'>{latest.sha256}</code>
          </p>
        </details>
      )}
    </div>
  )
}

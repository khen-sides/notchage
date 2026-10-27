'use client'

import { OS_INFO, useDownload } from './useDownload'
import type { Downloads } from './useDownload'

export default function DownloadChoice({ downloads }: { downloads: Downloads }) {
  const { os, build } = useDownload(downloads)
  const { name } = OS_INFO[os]

  const other = os === 'windows' ? 'linux' : 'windows'

  if (!build) {
    const fallback = downloads[other]
    return (
      <p className='max-w-[22rem] text-sm text-muted'>
        {fallback ? (
          <>
            There is no {name} download yet.{' '}
            <a href={fallback.href} download className='link'>
              Download for {OS_INFO[other].name} ({OS_INFO[other].ext})
            </a>
          </>
        ) : (
          <>
            The installer has not been built yet. Run <code className='font-mono text-ink'>npm run release</code> to add it here.
          </>
        )}
      </p>
    )
  }

  const size = `${Math.round(build.bytes / 1048576)} MB`

  return (
    <div>
      <a href={build.href} download className='btn btn-primary'>
        Download for {name}
      </a>
      <p className='mt-3 text-sm text-muted'>
        Version {build.version} · {os === 'windows' ? 'Windows 10 and 11' : 'Linux, any distribution'} · {size}
      </p>
      <p className='mt-1 max-w-[26rem] text-sm text-muted'>
        {os === 'windows' ? 'Not code-signed, so Windows SmartScreen will warn. Choose More info, then Run anyway.' : 'Make the file executable (chmod +x Notchage-*.AppImage), then run it.'}
      </p>
      {downloads[other] && (
        <p className='mt-1 text-sm text-muted'>
          <a href={downloads[other].href} download className='link'>
            Download for {OS_INFO[other].name} ({OS_INFO[other].ext})
          </a>
        </p>
      )}
      <details className='mt-2 max-w-[26rem] text-sm text-muted'>
        <summary className='cursor-pointer'>Verify the download</summary>
        <p className='mt-1 break-all text-xs'>
          SHA-256 <code className='font-mono text-ink'>{build.sha256}</code>
        </p>
      </details>
    </div>
  )
}

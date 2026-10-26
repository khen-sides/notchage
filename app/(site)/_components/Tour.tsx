'use client'

import { useEffect, useState } from 'react'

import StaticNotch from '../_demo/StaticNotch'

type Frame = 'main' | 'details' | 'settings' | 'done'

const FRAMES: { frame: Frame; caption: string }[] = [
  { frame: 'main', caption: 'Rest the pointer on the pill and it opens: both limits, when they reset, and every session with its state.' },
  { frame: 'details', caption: 'Double-click a ring for every limit, your plan and, when it applies, extra usage. Codex sits below Claude.' },
  { frame: 'settings', caption: 'Settings live in the notch itself: display mode, side of the screen, which agent the rings follow, which agents to watch.' },
  { frame: 'done', caption: 'When a session finishes you get a chime, the session name spoken aloud, and a green label.' },
]

function Shot({ frame, caption, now }: { frame: Frame; caption: string; now: number | null }) {
  return (
    <figure>
      <div className='frame'>
        <div className='frame-screen flex justify-center'>{now !== null && <StaticNotch frame={frame} now={now} />}</div>
      </div>
      <figcaption className='mt-3 max-w-[32rem] text-sm text-muted'>{caption}</figcaption>
    </figure>
  )
}

// The stills are drawn after hydration: they show relative times and local clock times, which differ between the
// machine that exports the page and the visitor's.
export default function Tour() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => setNow(Date.now()), [])

  return (
    <section id='tour' className='wrap scroll-mt-20 border-t border-rule py-16 sm:py-20'>
      <h2 className='text-[clamp(1.75rem,3vw+0.5rem,2.75rem)]'>The screens, as built</h2>
      <p className='mt-3 max-w-[36rem]'>Four captures of the real interface. The demo above runs the same code.</p>
      <div className='mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'>
        <div className='grid content-start gap-10'>
          <Shot {...FRAMES[0]} now={now} />
          <Shot {...FRAMES[3]} now={now} />
        </div>
        <div className='grid content-start gap-10'>
          <Shot {...FRAMES[1]} now={now} />
          <Shot {...FRAMES[2]} now={now} />
        </div>
      </div>
    </section>
  )
}

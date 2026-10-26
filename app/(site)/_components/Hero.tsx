import DemoStage from '../_demo/DemoStage'

import DownloadButton from './DownloadButton'

export default function Hero() {
  return (
    <section id='top' className='wrap grid items-start gap-10 pb-16 pt-12 sm:pb-20 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:pb-24 lg:pt-16'>
      <div>
        <p className='label'>Windows · Claude Code · Codex · OpenCode</p>
        <h1 className='mt-4 text-[clamp(2.5rem,5vw+0.5rem,4.5rem)]'>Your coding agents, in a notch.</h1>
        <p className='mt-6 max-w-[34rem] text-lg'>
          Notchage pins a small notch to the top of your Windows screen. It shows how much Claude Code or Codex limit you have left, lists every agent session you have running, and says the
          session&rsquo;s name out loud when one finishes.
        </p>
        <div className='mt-8 flex flex-wrap items-start gap-x-6 gap-y-4'>
          <DownloadButton />
          <a href='#watch' className='link mt-3'>
            Watch the recording
          </a>
        </div>
      </div>

      <div className='min-w-0'>
        <DemoStage variant='inline' />
        <p className='mt-3 text-sm text-muted'>
          This is the real notch interface running here on sample data. Rest the pointer on the small pill at the top, then double-click a ring. On a touch screen, use <em>Open the notch</em>.
        </p>
      </div>
    </section>
  )
}

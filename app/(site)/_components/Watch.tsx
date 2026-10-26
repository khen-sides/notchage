export default function Watch() {
  return (
    <section id='watch' className='wrap scroll-mt-20 border-t border-rule py-16 sm:py-20'>
      <div className='grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14'>
        <div>
          <h2 className='text-[clamp(1.75rem,3vw+0.5rem,2.75rem)]'>Watch it in use</h2>
          <p className='mt-3'>
            A recording of the demo page in a real Chromium window, driven by a Playwright script: pointer to the pill, a session starting and finishing, the details panel, then the settings.
          </p>
          <p className='mt-3 text-sm text-muted'>No sound: the chime and the spoken name are on in the app, off in the browser demo.</p>
        </div>
        <figure className='min-w-0'>
          <video className='w-full rounded-[10px] border border-rule bg-graphite' controls preload='metadata' playsInline poster='/demo-poster.png'>
            <source src='/demo.mp4' type='video/mp4' />
            <source src='/demo.webm' type='video/webm' />
            Your browser cannot play this video. The recording is at /demo.webm.
          </video>
        </figure>
      </div>
    </section>
  )
}

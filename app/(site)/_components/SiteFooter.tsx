export default function SiteFooter() {
  return (
    <footer className='border-t border-rule'>
      <div className='wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6 text-sm text-muted'>
        <p>
          <span className='font-display font-semibold text-ink'>Notchage</span> · a personal tool by Khen Harold Paler · Windows 10 and 11 ·{' '}
          <a href='/privacy' className='link'>
            Privacy
          </a>
        </p>
        <p className='label'>Claude and Codex are their makers&rsquo; marks. Not affiliated.</p>
      </div>
    </footer>
  )
}

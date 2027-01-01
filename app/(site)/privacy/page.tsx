import SiteFooter from '../_components/SiteFooter'

export const metadata = { title: 'Privacy policy · Notchage', description: 'What Notchage reads on your PC, what it sends, and what it stores.' }

// Set NEXT_PUBLIC_CONTACT_EMAIL when building to show a contact address. Nothing is invented if it is not set.
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL

const code = 'font-mono text-[0.9em] text-ink'

export default function PrivacyPage() {
  return (
    <>
      <header className='border-b border-rule'>
        <nav className='wrap flex h-14 items-center' aria-label='Main'>
          <a href='/' className='font-display text-lg font-semibold tracking-tight text-ink'>
            Notchage
          </a>
        </nav>
      </header>

      <main className='wrap max-w-[46rem] py-12 sm:py-16'>
        <h1 className='text-[clamp(2rem,4vw+0.5rem,3.25rem)]'>Privacy policy</h1>
        <p className='label mt-3'>Last updated 27 October 2026</p>
        <p className='mt-6 text-lg'>
          Notchage runs on your PC. It has no accounts, no analytics and no servers of its own, and the developer receives no data from it.
        </p>

        <h2 className='mt-12 text-2xl'>What it reads on your PC</h2>
        <ul className='mt-4 grid gap-3'>
          <li>
            <strong className='text-ink'>Claude Code:</strong> the session files in <code className={code}>~\.claude\sessions</code> (the session name, its folder, and whether it is working), the small subagent status files in{' '}
            <code className={code}>~\.claude\projects</code> (whether a background subagent is still running), the optional usage file{' '}
            <code className={code}>~\.claude\notch-usage.json</code> that a status line script you add yourself writes, and the Claude Code login file <code className={code}>~\.claude\.credentials.json</code>.
          </li>
          <li>
            <strong className='text-ink'>Codex:</strong> the session logs under <code className={code}>~\.codex\sessions</code>. It reads the first line for the project folder and the end of the newest log for the usage limits Codex
            records.
          </li>
          <li>
            <strong className='text-ink'>OpenCode:</strong> its local database <code className={code}>~\.local\share\opencode\opencode.db</code>, opened read-only, for session titles, folders and when they were last updated.
          </li>
        </ul>
        <p className='mt-4'>
          To remember a Claude Code session whose terminal you closed, it reads the end of that session&rsquo;s conversation file in <code className={code}>~.claudeprojects</code>, only to find the conversation&rsquo;s title, and keeps
          that title, the session id and its folder.
        </p>
        <p className='mt-4'>It only picks out the fields above. Anything you typed to an AI agent, and anything it replied, can sit in those files, and Notchage does not store it, show it or send it anywhere.</p>

        <h2 className='mt-12 text-2xl'>What it runs</h2>
        <p className='mt-4'>
          Only when you click a closed session, Notchage opens a new terminal window in that session&rsquo;s folder and runs <code className={code}>claude --resume</code> with its id. It never closes or changes a window or program that is already
          open, and it does not end any process.
        </p>

        <h2 className='mt-12 text-2xl'>What it sends</h2>
        <ul className='mt-4 grid gap-3'>
          <li>Nothing goes to the developer.</li>
          <li>
            Only when the optional usage file is missing or more than 30 minutes old, Notchage makes one HTTPS request to <code className={code}>api.anthropic.com</code> for your Claude usage numbers, using your own Claude Code
            sign-in token. The token goes to Anthropic and nowhere else, and Notchage does not write it down or log it. Anthropic&rsquo;s own privacy policy covers that request. If you have never signed in to Claude
            Code, no request is made.
          </li>
          <li>Spoken session names use the speech voices already on your PC. Nothing is sent for that.</li>
        </ul>

        <h2 className='mt-12 text-2xl'>What it stores</h2>
        <p className='mt-4'>
          Three small files in the app&rsquo;s data folder on your PC: <code className={code}>settings.json</code> (your choices in Settings) and <code className={code}>usage-cache.json</code> (the last usage numbers and your plan
          name, so the notch is not empty after a restart) and <code className={code}>closed-sessions.json</code> (up to 10 closed sessions from the last 24 hours, so you can resume them; the Remember closed sessions switch in Settings turns this off and clears it). Nothing is stored anywhere else. Uninstalling the app and deleting that folder removes them.
        </p>

        <h2 className='mt-12 text-2xl'>Children</h2>
        <p className='mt-4'>Notchage is a developer tool and is not directed at children.</p>

        <h2 className='mt-12 text-2xl'>Changes</h2>
        <p className='mt-4'>If this policy changes, the date at the top changes with it.</p>

        {CONTACT && (
          <>
            <h2 className='mt-12 text-2xl'>Contact</h2>
            <p className='mt-4'>
              <a className='link' href={`mailto:${CONTACT}`}>
                {CONTACT}
              </a>
            </p>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  )
}

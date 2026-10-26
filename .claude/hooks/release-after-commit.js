// PostToolUse hook for Bash: after a successful `git commit` that changed app code, tell Claude to run the release skill.
// Release commits ("release: ...") and commits that only touch docs, tests, store files or .claude are skipped.
const { execFileSync } = require('child_process')

const SKIP = /^(README\.md|store\/|e2e\/|scripts\/|\.claude\/|playwright|public\/downloads\/latest\.json)/

let input = ''
process.stdin.on('data', (chunk) => (input += chunk))
process.stdin.on('end', () => {
  try {
    const event = JSON.parse(input)
    const command = event.tool_input?.command || ''
    if (!/\bgit\s+commit\b/.test(command) || /--dry-run/.test(command)) return
    const message = execFileSync('git', ['log', '-1', '--format=%s'], { encoding: 'utf8' }).trim()
    if (/^release:/i.test(message)) return
    const files = execFileSync('git', ['show', '--name-only', '--format=', 'HEAD'], { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean)
    if (!files.some((f) => !SKIP.test(f))) return
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PostToolUse',
          additionalContext: `A commit that changes the app was just made ("${message}"). Run the release skill now: tests, version bump, build, GitHub release, commit latest.json. Do not wait for the user to ask.`,
        },
      }),
    )
  } catch {
    // never block a commit because the hook could not decide
  }
})

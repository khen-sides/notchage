const ROWS: { label: string; cells: [string, string, string] }[] = [
  { label: 'Sessions come from', cells: ['Live processes, with a real busy or idle status', 'Rollout logs written in the last 30 minutes', 'Sessions updated in the last 30 minutes'] },
  { label: 'Counts as working', cells: ['The session says busy', 'Log written in the last 20 seconds', 'Updated in the last 2 minutes'] },
  { label: 'Usage rings', cells: ['Yes', 'Yes, from the limits Codex records in its own logs', 'No: plan limits need credentials the notch does not read'] },
  { label: 'Tested on real data', cells: ['Yes', 'No: built from sample logs, Codex is not installed on the build machine', 'Sessions, yes'] },
]

const HEADS = ['Claude Code', 'Codex', 'OpenCode']

export default function Agents() {
  return (
    <section id='agents' className='wrap scroll-mt-20 border-t border-rule py-16 sm:py-20'>
      <h2 className='text-[clamp(1.75rem,3vw+0.5rem,2.75rem)]'>Three agents, one notch</h2>
      <p className='mt-3 max-w-[38rem]'>
        Each agent has its own reader and every reader only looks at local files. Turn any of them off in Settings and its files are no longer read.
      </p>

      {/* Wide screens: one comparison table. */}
      <table className='mt-10 hidden w-full border-collapse text-left text-[0.9375rem] md:table'>
        <thead>
          <tr className='border-b border-rule'>
            <th className='w-[18%] py-3 pr-4'>
              <span className='sr-only'>Property</span>
            </th>
            {HEADS.map((h) => (
              <th key={h} scope='col' className='py-3 pr-4 font-display text-lg font-semibold text-ink'>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className='border-b border-rule align-top'>
              <th scope='row' className='label py-4 pr-4 font-normal'>
                {row.label}
              </th>
              {row.cells.map((cell, i) => (
                <td key={HEADS[i]} className='py-4 pr-4'>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phones: one block per agent, so no column is ever cut off. */}
      <div className='mt-10 grid gap-8 md:hidden'>
        {HEADS.map((head, i) => (
          <section key={head} aria-label={head}>
            <h3 className='border-b border-rule pb-2 text-xl'>{head}</h3>
            <dl>
              {ROWS.map((row) => (
                <div key={row.label} className='border-b border-rule py-3'>
                  <dt className='label'>{row.label}</dt>
                  <dd className='mt-1'>{row.cells[i]}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </section>
  )
}

import DemoStage from '../_demo/DemoStage'

export const metadata = { title: 'Notchage demo', robots: { index: false } }

// A clean, full-width stage with captions and a visible pointer. The Playwright recording drives this page.
export default function DemoPage() {
  return (
    <main className='mx-auto max-w-[1200px] px-10 py-6'>
      <DemoStage variant='recording' />
    </main>
  )
}

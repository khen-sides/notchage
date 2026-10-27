import Agents from './_components/Agents'
import { getInstaller } from './_components/DownloadButton'
import Hero from './_components/Hero'
import SiteFooter from './_components/SiteFooter'
import SiteNav from './_components/SiteNav'
import Tour from './_components/Tour'
import Watch from './_components/Watch'

export default function LandingPage() {
  const { downloads } = getInstaller()

  return (
    <>
      <SiteNav downloads={downloads} />
      <main>
        <Hero />
        <Tour />
        <Watch />
        <Agents />
      </main>
      <SiteFooter />
    </>
  )
}

import { AboutSection } from './components/AboutSection'
import { CountriesSection } from './components/CountriesSection'
import { FormatsSection } from './components/FormatsSection'
import { Hero } from './components/Hero'
import { LatestSection } from './components/LatestSection'
import { TopicsSection } from './components/TopicsSection'

export default function HomePage() {
  return (
    <>
      <Hero />
      <LatestSection />
      <CountriesSection />
      <FormatsSection />
      <TopicsSection />
      <AboutSection />
    </>
  )
}

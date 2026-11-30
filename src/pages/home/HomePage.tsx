import { AboutSection } from './components/AboutSection'
import { CountriesSection } from './components/CountriesSection'
import { FormatsSection } from './components/FormatsSection'
import { Hero } from './components/Hero'
import { LatestSection } from './components/LatestSection'
import { ThemesSection } from './components/ThemesSection'

export default function HomePage() {
  return (
    <>
      <Hero />
      <FormatsSection />
      <ThemesSection />
      <CountriesSection />
      <LatestSection />
      <AboutSection />
    </>
  )
}

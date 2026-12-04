import { CountriesSection } from '@/features/countries/components/CountriesSection'
import { AboutSection } from './components/AboutSection'
import { FormatsSection } from './components/FormatsSection'
import { Hero } from './components/Hero'
import { LatestSection } from './components/LatestSection'
import { ThemesSection } from './components/ThemesSection'

export default function HomePage() {
  return (
    <>
      <Hero />
      <LatestSection />
      <FormatsSection />
      <CountriesSection />
      <ThemesSection />
      <AboutSection />
    </>
  )
}

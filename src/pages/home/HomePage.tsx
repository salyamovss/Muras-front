import { CountriesSection } from '@/features/countries/components/CountriesSection'
import { AboutSection } from './components/AboutSection'
import { FormatsSection } from './components/FormatsSection'
import { Intro } from './components/Intro'
import { LatestSection } from './components/LatestSection'
import { ThemesSection } from './components/ThemesSection'

export default function HomePage() {
  return (
    <>
      <Intro />
      <FormatsSection />
      <LatestSection />
      <ThemesSection />
      <CountriesSection />
      <AboutSection />
    </>
  )
}

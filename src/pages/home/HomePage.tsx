import { useRef } from 'react'
import { CountriesSection } from '@/features/countries/components/CountriesSection'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { AboutSection } from './components/AboutSection'
import { FormatsSection } from './components/FormatsSection'
import { Hero } from './components/Hero'
import { LatestSection } from './components/LatestSection'
import { ThemesSection } from './components/ThemesSection'
import { useScrollReveal } from './lib/useScrollReveal'
import styles from './HomePage.module.css'

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null)
  useScrollReveal(pageRef)
  useDocumentTitle()

  return (
    <div ref={pageRef} className={styles.page}>
      <Hero />
      <LatestSection />
      <FormatsSection />
      <CountriesSection />
      <ThemesSection />
      <AboutSection />
    </div>
  )
}

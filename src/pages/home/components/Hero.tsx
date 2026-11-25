import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { routes } from '@/shared/config/routes'
import { Container, Ornament, SearchForm } from '@/shared/ui'
import { Tunduk } from './Tunduk'
import styles from './Hero.module.css'

export function Hero() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleSearch = (value: string) => {
    navigate(value ? `${routes.catalog}?q=${encodeURIComponent(value)}` : routes.catalog)
  }

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Tunduk className={styles.tunduk} />
      <Container className={styles.inner}>
        <h1 id="hero-title" className={styles.title}>
          {t('home.title')}
        </h1>
        <p className={styles.lead}>{t('home.lead')}</p>
        <SearchForm tone="dark" onSearch={handleSearch} className={styles.search} />
        <p className={styles.hint}>{t('home.searchHint')}</p>
      </Container>
      <Ornament className={styles.ornament} />
    </section>
  )
}

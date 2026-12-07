import { useTranslation } from 'react-i18next'
import { MaterialCard } from '@/features/materials/components/MaterialCard/MaterialCard'
import { MaterialGrid } from '@/features/materials/components/MaterialGrid/MaterialGrid'
import { usePublicRecommendations } from '@/features/recommendations/queries'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, ErrorState, SectionHeader } from '@/shared/ui'
import styles from './LatestSection.module.css'

const LATEST_COUNT = 8

export function LatestSection() {
  const { t } = useTranslation()
  const { data, isPending, isError, refetch, error } = usePublicRecommendations(LATEST_COUNT)

  return (
    <section className={styles.section} aria-labelledby="latest-title">
      <Container>
        <SectionHeader
          align="center"
          id="latest-title"
          title={t('home.latestTitle')}
          action={
            <ButtonLink to={routes.catalog} variant="secondary">
              {t('home.allMaterials')}
            </ButtonLink>
          }
        />
        {isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isPending ? (
          <MaterialGrid.Skeleton count={4} />
        ) : data.length === 0 ? (
          <p className={styles.empty}>{t('home.latestEmpty')}</p>
        ) : (
          <MaterialGrid data-reveal="stagger">
            {data.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </MaterialGrid>
        )}
      </Container>
    </section>
  )
}

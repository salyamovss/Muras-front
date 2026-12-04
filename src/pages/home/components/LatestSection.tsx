import { useTranslation } from 'react-i18next'
import { MaterialCard } from '@/features/materials/components/MaterialCard/MaterialCard'
import { MaterialGrid } from '@/features/materials/components/MaterialGrid/MaterialGrid'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, ErrorState, SectionHeader } from '@/shared/ui'
import { useHomeRecommendations } from './recommendations'
import styles from './LatestSection.module.css'

export function LatestSection() {
  const { t } = useTranslation()
  const { data, isPending, isError, refetch } = useHomeRecommendations()
  // the first one is already shown at the top of the page
  const rest = data?.slice(1) ?? []

  if (data && data.length === 1) return null

  return (
    <section className={styles.section} aria-labelledby="latest-title">
      <Container>
        <SectionHeader
          id="latest-title"
          title={t('home.latestTitle')}
          action={
            <ButtonLink to={routes.catalog} variant="link">
              {t('home.allMaterials')}
            </ButtonLink>
          }
        />
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : isPending ? (
          <MaterialGrid.Skeleton count={4} />
        ) : rest.length === 0 ? (
          <p className={styles.empty}>{t('home.latestEmpty')}</p>
        ) : (
          <MaterialGrid>
            {rest.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </MaterialGrid>
        )}
      </Container>
    </section>
  )
}

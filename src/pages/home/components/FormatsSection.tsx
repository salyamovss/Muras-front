import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { MATERIAL_TYPES, materialTypeIcon } from '@/features/materials/lib/materialTypeIcon'
import { useMaterialTypeCounts } from '@/features/materials/queries'
import { routes } from '@/shared/config/routes'
import { Container, Icon, Skeleton } from '@/shared/ui'
import styles from './FormatsSection.module.css'

export function FormatsSection() {
  const { t } = useTranslation()
  const counts = useMaterialTypeCounts()

  return (
    <section className={styles.section} aria-labelledby="formats-title">
      <Container>
        <h2 id="formats-title" className="visually-hidden">
          {t('home.formatsTitle')}
        </h2>
        <ul className={styles.list}>
          {MATERIAL_TYPES.map((type) => {
            const count = counts[type]
            return (
              <li key={type}>
                <Link to={`${routes.catalog}?type=${type}`} className={styles.item}>
                  <Icon name={materialTypeIcon[type]} size={22} className={styles.icon} />
                  <span className={styles.text}>
                    <span className={styles.label}>{t(`materialTypesPlural.${type}`)}</span>
                    <span className={styles.count}>
                      {count === undefined ? (
                        <Skeleton width="5em" height="0.9em" />
                      ) : (
                        t('materials.count', { count })
                      )}
                    </span>
                  </span>
                  <Icon name="chevronRight" size={18} className={styles.arrow} />
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

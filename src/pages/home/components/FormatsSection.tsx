import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { MATERIAL_TYPES, materialTypeIcon } from '@/features/materials/lib/materialTypeIcon'
import { useMaterialTypeCounts } from '@/features/materials/queries'
import { routes } from '@/shared/config/routes'
import { Container, Icon, SectionHeader } from '@/shared/ui'
import styles from './FormatsSection.module.css'

export function FormatsSection() {
  const { t } = useTranslation()
  const counts = useMaterialTypeCounts()

  return (
    <section className={styles.section} aria-labelledby="formats-title">
      <Container>
        <SectionHeader id="formats-title" title={t('home.formatsTitle')} />
        <ul className={styles.list}>
          {MATERIAL_TYPES.map((type) => (
            <li key={type}>
              <Link to={`${routes.catalog}?type=${type}`} className={styles.item}>
                <span className={styles.icon}>
                  <Icon name={materialTypeIcon[type]} size={26} />
                </span>
                <span className={styles.label}>{t(`materialTypesPlural.${type}`)}</span>
                <span className={styles.count}>
                  {counts[type] !== undefined && t('materials.count', { count: counts[type] })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { MATERIAL_TYPES, materialTypeIcon } from '@/features/materials/lib/materialTypeIcon'
import { useMaterialTypeCounts } from '@/features/materials/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Container, Icon, SectionHeader } from '@/shared/ui'
import styles from './FormatsSection.module.css'

export function FormatsSection() {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const counts = useMaterialTypeCounts()

  return (
    <section className={styles.section} aria-labelledby="formats-title">
      <Container>
        <SectionHeader
          align="center"
          id="formats-title"
          eyebrow={t('home.formatsEyebrow')}
          title={t('home.formatsTitle')}
          lead={t('home.formatsLead')}
        />
        <ul className={styles.list}>
          {MATERIAL_TYPES.map((type) => (
            <li key={type}>
              <Link to={`${routes.catalog}?type=${type}`} className={styles.item}>
                <span className={styles.top}>
                  <span className={styles.icon}>
                    <Icon name={materialTypeIcon[type]} size={20} />
                  </span>
                  <span className={styles.count}>
                    {counts[type] !== undefined && counts[type].toLocaleString(language)}
                  </span>
                </span>
                <span className={styles.label}>{t(`materialTypesPlural.${type}`)}</span>
                <span className={styles.description}>{t(`home.formatDescriptions.${type}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

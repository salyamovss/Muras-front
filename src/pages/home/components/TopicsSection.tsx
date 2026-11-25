import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { routes } from '@/shared/config/routes'
import { Container, SectionHeader } from '@/shared/ui'
import styles from './TopicsSection.module.css'

export function TopicsSection() {
  const { t } = useTranslation()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()

  if (!categories?.length) return null

  return (
    <section className={styles.section} aria-labelledby="topics-title">
      <Container>
        <SectionHeader id="topics-title" title={t('home.topicsTitle')} />
        <ul className={styles.list}>
          {categories.map((category) => (
            <li key={category.id}>
              <Link to={`${routes.catalog}?category=${category.slug}`} className={styles.topic}>
                {categoryName(category)}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

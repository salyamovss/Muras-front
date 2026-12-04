import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { useAuthorLetters, useAuthors } from '@/features/authors/queries'
import type { Author } from '@/features/authors/types'
import { useCountries, useCountryName } from '@/features/countries/queries'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import {
  Container,
  ErrorState,
  Icon,
  PageHeader,
  Pagination,
  SearchForm,
  Skeleton,
} from '@/shared/ui'
import styles from './AuthorsPage.module.css'

export default function AuthorsPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  useDocumentTitle(t('authors.title'))

  const search = searchParams.get('q') ?? ''
  const letter = searchParams.get('letter') ?? ''
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const { data, isPending, isError, refetch } = useAuthors(
    { search: search || undefined, letter: letter || undefined },
    page - 1,
  )
  const { data: letters } = useAuthorLetters()

  const update = (next: { q?: string; letter?: string; page?: number }) => {
    const merged = { q: search, letter, page: 1, ...next }
    const query = new URLSearchParams()
    if (merged.q) query.set('q', merged.q)
    if (merged.letter) query.set('letter', merged.letter)
    if (merged.page > 1) query.set('page', String(merged.page))
    setSearchParams(query)
  }

  const goToPage = (next: number) => {
    update({ page: next })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <PageHeader title={t('authors.title')}>
        <div className={styles.searchBox}>
          <SearchForm
            key={search}
            defaultValue={search}
            placeholder={t('authors.searchPlaceholder')}
            onSearch={(q) => update({ q, letter: '' })}
          />
        </div>
        {letters && letters.length > 1 && (
          <ul className={styles.letters} aria-label={t('authors.alphabet')}>
            <li>
              <button
                type="button"
                className={cx(styles.letter, !letter && styles.letterActive)}
                aria-pressed={!letter}
                onClick={() => update({ letter: '' })}
              >
                {t('authors.all')}
              </button>
            </li>
            {letters.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  className={cx(styles.letter, letter === item && styles.letterActive)}
                  aria-pressed={letter === item}
                  onClick={() => update({ letter: item, q: '' })}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        )}
      </PageHeader>

      <Container className={styles.body}>
        {isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : isPending ? (
          <ul className={styles.grid} aria-busy="true">
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index} className={styles.skeleton}>
                <Skeleton width="70%" height="1.3em" />
                <Skeleton width="40%" height="0.9em" />
              </li>
            ))}
          </ul>
        ) : data.items.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t('authors.emptyTitle')}</h2>
            <p>{t('authors.emptyText')}</p>
          </div>
        ) : (
          <>
            <ul className={styles.grid}>
              {data.items.map((author) => (
                <li key={author.name}>
                  <AuthorCard author={author} />
                </li>
              ))}
            </ul>
            <div className={styles.pagination}>
              <Pagination page={page} totalPages={data.totalPages} onChange={goToPage} />
            </div>
          </>
        )}
      </Container>
    </>
  )
}

function AuthorCard({ author }: { author: Author }) {
  const { t } = useTranslation()
  const { data: countries } = useCountries()
  const countryName = useCountryName()
  const country = countries?.find((item) => item.code === author.countryCode)

  return (
    <Link to={routes.author(author.name)} className={styles.card}>
      <span className={styles.name}>{author.name}</span>
      <span className={styles.meta}>
        {[country && countryName(country), t('materials.count', { count: author.materialsCount })]
          .filter(Boolean)
          .join(' · ')}
      </span>
      <Icon name="chevronRight" size={18} className={styles.arrow} />
    </Link>
  )
}

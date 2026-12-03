import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PublicMaterial, SearchMatchField } from '../../types'
import styles from './MaterialCard.module.css'

interface SearchMatchInfoProps {
  material: PublicMaterial
  search: string
  keywords: string | null
  placeOfOrigin: string | null
  source: string | null
  rightsHolder: string | null
}

// эти поля и так видны на карточке, отдельно их не показываем
const VISIBLE_ON_CARD: SearchMatchField[] = ['title', 'author', 'period']
const LABEL_ONLY: SearchMatchField[] = ['category', 'country', 'type', 'language']

export function SearchMatchInfo({
  material,
  search,
  keywords,
  placeOfOrigin,
  source,
  rightsHolder,
}: SearchMatchInfoProps) {
  const { t } = useTranslation()
  const match = material.searchMatch
  if (!match || match.fields.length === 0) return null

  const words = search.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const values: Partial<Record<SearchMatchField, string | null>> = {
    source,
    rightsHolder,
    keywords,
    place: placeOfOrigin,
  }
  const lines = match.fields
    .filter((field) => values[field])
    .map((field) => ({ field, value: values[field] as string }))
  const labels = match.fields.filter((field) => LABEL_ONLY.includes(field))
  const onlyVisible = match.fields.every((field) => VISIBLE_ON_CARD.includes(field))

  if (onlyVisible) return null

  return (
    <div className={styles.match}>
      {match.snippet && <p className={styles.snippet}>…{markSnippet(match.snippet)}…</p>}
      {lines.map(({ field, value }) => (
        <p key={field} className={styles.matchLine}>
          <span className={styles.matchLabel}>{t(`searchMatch.${field}`)}:</span>{' '}
          {markWords(value, words)}
        </p>
      ))}
      {labels.length > 0 && (
        <p className={styles.matchLine}>
          <span className={styles.matchLabel}>{t('searchMatch.foundIn')}:</span>{' '}
          {labels.map((field) => t(`searchMatch.${field}`)).join(', ')}
        </p>
      )}
    </div>
  )
}

function markSnippet(snippet: string): ReactNode[] {
  return snippet
    .split(/⟦(.*?)⟧/g)
    .map((part, index) =>
      index % 2 === 1 ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>,
    )
}

function markWords(value: string, words: string[]): ReactNode[] {
  if (words.length === 0) return [value]
  const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const pattern = new RegExp(`((?:${escaped.join('|')})[\\p{L}\\p{N}]*)`, 'giu')
  return value
    .split(pattern)
    .map((part, index) =>
      index % 2 === 1 ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>,
    )
}

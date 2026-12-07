import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useFromHere } from '@/features/admin-materials/backLink'
import type { AdminMaterial } from '@/features/admin-materials/types'
import { usePublicMaterials } from '@/features/materials/queries'
import type { MaterialTypeCode, PublicMaterial } from '@/features/materials/types'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { MAX_RECOMMENDATIONS } from '@/features/recommendations/api'
import { useRecommendations, useSaveRecommendations } from '@/features/recommendations/queries'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate } from '@/shared/lib/format'
import { pickByLanguage } from '@/shared/lib/translations'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ErrorState, Panel, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './RecommendationsPage.module.css'

interface Item {
  id: string
  translations: { languageCode: string; title: string | null }[]
  originalTitle: string | null
  materialTypeCode: MaterialTypeCode | null
  publishedAt: string | null
  isPublic: boolean
}

// Saved list comes from the admin API, candidates from the public catalog,
// so admins with access to this page don't need the superadmin materials list
const fromSaved = (material: AdminMaterial): Item => ({
  ...material,
  isPublic:
    material.materialStatus === 'PUBLISHED' || material.materialStatus === 'DELETE_REQUESTED',
})

const fromPublic = (material: PublicMaterial): Item => ({ ...material, isPublic: true })

function Recommendations() {
  const { t } = useTranslation()
  const fromHere = useFromHere()
  const language = useUiLanguage()
  useDocumentTitle(t('admin.recommendations.title'))

  const saved = useRecommendations()
  const save = useSaveRecommendations()
  const [draft, setDraft] = useState<Item[] | null>(null)
  const list = draft ?? saved.data?.map(fromSaved) ?? []
  const dirty = draft !== null

  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim(), 300)
  const candidates = usePublicMaterials(
    { search: debounced || undefined, sort: debounced ? 'relevance' : 'newest' },
    0,
    10,
  )

  const title = (material: Item) =>
    pickByLanguage(material.translations, language)?.title ||
    material.originalTitle ||
    t('admin.materials.untitled')

  const move = (index: number, shift: number) => {
    const next = [...list]
    const [item] = next.splice(index, 1)
    next.splice(index + shift, 0, item)
    setDraft(next)
  }
  const remove = (id: string) => setDraft(list.filter((m) => m.id !== id))
  const add = (material: PublicMaterial) => setDraft([...list, fromPublic(material)])
  const chosen = new Set(list.map((m) => m.id))
  const full = list.length >= MAX_RECOMMENDATIONS

  const submit = () =>
    save.mutate(
      list.map((m) => m.id),
      { onSuccess: () => setDraft(null) },
    )

  const header = <AdminPageHeader title={t('admin.recommendations.title')} />

  if (saved.isError) {
    return (
      <>
        {header}
        <ErrorState error={saved.error} onRetry={() => void saved.refetch()} />
      </>
    )
  }

  return (
    <>
      {header}
      <div className={styles.layout}>
        <Panel
          title={t('admin.recommendations.current', {
            count: list.length,
            max: MAX_RECOMMENDATIONS,
          })}
        >
          {saved.isPending ? (
            <p className={styles.muted}>{t('admin.common.loading')}</p>
          ) : list.length === 0 ? (
            <p className={styles.muted}>{t('admin.recommendations.empty')}</p>
          ) : (
            <ol className={styles.list}>
              {list.map((material, index) => (
                <li key={material.id} className={styles.item}>
                  <span className={styles.position}>{index + 1}</span>
                  <span className={styles.info}>
                    <Link
                      to={adminPaths.material(material.id)}
                      state={fromHere}
                      className={styles.title}
                    >
                      {title(material)}
                    </Link>
                    <span className={styles.meta}>
                      {material.materialTypeCode && t(`materialTypes.${material.materialTypeCode}`)}
                      {!material.isPublic && (
                        <span className={styles.hidden}>
                          {' '}
                          · {t('admin.recommendations.notPublic')}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className={styles.buttons}>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t('admin.recommendations.up')}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      ↑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t('admin.recommendations.down')}
                      disabled={index === list.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      ↓
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => remove(material.id)}>
                      {t('admin.form.remove')}
                    </Button>
                  </span>
                </li>
              ))}
            </ol>
          )}

          {save.isError && (
            <p className={styles.error} role="alert">
              {save.error.message}
            </p>
          )}
          {save.isSuccess && !dirty && (
            <p className={styles.success} role="status">
              {t('admin.recommendations.saved')}
            </p>
          )}
          <div className={styles.actions}>
            {dirty && (
              <Button variant="ghost" onClick={() => setDraft(null)} disabled={save.isPending}>
                {t('admin.recommendations.reset')}
              </Button>
            )}
            <Button onClick={submit} disabled={!dirty || save.isPending}>
              {save.isPending ? t('admin.recommendations.saving') : t('admin.recommendations.save')}
            </Button>
          </div>
        </Panel>

        <Panel title={t('admin.recommendations.add')}>
          <TextInput
            type="search"
            value={search}
            placeholder={t('admin.recommendations.searchPlaceholder')}
            aria-label={t('admin.recommendations.searchPlaceholder')}
            onChange={(event) => setSearch(event.target.value)}
          />
          {candidates.isError ? (
            <ErrorState error={candidates.error} onRetry={() => void candidates.refetch()} />
          ) : !candidates.data ? (
            <p className={styles.muted}>{t('admin.common.loading')}</p>
          ) : candidates.data.items.length === 0 ? (
            <p className={styles.muted}>{t('admin.recommendations.nothingFound')}</p>
          ) : (
            <ul className={styles.list}>
              {candidates.data.items.map((material) => (
                <li key={material.id} className={styles.item}>
                  <span className={styles.info}>
                    <span className={styles.title}>{title(fromPublic(material))}</span>
                    <span className={styles.meta}>
                      {material.materialTypeCode && t(`materialTypes.${material.materialTypeCode}`)}
                      {material.publishedAt && ` · ${formatDate(material.publishedAt, language)}`}
                    </span>
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={chosen.has(material.id) || full}
                    onClick={() => add(material)}
                  >
                    {chosen.has(material.id)
                      ? t('admin.recommendations.added')
                      : t('admin.recommendations.addButton')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  )
}

export default function RecommendationsPage() {
  return <RequireAuth permission="RECOMMENDATION_MANAGE">{() => <Recommendations />}</RequireAuth>
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOutletContext, useSearchParams } from 'react-router'
import type { MaterialScope } from '@/features/admin-materials/api'
import { MaterialsTable } from '@/features/admin-materials/components/MaterialsTable'
import { MATERIAL_STATUSES } from '@/features/admin-materials/lib'
import { canOwnerEdit } from '@/features/admin-materials/lib'
import { useAdminMaterials, useBulkSubmit } from '@/features/admin-materials/queries'
import type {
  AdminMaterialSort,
  BulkSubmitResult,
  MaterialStatus,
} from '@/features/admin-materials/types'
import { hasPermission } from '@/features/auth/permissions'
import { useDictionary } from '@/features/dictionaries/queries'
import type { User } from '@/features/auth/types'
import { MATERIAL_TYPES } from '@/features/materials/lib/materialTypeIcon'
import type { MaterialTypeCode } from '@/features/materials/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { describeApiError } from '@/shared/api/errorMessage'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { pickName } from '@/shared/lib/translations'
import { cx } from '@/shared/lib/cx'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import {
  Button,
  ButtonLink,
  ErrorState,
  Icon,
  Pagination,
  Panel,
  Select,
  TextInput,
} from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './AdminMaterialsPage.module.css'

const PAGE_SIZE = 20
const SORTS: AdminMaterialSort[] = ['UPDATED', 'NEWEST', 'OLDEST', 'TITLE']

interface AdminMaterialsPageProps {
  scope: MaterialScope
  title: string
  // With tabs the list is always narrowed to one of these statuses
  statusTabs?: MaterialStatus[]
  fixedStatus?: MaterialStatus
  showCreate?: boolean
}

export default function AdminMaterialsPage({
  scope,
  title,
  statusTabs,
  fixedStatus,
  showCreate,
}: AdminMaterialsPageProps) {
  const { t } = useTranslation()
  const user = useOutletContext<User>()
  const language = useUiLanguage()
  useDocumentTitle(title)

  const [search, setSearch] = useState('')
  const [type, setType] = useState<MaterialTypeCode | ''>('')
  const [status, setStatus] = useState<MaterialStatus | ''>(statusTabs?.[0] ?? '')
  const [sort, setSort] = useState<AdminMaterialSort>('UPDATED')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [bulkResult, setBulkResult] = useState<BulkSubmitResult | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  // Справочники ведут сюда со ссылкой на материалы одной записи
  const [params, setParams] = useSearchParams()
  const countryId = params.get('countryId') ?? undefined
  const categoryId = params.get('categoryId') ?? undefined
  const entryKind = countryId ? 'countries' : 'categories'
  const { data: entries } = useDictionary(entryKind)
  const entry = entries?.find((item) => item.key === (countryId ?? categoryId))
  const bulkSubmit = useBulkSubmit()
  const canBulkSubmit = scope === 'my' && hasPermission(user, 'MATERIAL_SUBMIT')

  const { data, isPending, isError, refetch, isPlaceholderData } = useAdminMaterials(
    scope,
    {
      search: debouncedSearch || undefined,
      materialTypeCode: type || undefined,
      countryId,
      categoryId,
      status: fixedStatus ?? (status || undefined),
      sort,
      lang: sort === 'TITLE' ? language : undefined,
    },
    page - 1,
    PAGE_SIZE,
  )

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
      setSelected([])
    }

  const submitSelected = () =>
    bulkSubmit.mutate(selected, {
      onSuccess: (result) => {
        setBulkResult(result)
        setSelected([])
      },
    })

  const titleById = (id: string) => {
    const material = data?.items.find((m) => m.id === id)
    const text = material?.translations.find((tr) => tr.languageCode === language)?.title
    return text || material?.translations[0]?.title || t('admin.materials.untitled')
  }

  return (
    <>
      <AdminPageHeader
        title={title}
        actions={
          showCreate && (
            <ButtonLink to={adminPaths.newMaterial} icon={<Icon name="document" size={18} />}>
              {t('admin.materials.create')}
            </ButtonLink>
          )
        }
      />

      {statusTabs && (
        <div className={styles.tabs} role="group">
          {statusTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={cx(styles.tab, status === tab && styles.tabActive)}
              aria-pressed={status === tab}
              onClick={() => resetPage(setStatus)(tab)}
            >
              {t(`admin.status.${tab}`)}
            </button>
          ))}
        </div>
      )}

      {(countryId || categoryId) && (
        <p className={styles.entryFilter}>
          {t(`admin.materials.onlyEntry.${entryKind}`, {
            name: entry ? pickName(entry.names, language, entry.code) : '…',
          })}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setParams({})
              setPage(1)
              setSelected([])
            }}
          >
            {t('admin.materials.resetEntry')}
          </Button>
        </p>
      )}

      <div className={styles.filters}>
        <label className={styles.search}>
          <span className="visually-hidden">{t('admin.materials.search')}</span>
          <TextInput
            type="search"
            placeholder={t('admin.materials.search')}
            value={search}
            onChange={(event) => resetPage(setSearch)(event.target.value)}
          />
        </label>
        <Select
          aria-label={t('admin.materials.allTypes')}
          value={type}
          onChange={(event) => resetPage(setType)(event.target.value as MaterialTypeCode | '')}
        >
          <option value="">{t('admin.materials.allTypes')}</option>
          {MATERIAL_TYPES.map((code) => (
            <option key={code} value={code}>
              {t(`materialTypes.${code}`)}
            </option>
          ))}
        </Select>
        {!statusTabs && !fixedStatus && (
          <Select
            aria-label={t('admin.materials.allStatuses')}
            value={status}
            onChange={(event) => resetPage(setStatus)(event.target.value as MaterialStatus | '')}
          >
            <option value="">{t('admin.materials.allStatuses')}</option>
            {MATERIAL_STATUSES.map((code) => (
              <option key={code} value={code}>
                {t(`admin.status.${code}`)}
              </option>
            ))}
          </Select>
        )}
        <Select
          aria-label={t('admin.materials.sortLabel')}
          value={sort}
          onChange={(event) => resetPage(setSort)(event.target.value as AdminMaterialSort)}
        >
          {SORTS.map((code) => (
            <option key={code} value={code}>
              {t(`admin.materials.sort.${code}`)}
            </option>
          ))}
        </Select>
      </div>

      {bulkResult && (
        <div className={styles.bulkResult} role="status">
          {bulkResult.submitted.length > 0 && (
            <p>{t('admin.materials.bulkSubmitted', { count: bulkResult.submitted.length })}</p>
          )}
          {bulkResult.failed.length > 0 && (
            <>
              <p className={styles.bulkFailed}>
                {t('admin.materials.bulkFailed', { count: bulkResult.failed.length })}
              </p>
              <ul>
                {bulkResult.failed.map((item) => (
                  <li key={item.materialId}>
                    <strong>{titleById(item.materialId)}</strong>: {describeApiError(400, item)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {canBulkSubmit && selected.length > 0 && (
        <div className={styles.bulkBar}>
          <span>{t('admin.materials.selected', { count: selected.length })}</span>
          <Button variant="secondary" size="sm" onClick={() => setSelected([])}>
            {t('admin.common.cancel')}
          </Button>
          <Button size="sm" disabled={bulkSubmit.isPending} onClick={submitSelected}>
            {t('admin.materials.bulkSubmit')}
          </Button>
        </div>
      )}
      {bulkSubmit.isError && (
        <p className={styles.bulkFailed} role="alert">
          {bulkSubmit.error.message}
        </p>
      )}

      <Panel
        title={data ? t('admin.materials.count', { count: data.totalItems }) : undefined}
        className={cx(isPlaceholderData && styles.stale)}
      >
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : isPending ? (
          <p className={styles.muted}>{t('admin.common.loading')}</p>
        ) : data.items.length === 0 ? (
          <p className={styles.muted}>
            {scope === 'my' && !debouncedSearch && !type && !statusTabs
              ? t('admin.materials.emptyMine')
              : t('admin.materials.empty')}
          </p>
        ) : (
          <MaterialsTable
            materials={data.items}
            linkTo={(material) => adminPaths.material(material.id)}
            showAuthor={scope === 'all'}
            selection={
              canBulkSubmit
                ? { selected, canSelect: canOwnerEdit, onChange: setSelected }
                : undefined
            }
          />
        )}
      </Panel>

      {data && (
        <div className={styles.pagination}>
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onChange={(next) => {
              setPage(next)
              setSelected([])
            }}
          />
        </div>
      )}
    </>
  )
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaterialScope } from '@/features/admin-materials/api'
import { MaterialsTable } from '@/features/admin-materials/components/MaterialsTable'
import { MATERIAL_STATUSES } from '@/features/admin-materials/lib'
import { useAdminMaterials } from '@/features/admin-materials/queries'
import type { MaterialStatus } from '@/features/admin-materials/types'
import { MATERIAL_TYPES } from '@/features/materials/lib/materialTypeIcon'
import type { MaterialTypeCode } from '@/features/materials/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { cx } from '@/shared/lib/cx'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ButtonLink, ErrorState, Icon, Pagination, Panel, Select, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './AdminMaterialsPage.module.css'

const PAGE_SIZE = 20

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
  useDocumentTitle(title)

  const [search, setSearch] = useState('')
  const [type, setType] = useState<MaterialTypeCode | ''>('')
  const [status, setStatus] = useState<MaterialStatus | ''>(statusTabs?.[0] ?? '')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data, isPending, isError, refetch, isPlaceholderData } = useAdminMaterials(
    scope,
    {
      search: debouncedSearch || undefined,
      materialTypeCode: type || undefined,
      status: fixedStatus ?? (status || undefined),
    },
    page - 1,
    PAGE_SIZE,
  )

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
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
      </div>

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
          />
        )}
      </Panel>

      {data && (
        <div className={styles.pagination}>
          <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}
    </>
  )
}

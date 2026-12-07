import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useFromHere } from '@/features/admin-materials/backLink'
import type { RequestScope } from '@/features/admin-materials/api'
import { useReviewRequests } from '@/features/admin-materials/queries'
import type {
  RequestType,
  ReviewDecision,
  ReviewRequestListItem,
} from '@/features/admin-materials/types'
import { MATERIAL_TYPES } from '@/features/materials/lib/materialTypeIcon'
import type { MaterialTypeCode } from '@/features/materials/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { formatDate } from '@/shared/lib/format'
import { pickName } from '@/shared/lib/translations'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ErrorState, Pagination, Panel, Select, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import table from '../adminTable.module.css'
import page from '../materials/AdminMaterialsPage.module.css'
import styles from './ReviewRequestsPage.module.css'

const PAGE_SIZE = 20
const DECISIONS: ReviewDecision[] = ['PENDING', 'REJECTED', 'APPROVED']
const REQUEST_TYPES: RequestType[] = ['PUBLISH', 'DELETE']

const DECISION_BADGE: Record<ReviewDecision, string | undefined> = {
  PENDING: table.badgeAccent,
  REJECTED: table.badgeOff,
  APPROVED: table.badgeOk,
}

interface ReviewRequestsPageProps {
  scope: RequestScope
  title: string
}

export default function ReviewRequestsPage({ scope, title }: ReviewRequestsPageProps) {
  const { t } = useTranslation()
  useDocumentTitle(title)

  const [decision, setDecision] = useState<ReviewDecision | ''>('PENDING')
  const [type, setType] = useState<RequestType | ''>('')
  const [materialType, setMaterialType] = useState<MaterialTypeCode | ''>('')
  const [search, setSearch] = useState('')
  // The superadmin works through the queue from the oldest request
  const [oldestFirst, setOldestFirst] = useState(scope === 'all')
  const [current, setCurrent] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim())

  const { data, isPending, isError, refetch, isPlaceholderData, error } = useReviewRequests(
    scope,
    {
      decision: decision || undefined,
      type: type || undefined,
      materialTypeCode: materialType || undefined,
      search: debouncedSearch || undefined,
      oldestFirst: oldestFirst || undefined,
    },
    current - 1,
    PAGE_SIZE,
  )

  const resetPage =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setCurrent(1)
    }

  return (
    <>
      <AdminPageHeader title={title} />

      <div className={page.tabs} role="group">
        {[...DECISIONS, ''].map((tab) => (
          <button
            key={tab || 'all'}
            type="button"
            className={cx(page.tab, decision === tab && page.tabActive)}
            aria-pressed={decision === tab}
            onClick={() => resetPage(setDecision)(tab as ReviewDecision | '')}
          >
            {tab ? t(`admin.requests.decision.${tab}`) : t('admin.requests.all')}
          </button>
        ))}
      </div>

      <div className={page.filters}>
        <label className={page.search}>
          <span className="visually-hidden">{t('admin.materials.search')}</span>
          <TextInput
            type="search"
            placeholder={t('admin.materials.search')}
            value={search}
            onChange={(event) => resetPage(setSearch)(event.target.value)}
          />
        </label>
        <Select
          aria-label={t('admin.requests.allTypes')}
          value={type}
          onChange={(event) => resetPage(setType)(event.target.value as RequestType | '')}
        >
          <option value="">{t('admin.requests.allTypes')}</option>
          {REQUEST_TYPES.map((code) => (
            <option key={code} value={code}>
              {t(`admin.requests.type.${code}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('admin.materials.allTypes')}
          value={materialType}
          onChange={(event) =>
            resetPage(setMaterialType)(event.target.value as MaterialTypeCode | '')
          }
        >
          <option value="">{t('admin.materials.allTypes')}</option>
          {MATERIAL_TYPES.map((code) => (
            <option key={code} value={code}>
              {t(`materialTypes.${code}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('admin.requests.order')}
          value={oldestFirst ? 'oldest' : 'newest'}
          onChange={(event) => resetPage(setOldestFirst)(event.target.value === 'oldest')}
        >
          <option value="newest">{t('admin.requests.newestFirst')}</option>
          <option value="oldest">{t('admin.requests.oldestFirst')}</option>
        </Select>
      </div>

      <Panel
        title={data ? t('admin.requests.count', { count: data.totalItems }) : undefined}
        className={cx(isPlaceholderData && page.stale)}
      >
        {isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isPending ? (
          <p className={page.muted}>{t('admin.common.loading')}</p>
        ) : data.items.length === 0 ? (
          <p className={page.muted}>{t('admin.requests.empty')}</p>
        ) : (
          <RequestsTable requests={data.items} showRequester={scope === 'all'} />
        )}
      </Panel>

      {data && (
        <div className={page.pagination}>
          <Pagination page={current} totalPages={data.totalPages} onChange={setCurrent} />
        </div>
      )}
    </>
  )
}

function RequestsTable({
  requests,
  showRequester,
}: {
  requests: ReviewRequestListItem[]
  showRequester: boolean
}) {
  const { t } = useTranslation()
  const fromHere = useFromHere()
  const language = useUiLanguage()

  return (
    <div className={table.wrapper}>
      <table className={table.table}>
        <thead>
          <tr>
            <th>{t('admin.materials.columns.title')}</th>
            <th>{t('admin.requests.columns.request')}</th>
            {showRequester && <th>{t('admin.requests.columns.requestedBy')}</th>}
            <th>{t('admin.requests.columns.date')}</th>
            <th>{t('admin.requests.columns.decision')}</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((item) => {
            const comment = item.decisionComment ?? item.requestReason
            return (
              <tr key={item.id}>
                <td className={table.titleCell}>
                  <Link
                    to={adminPaths.material(item.materialId)}
                    state={fromHere}
                    className={table.title}
                  >
                    {pickName(item.materialTitles, language) || t('admin.materials.untitled')}
                  </Link>
                  {item.materialTypeCode && (
                    <span className={table.sub}>{t(`materialTypes.${item.materialTypeCode}`)}</span>
                  )}
                </td>
                <td className={table.muted} data-label={t('admin.requests.columns.request')}>
                  {t(`admin.requests.type.${item.requestType}`)}
                </td>
                {showRequester && (
                  <td className={table.muted} data-label={t('admin.requests.columns.requestedBy')}>
                    {item.requestedByName ?? '—'}
                  </td>
                )}
                <td className={table.muted} data-label={t('admin.requests.columns.date')}>
                  {formatDate(item.requestedAt, language)}
                </td>
                <td data-label={t('admin.requests.columns.decision')}>
                  <span className={table.stack}>
                    <span className={cx(table.badge, DECISION_BADGE[item.decision])}>
                      {t(`admin.requests.decision.${item.decision}`)}
                    </span>
                    {item.remarksCount > 0 && (
                      <span className={styles.remarks}>
                        {t('admin.requests.remarks', { count: item.remarksCount })}
                      </span>
                    )}
                    {comment && <span className={styles.comment}>{comment}</span>}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

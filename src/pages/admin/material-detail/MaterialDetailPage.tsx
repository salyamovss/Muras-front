import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router'
import { openAdminFile } from '@/features/admin-materials/api'
import { useBackPath } from '@/features/admin-materials/backLink'
import { StatusBadge } from '@/features/admin-materials/components/StatusBadge'
import { adminMaterialTitle, canOwnerEdit, canSuperadminEdit } from '@/features/admin-materials/lib'
import {
  useAdminMaterial,
  useLastReview,
  useMaterialAction,
  useRemarks,
} from '@/features/admin-materials/queries'
import type { AdminMaterial } from '@/features/admin-materials/types'
import { hasPermission } from '@/features/auth/permissions'
import type { User } from '@/features/auth/types'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { useCountryById, useCountryName } from '@/features/countries/queries'
import { useOriginalLanguageName } from '@/features/languages/queries'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate, formatFileSize } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ButtonLink, ErrorState, Icon, Modal, Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import { ReasonModal } from './ReasonModal'
import { RemarksPanel } from './RemarksPanel'
import { ReviewHistory } from './ReviewHistory'
import styles from './MaterialDetailPage.module.css'

type Dialog =
  | 'approve'
  | 'reject'
  | 'delete'
  | 'requestDeletion'
  | 'approveDeletion'
  | 'rejectDeletion'
  | 'unpublish'
  | 'restore'
  | 'returnToAuthor'

const VERSION_ORDER = ['ky', 'ru', 'en']

export default function MaterialDetailPage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const { data: material, isPending, isError, refetch, error } = useAdminMaterial(id)

  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <p className={styles.muted}>{t('admin.common.loading')}</p>
  return <MaterialDetail material={material} />
}

function MaterialDetail({ material }: { material: AdminMaterial }) {
  const { t } = useTranslation()
  const user = useOutletContext<User>()
  const navigate = useNavigate()
  const location = useLocation()
  const language = useUiLanguage()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const { saved, ...backState } = (location.state ?? {}) as { saved?: boolean; from?: string }
  const [done, setDone] = useState<string | null>(saved ? t('admin.form.changesSaved') : null)
  const action = useMaterialAction()

  const title = adminMaterialTitle(material, language) || t('admin.materials.untitled')
  useDocumentTitle(title)

  const status = material.materialStatus
  const isOwner = user.id === material.createdById
  const isSuperadmin = user.role === 'SUPERADMIN'
  const review = useLastReview(material.id, status !== 'DRAFT')
  const remarks = useRemarks(material.id, status === 'PENDING_REVIEW' || status === 'REJECTED')
  const hasRemarks = Boolean(remarks.data?.length)

  const close = () => {
    setDialog(null)
    action.reset()
  }

  const run = (params: Parameters<typeof action.mutate>[0], after?: () => void) =>
    action.mutate(params, {
      onSuccess: () => {
        setDialog(null)
        setDone(t(`admin.actionDone.${params.type}`))
        after?.()
      },
    })

  const backPath = useBackPath(isSuperadmin ? adminPaths.review : adminPaths.myMaterials)
  const siteSlug = status === 'PUBLISHED' || status === 'DELETE_REQUESTED' ? material.slug : null

  return (
    <>
      <AdminPageHeader
        title={title}
        actions={
          <>
            <StatusBadge status={status} />
            {siteSlug && (
              <ButtonLink
                to={routes.material(siteSlug)}
                variant="secondary"
                size="sm"
                target="_blank"
                rel="noopener"
              >
                <Icon name="external" size={16} />
                {t('admin.detail.viewOnSite')}
              </ButtonLink>
            )}
          </>
        }
      >
        <nav className={styles.breadcrumbs}>
          <Link to={backPath}>{t('admin.detail.back')}</Link>
        </nav>
      </AdminPageHeader>

      {done && (
        <p className={styles.done} role="status">
          {done}
        </p>
      )}

      {review.data && review.data.decision !== 'APPROVED' && status !== 'PUBLISHED' && (
        <Panel
          title={
            status === 'DELETE_REQUESTED'
              ? t('admin.reviewPage.deletionRequested')
              : t('admin.detail.lastReview')
          }
          className={styles.review}
        >
          {review.data.requestReason && (
            <p>
              <strong>{t('admin.detail.reason')}:</strong> {review.data.requestReason}
            </p>
          )}
          {review.data.decisionComment && (
            <p>
              <strong>{t('admin.detail.comment')}:</strong> {review.data.decisionComment}
            </p>
          )}
          <p className={styles.muted}>
            {review.data.requestedByUsername &&
              `${t('admin.detail.requestedBy')}: ${review.data.requestedByName ?? review.data.requestedByUsername}, ${formatDate(review.data.requestedAt, language)}`}
            {review.data.decidedByUsername &&
              ` · ${t('admin.detail.decidedBy')}: ${review.data.decidedByName ?? review.data.decidedByUsername}`}
          </p>
        </Panel>
      )}

      {(status === 'PENDING_REVIEW' || status === 'REJECTED') && (
        <RemarksPanel material={material} editable={isSuperadmin && status === 'PENDING_REVIEW'} />
      )}

      <div className={styles.layout}>
        <div className={styles.main}>
          <Versions material={material} />
        </div>
        <aside className={styles.aside}>
          <Details material={material} />
        </aside>
      </div>

      {hasPermission(user, 'REQUEST_HISTORY_VIEW') && <ReviewHistory material={material} />}

      <div className={styles.actions}>
        <span className={styles.spacer} />

        {isSuperadmin && canSuperadminEdit(material) && (
          <ButtonLink
            to={adminPaths.editMaterial(material.id)}
            state={backState}
            variant="secondary"
          >
            {t('admin.materials.edit')}
          </ButtonLink>
        )}

        {isOwner && canOwnerEdit(material) && (
          <>
            <Button variant="ghost" onClick={() => setDialog('delete')}>
              {t('admin.detail.delete')}
            </Button>
            <ButtonLink
              to={adminPaths.editMaterial(material.id)}
              state={backState}
              variant="secondary"
            >
              {t('admin.materials.edit')}
            </ButtonLink>
            <Button
              disabled={action.isPending}
              onClick={() => run({ type: 'submit', id: material.id })}
            >
              {t('admin.form.submit')}
            </Button>
          </>
        )}
        {isOwner && status === 'PUBLISHED' && (
          <Button variant="secondary" onClick={() => setDialog('requestDeletion')}>
            {t('admin.detail.requestDeletion')}
          </Button>
        )}
        {isSuperadmin && status === 'PENDING_REVIEW' && (
          <>
            <Button variant="secondary" onClick={() => setDialog('reject')}>
              {t('admin.reviewPage.reject')}
            </Button>
            <Button onClick={() => setDialog('approve')}>{t('admin.reviewPage.approve')}</Button>
          </>
        )}
        {isSuperadmin && (status === 'PUBLISHED' || status === 'DELETE_REQUESTED') && (
          <Button variant="secondary" onClick={() => setDialog('unpublish')}>
            {t('admin.archive.unpublish')}
          </Button>
        )}
        {isSuperadmin && status === 'ARCHIVED' && (
          <>
            <Button variant="secondary" onClick={() => setDialog('returnToAuthor')}>
              {t('admin.archive.returnToAuthor')}
            </Button>
            <Button onClick={() => setDialog('restore')}>{t('admin.archive.restore')}</Button>
          </>
        )}
        {isSuperadmin && status === 'DELETE_REQUESTED' && (
          <>
            <Button variant="secondary" onClick={() => setDialog('rejectDeletion')}>
              {t('admin.reviewPage.rejectDeletion')}
            </Button>
            <Button onClick={() => setDialog('approveDeletion')}>
              {t('admin.reviewPage.approveDeletion')}
            </Button>
          </>
        )}
      </div>
      {action.isError && !dialog && (
        <p className={styles.error} role="alert">
          {action.error.message}
        </p>
      )}

      <Modal
        open={
          dialog === 'approve' ||
          dialog === 'approveDeletion' ||
          dialog === 'delete' ||
          dialog === 'restore' ||
          dialog === 'returnToAuthor'
        }
        title={
          dialog === 'delete'
            ? t('admin.detail.delete')
            : dialog === 'approveDeletion'
              ? t('admin.reviewPage.approveDeletion')
              : dialog === 'restore'
                ? t('admin.archive.restore')
                : dialog === 'returnToAuthor'
                  ? t('admin.archive.returnToAuthor')
                  : t('admin.reviewPage.approve')
        }
        description={
          dialog === 'delete'
            ? t('admin.detail.deleteConfirm')
            : dialog === 'approveDeletion'
              ? t('admin.archive.toArchiveConfirm')
              : dialog === 'returnToAuthor'
                ? t('admin.archive.returnConfirm')
                : t('admin.reviewPage.approveConfirm')
        }
        onClose={close}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {t('admin.common.cancel')}
            </Button>
            <Button
              disabled={action.isPending}
              onClick={() => {
                if (dialog === 'delete') {
                  run({ type: 'delete', id: material.id }, () => navigate(adminPaths.myMaterials))
                } else if (dialog === 'approveDeletion') {
                  run({ type: 'approveDeletion', id: material.id })
                } else if (dialog === 'restore' || dialog === 'returnToAuthor') {
                  run({ type: dialog, id: material.id })
                } else {
                  run({ type: 'approve', id: material.id })
                }
              }}
            >
              {t('admin.common.confirm')}
            </Button>
          </>
        }
      >
        {action.isError && <p className={styles.error}>{action.error.message}</p>}
      </Modal>

      {(['reject', 'requestDeletion', 'rejectDeletion', 'unpublish'] as const).map((type) => (
        <ReasonModal
          key={type}
          open={dialog === type}
          title={
            type === 'reject'
              ? t('admin.reviewPage.reject')
              : type === 'requestDeletion'
                ? t('admin.detail.requestDeletion')
                : type === 'unpublish'
                  ? t('admin.archive.unpublish')
                  : t('admin.reviewPage.rejectDeletion')
          }
          label={
            type === 'reject'
              ? t('admin.reviewPage.rejectReason')
              : type === 'requestDeletion'
                ? t('admin.detail.deletionReason')
                : type === 'unpublish'
                  ? t('admin.archive.reason')
                  : t('admin.reviewPage.rejectDeletionReason')
          }
          optional={(type === 'reject' && hasRemarks) || type === 'unpublish'}
          submitLabel={
            type === 'requestDeletion' ? t('admin.detail.sendRequest') : t('admin.common.confirm')
          }
          busy={action.isPending}
          error={action.isError ? action.error.message : null}
          onSubmit={(reason) => run({ type, id: material.id, reason })}
          onClose={close}
        />
      ))}
    </>
  )
}

function Versions({ material }: { material: AdminMaterial }) {
  const { t } = useTranslation()
  const originalName = useOriginalLanguageName(material.originalLanguageCode)
  const translations = [...material.translations].sort(
    (a, b) => VERSION_ORDER.indexOf(a.languageCode) - VERSION_ORDER.indexOf(b.languageCode),
  )

  return (
    <>
      {translations.map((translation) => (
        <Panel
          key={translation.languageCode}
          tone="warm"
          title={t('admin.form.version', { language: t(`languages.${translation.languageCode}`) })}
        >
          <dl className={styles.fields} lang={translation.languageCode}>
            <Row label={t('admin.form.title')} value={translation.title} />
            <Row label={t('admin.form.description')} value={translation.description} long />
            <Row label={t('admin.form.keywords')} value={translation.keywords} />
            <Row label={t('admin.form.author')} value={translation.authorName} />
            <Row label={t('admin.form.place')} value={translation.placeOfOrigin} />
            <Row label={t('admin.form.source')} value={translation.source} />
            <Row label={t('admin.form.rightsHolder')} value={translation.rightsHolder} />
          </dl>
        </Panel>
      ))}
      {material.originalTitle && (
        <Panel tone="warm" title={`${t('admin.form.original')}: ${originalName ?? ''}`}>
          <dl className={styles.fields} lang={material.originalLanguageCode}>
            <Row label={t('admin.form.title')} value={material.originalTitle} />
            <Row label={t('admin.form.description')} value={material.originalDescription} long />
            <Row label={t('admin.form.keywords')} value={material.originalKeywords} />
            <Row label={t('admin.form.author')} value={material.originalAuthorName} />
            <Row label={t('admin.form.place')} value={material.originalPlaceOfOrigin} />
            <Row label={t('admin.form.source')} value={material.originalSource} />
            <Row label={t('admin.form.rightsHolder')} value={material.originalRightsHolder} />
          </dl>
        </Panel>
      )}
    </>
  )
}

function Details({ material }: { material: AdminMaterial }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const country = useCountryById(material.countryId)
  const countryName = useCountryName()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()
  const originalName = useOriginalLanguageName(material.originalLanguageCode)
  const [fileError, setFileError] = useState<string | null>(null)

  const names = categories
    ?.filter((category) => material.categoryIds.includes(category.id))
    .map(categoryName)
    .join(', ')

  return (
    <Panel title={t('admin.detail.details')}>
      <dl className={styles.fields}>
        <Row
          label={t('admin.detail.files')}
          value={
            material.files?.length ? (
              <span className={styles.fileList}>
                {material.files.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    className={styles.fileLink}
                    onClick={() =>
                      openAdminFile(material.id, file.id).catch((error: Error) =>
                        setFileError(error.message),
                      )
                    }
                  >
                    {file.originalFileName}
                    {file.sizeBytes ? ` · ${formatFileSize(file.sizeBytes)}` : ''}
                  </button>
                ))}
                {fileError && <span className={styles.error}>{fileError}</span>}
              </span>
            ) : (
              t('admin.detail.noFile')
            )
          }
        />
        <Row
          label={t('admin.materials.columns.type')}
          value={material.materialTypeCode && t(`materialTypes.${material.materialTypeCode}`)}
        />
        <Row label={t('admin.form.country')} value={country && countryName(country)} />
        <Row label={t('admin.form.period')} value={material.yearOrPeriod} />
        <Row label={t('admin.form.categories')} value={names} />
        <Row label={t('admin.form.originalLanguage')} value={originalName} />
        <Row
          label={t('admin.form.access')}
          value={
            material.accessType === 'OPEN_ACCESS'
              ? t('admin.form.openAccess')
              : t('admin.form.readOnly')
          }
        />
        <Row label={t('admin.detail.owner')} value={material.createdByUsername} />
        <Row label={t('admin.detail.created')} value={formatDate(material.createdAt, language)} />
        <Row label={t('admin.detail.updated')} value={formatDate(material.updatedAt, language)} />
        <Row
          label={t('admin.detail.published')}
          value={formatDate(material.publishedAt, language)}
        />
      </dl>
    </Panel>
  )
}

function Row({ label, value, long }: { label: string; value: ReactNode; long?: boolean }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd className={long ? styles.long : undefined}>{value || '—'}</dd>
    </div>
  )
}

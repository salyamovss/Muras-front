import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { useOriginalLanguageName } from '@/features/languages/queries'
import { publicFileUrl } from '@/features/materials/api'
import { getMaterialText } from '@/features/materials/lib/getMaterialText'
import { usePublicMaterial } from '@/features/materials/queries'
import type { PublicMaterial } from '@/features/materials/types'
import { ApiError } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatFileSize } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ButtonAnchor, ButtonLink, Container, ErrorState, Icon, Skeleton } from '@/shared/ui'
import { MaterialCover } from '@/features/materials/components/MaterialCover/MaterialCover'
import { MaterialDetails } from './components/MaterialDetails'
import { MaterialViewer } from './components/MaterialViewer'
import { OtherFiles } from './components/OtherFiles'
import { RelatedMaterials } from './components/RelatedMaterials'
import styles from './MaterialPage.module.css'

export default function MaterialPage() {
  const { slug = '' } = useParams()
  const { data: material, isPending, isError, error, refetch } = usePublicMaterial(slug)

  if (isPending) return <MaterialPageSkeleton />

  if (isError) {
    if (error instanceof ApiError && error.status === 404) return <MaterialNotFound />
    return (
      <Container className={styles.page}>
        <ErrorState error={error} onRetry={() => void refetch()} />
      </Container>
    )
  }

  return <MaterialContent key={material.id} material={material} />
}

function MaterialContent({ material }: { material: PublicMaterial }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const originalLanguageName = useOriginalLanguageName(material.originalLanguageCode)
  const uiText = getMaterialText(material, language)

  const { title, description, authorName, placeOfOrigin, keywords } = uiText
  const textLang = uiText.languageCode

  useDocumentTitle(uiText.title)

  const primaryFile = env.useMocks
    ? undefined
    : material.files?.find((file) => file.fileRole === 'PRIMARY')
  const canDownload = material.accessType === 'OPEN_ACCESS' && primaryFile

  // photo and video sit next to the description, a document needs the full width to be read
  const viewerInMedia =
    primaryFile && (material.materialTypeCode === 'IMAGE' || material.materialTypeCode === 'VIDEO')
  const showViewer = primaryFile && material.materialTypeCode === 'PDF'

  return (
    <article className={styles.page}>
      <Container>
        <nav aria-label={t('material.breadcrumbs')} className={styles.breadcrumbs}>
          <Link to={routes.catalog}>{t('nav.catalog')}</Link>
          <span aria-hidden="true">/</span>
          <Link to={`${routes.catalog}?type=${material.materialTypeCode}`}>
            {t(`materialTypesPlural.${material.materialTypeCode}`)}
          </Link>
        </nav>

        <div className={styles.top}>
          <div className={styles.media}>
            {viewerInMedia ? (
              <MaterialViewer material={material} title={title} />
            ) : (
              <MaterialCover material={material} size="lg" className={styles.cover} />
            )}
            {primaryFile && material.materialTypeCode === 'AUDIO' && (
              <MaterialViewer material={material} title={title} />
            )}

            {canDownload ? (
              <div className={styles.actions}>
                <ButtonAnchor
                  href={publicFileUrl(material.slug, primaryFile.id, true)}
                  variant="secondary"
                  icon={<Icon name="download" size={18} />}
                >
                  {t('material.download')}
                </ButtonAnchor>
                <span className={styles.fileInfo}>
                  {[
                    t(`materialTypes.${material.materialTypeCode}`),
                    primaryFile.sizeBytes ? formatFileSize(primaryFile.sizeBytes) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <a
                  href={publicFileUrl(material.slug, primaryFile.id)}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.openLink}
                >
                  {t('material.openFile')}
                </a>
              </div>
            ) : (
              !primaryFile && <p className={styles.note}>{t('material.fileUnavailable')}</p>
            )}
          </div>

          <div className={styles.info}>
            <p className={styles.eyebrow}>{t(`materialTypes.${material.materialTypeCode}`)}</p>
            <h1 className={styles.title} lang={textLang}>
              {title}
            </h1>
            {authorName && (
              <p className={styles.author}>
                <Link to={routes.author(authorName)}>{authorName}</Link>
              </p>
            )}

            <MaterialDetails
              group="main"
              material={material}
              placeOfOrigin={placeOfOrigin}
              keywords={keywords}
            />

            <section className={styles.description}>
              <div className={styles.text} lang={textLang}>
                {description ? (
                  description
                    .split(/\n{2,}/)
                    .map((paragraph, index) => <p key={index}>{paragraph}</p>)
                ) : (
                  <p className={styles.muted}>{t('material.noDescription')}</p>
                )}
              </div>
              {material.originalTitle && (
                <details className={styles.original}>
                  <summary>{originalLanguageName ?? t('material.original')}</summary>
                  <div lang={material.originalLanguageCode ?? undefined}>
                    <p className={styles.originalTitle}>{material.originalTitle}</p>
                    {material.originalDescription?.split(/\n{2,}/).map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              )}
            </section>
          </div>
        </div>

        {showViewer && (
          <section className={styles.section}>
            <MaterialViewer material={material} title={title} />
          </section>
        )}

        <OtherFiles material={material} />

        <section className={styles.section} aria-labelledby="material-details">
          <h2 id="material-details" className={styles.sectionTitle}>
            {t('material.details')}
          </h2>
          <MaterialDetails
            group="extra"
            material={material}
            placeOfOrigin={placeOfOrigin}
            keywords={keywords}
          />
        </section>

        <div className={styles.related}>
          <RelatedMaterials material={material} />
        </div>
      </Container>
    </article>
  )
}

function MaterialNotFound() {
  const { t } = useTranslation()
  useDocumentTitle(t('material.notFoundTitle'))
  return (
    <Container narrow className={styles.notFound}>
      <h1>{t('material.notFoundTitle')}</h1>
      <p>{t('material.notFoundText')}</p>
      <ButtonLink to={routes.catalog}>{t('nav.catalog')}</ButtonLink>
    </Container>
  )
}

function MaterialPageSkeleton() {
  return (
    <Container className={styles.page} aria-busy="true">
      <Skeleton width="12rem" height="0.9em" />
      <div className={styles.top}>
        <Skeleton height="360px" className={styles.media} />
        <div className={styles.info}>
          <Skeleton width="70%" height="2.6rem" />
          <Skeleton width="30%" height="1.1rem" className={styles.skeletonGap} />
        </div>
      </div>
    </Container>
  )
}

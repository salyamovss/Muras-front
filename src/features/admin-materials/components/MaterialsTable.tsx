import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate } from '@/shared/lib/format'
import { Icon } from '@/shared/ui'
import { useFromHere } from '../backLink'
import { adminMaterialTitle } from '../lib'
import type { AdminMaterial } from '../types'
import { StatusBadge } from './StatusBadge'
import styles from './MaterialsTable.module.css'

const isOnSite = (material: AdminMaterial) =>
  material.materialStatus === 'PUBLISHED' || material.materialStatus === 'DELETE_REQUESTED'

interface MaterialsTableProps {
  materials: AdminMaterial[]
  linkTo: (material: AdminMaterial) => string
  showAuthor?: boolean
  actions?: (material: AdminMaterial) => ReactNode
  selection?: {
    selected: string[]
    canSelect: (material: AdminMaterial) => boolean
    onChange: (selected: string[]) => void
  }
}

export function MaterialsTable({
  materials,
  linkTo,
  showAuthor,
  actions,
  selection,
}: MaterialsTableProps) {
  const { t } = useTranslation()
  const fromHere = useFromHere()
  const language = useUiLanguage()
  const selectable = selection ? materials.filter(selection.canSelect).map((m) => m.id) : []
  const allSelected =
    selectable.length > 0 && selectable.every((id) => selection?.selected.includes(id))

  const toggle = (id: string, checked: boolean) =>
    selection?.onChange(
      checked ? [...selection.selected, id] : selection.selected.filter((item) => item !== id),
    )

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {selection && (
              <th className={styles.check}>
                <input
                  type="checkbox"
                  aria-label={t('admin.materials.selectAll')}
                  checked={allSelected}
                  disabled={selectable.length === 0}
                  onChange={(event) => selection.onChange(event.target.checked ? selectable : [])}
                />
              </th>
            )}
            <th>{t('admin.materials.columns.title')}</th>
            <th>{t('admin.materials.columns.type')}</th>
            <th>{t('admin.materials.columns.status')}</th>
            {showAuthor && <th>{t('admin.materials.columns.author')}</th>}
            <th>{t('admin.materials.columns.updated')}</th>
            {actions && (
              <th className={styles.actionsHead}>{t('admin.materials.columns.actions')}</th>
            )}
          </tr>
        </thead>
        <tbody>
          {materials.map((material) => (
            <tr key={material.id}>
              {selection && (
                <td className={styles.check}>
                  {selection.canSelect(material) && (
                    <input
                      type="checkbox"
                      aria-label={t('admin.materials.select')}
                      checked={selection.selected.includes(material.id)}
                      onChange={(event) => toggle(material.id, event.target.checked)}
                    />
                  )}
                </td>
              )}
              <td className={styles.titleCell}>
                <Link to={linkTo(material)} state={fromHere} className={styles.title}>
                  {adminMaterialTitle(material, language) || t('admin.materials.untitled')}
                </Link>
                {material.slug && isOnSite(material) && (
                  <Link
                    to={routes.material(material.slug)}
                    target="_blank"
                    rel="noopener"
                    className={styles.siteLink}
                  >
                    <Icon name="external" size={14} />
                    {t('admin.detail.viewOnSite')}
                  </Link>
                )}
              </td>
              <td className={styles.muted} data-label={t('admin.materials.columns.type')}>
                {material.materialTypeCode ? t(`materialTypes.${material.materialTypeCode}`) : '—'}
              </td>
              <td data-label={t('admin.materials.columns.status')}>
                <StatusBadge status={material.materialStatus} />
              </td>
              {showAuthor && (
                <td className={styles.muted} data-label={t('admin.materials.columns.author')}>
                  {material.createdByUsername ?? '—'}
                </td>
              )}
              <td className={styles.muted} data-label={t('admin.materials.columns.updated')}>
                {formatDate(material.updatedAt, language)}
              </td>
              {actions && <td className={styles.actions}>{actions(material)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

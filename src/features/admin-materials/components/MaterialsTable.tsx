import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate } from '@/shared/lib/format'
import { adminMaterialTitle } from '../lib'
import type { AdminMaterial } from '../types'
import { StatusBadge } from './StatusBadge'
import styles from './MaterialsTable.module.css'

interface MaterialsTableProps {
  materials: AdminMaterial[]
  linkTo: (material: AdminMaterial) => string
  showAuthor?: boolean
  actions?: (material: AdminMaterial) => ReactNode
}

export function MaterialsTable({ materials, linkTo, showAuthor, actions }: MaterialsTableProps) {
  const { t } = useTranslation()
  const language = useUiLanguage()

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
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
              <td className={styles.titleCell}>
                <Link to={linkTo(material)} className={styles.title}>
                  {adminMaterialTitle(material, language) || t('admin.materials.untitled')}
                </Link>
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

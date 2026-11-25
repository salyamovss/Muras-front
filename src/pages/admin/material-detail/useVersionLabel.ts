import { useTranslation } from 'react-i18next'
import type { AdminMaterial, RemarkVersion } from '@/features/admin-materials/types'
import { useOriginalLanguageName } from '@/features/languages/queries'

export function useVersionLabel(material: AdminMaterial) {
  const { t } = useTranslation()
  const originalName = useOriginalLanguageName(material.originalLanguageCode)
  return (version: RemarkVersion) => {
    if (version === null) return t('admin.remarks.general')
    if (version === 'original') return `${t('admin.form.original')}: ${originalName ?? ''}`
    return t(`languages.${version}`)
  }
}

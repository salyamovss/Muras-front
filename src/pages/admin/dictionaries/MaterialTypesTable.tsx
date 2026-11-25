import { useTranslation } from 'react-i18next'
import { useMaterialTypes } from '@/features/dictionaries/queries'
import { materialTypeIcon } from '@/features/materials/lib/materialTypeIcon'
import type { MaterialTypeCode } from '@/features/materials/types'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { pickName } from '@/shared/lib/translations'
import { ErrorState, Icon, Panel } from '@/shared/ui'
import table from '../adminTable.module.css'
import styles from './DictionariesPage.module.css'

export function MaterialTypesTable() {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const { data, isPending, isError, refetch } = useMaterialTypes()

  return (
    <Panel
      title={t('admin.dictionaries.tabs.types')}
      description={t('admin.dictionaries.typesNote')}
    >
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : isPending ? (
        <p className={styles.muted}>{t('admin.common.loading')}</p>
      ) : (
        <div className={table.wrapper}>
          <table className={table.table}>
            <thead>
              <tr>
                <th>{t('admin.dictionaries.name')}</th>
                <th>{t('admin.dictionaries.materials')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((type) => {
                const icon = materialTypeIcon[type.code as MaterialTypeCode]
                return (
                  <tr key={type.code}>
                    <td className={table.titleCell}>
                      <span className={styles.typeName}>
                        {icon && <Icon name={icon} size={18} />}
                        <strong>{pickName(type.names, language, type.code)}</strong>
                      </span>
                    </td>
                    <td
                      className={cx(table.muted, table.number)}
                      data-label={t('admin.dictionaries.materials')}
                    >
                      {type.materialsCount}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

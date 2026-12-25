import { useTranslation } from 'react-i18next'
import { useOutletContext, useSearchParams } from 'react-router'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import type { User } from '@/features/auth/types'
import type { DictionaryKind } from '@/features/dictionaries/types'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { AdminPageHeader } from '../AdminPageHeader'
import { DictionaryTable } from './DictionaryTable'
import { MaterialTypesTable } from './MaterialTypesTable'
import { TopicRequestsPanel } from './TopicRequestsPanel'
import styles from './DictionariesPage.module.css'

type Tab = DictionaryKind | 'types'

const TABS: Tab[] = ['countries', 'categories', 'languages', 'types']

function Dictionaries() {
  const { t } = useTranslation()
  const user = useOutletContext<User>()
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab') as Tab
  const tab = TABS.includes(requested) ? requested : 'countries'

  useDocumentTitle(t('admin.dictionaries.title'))

  return (
    <>
      <AdminPageHeader title={t('admin.dictionaries.title')} />

      <div className={styles.tabs} role="tablist">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={item === tab}
            className={cx(styles.tab, item === tab && styles.tabActive)}
            onClick={() => setParams(item === 'countries' ? {} : { tab: item }, { replace: true })}
          >
            {t(`admin.dictionaries.tabs.${item}`)}
          </button>
        ))}
      </div>

      {tab === 'categories' && user.role === 'SUPERADMIN' && <TopicRequestsPanel />}
      {tab === 'types' ? <MaterialTypesTable /> : <DictionaryTable key={tab} kind={tab} />}
    </>
  )
}

export default function DictionariesPage() {
  return <RequireAuth permission="DICTIONARY_MANAGE">{() => <Dictionaries />}</RequireAuth>
}

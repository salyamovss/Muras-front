import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import type { SitePageKey } from '@/features/site-pages/types'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import { SupportQrForm } from '../messages/SupportSettings'
import { ContactsForm } from './ContactsForm'
import { PageTextsForm } from './PageTextsForm'
import styles from './SitePages.module.css'

const TABS: SitePageKey[] = ['contacts', 'about', 'terms', 'support']

const LINKS: Record<SitePageKey, string> = {
  contacts: routes.contacts,
  about: routes.about,
  terms: routes.terms,
  support: routes.support,
}

function SitePagesPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab') as SitePageKey
  const tab = TABS.includes(requested) ? requested : 'contacts'
  useDocumentTitle(t('admin.sitePages.pageTitle'))

  return (
    <>
      <AdminPageHeader
        title={t('admin.sitePages.pageTitle')}
        lead={t('admin.sitePages.pageLead')}
        actions={
          <a href={LINKS[tab]} target="_blank" rel="noreferrer">
            {t('admin.siteContacts.open')}
          </a>
        }
      />

      <div className={styles.tabs} role="tablist">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={item === tab}
            className={cx(styles.tab, item === tab && styles.tabActive)}
            onClick={() => setParams(item === 'contacts' ? {} : { tab: item }, { replace: true })}
          >
            {t(`admin.sitePages.tabs.${item}`)}
          </button>
        ))}
      </div>

      <div className={styles.stack}>
        {tab === 'contacts' && <ContactsForm />}
        {tab === 'support' && (
          <Panel>
            <SupportQrForm />
          </Panel>
        )}
        <PageTextsForm key={tab} page={tab} />
      </div>
    </>
  )
}

export default function SitePagesRoute() {
  return <RequireAuth roles={['SUPERADMIN']}>{() => <SitePagesPage />}</RequireAuth>
}

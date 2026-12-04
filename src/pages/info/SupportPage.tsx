import { Link } from 'react-router'
import { supportQrUrl } from '@/features/support/api'
import { useSupportPage } from '@/features/support/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container, Icon, PageHeader } from '@/shared/ui'
import { supportPage } from './content'
import styles from './SupportPage.module.css'

export default function SupportPage() {
  const language = useUiLanguage()
  const content = supportPage[language]
  const { data } = useSupportPage()
  useDocumentTitle(content.title)

  const qrVersion = data?.qrVersion ?? null

  return (
    <article>
      <PageHeader title={content.title} lead={content.lead} />

      <Container className={styles.layout}>
        {qrVersion !== null && (
          <figure className={styles.qr}>
            <img src={supportQrUrl(qrVersion)} alt="QR" width={240} height={240} />
            <figcaption>{content.qr}</figcaption>
          </figure>
        )}

        <div className={styles.blocks}>
          <section className={styles.block}>
            <h2 className={styles.blockTitle}>{content.digitization.title}</h2>
            <p>{content.digitization.text}</p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.blockTitle}>{content.partner.title}</h2>
            <p>{content.partner.text}</p>
            <Link className={styles.link} to={routes.contacts}>
              {content.partner.link}
              <Icon name="chevronRight" size={16} />
            </Link>
          </section>
        </div>
      </Container>
    </article>
  )
}

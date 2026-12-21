import { Link } from 'react-router'
import { supportQrUrl } from '@/features/support/api'
import { useSupportPage } from '@/features/support/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container } from '@/shared/ui'
import { useSitePage } from '@/features/site-pages/queries'
import { resolveSupportPage } from './resolve'
import styles from './SupportPage.module.css'

export default function SupportPage() {
  const language = useUiLanguage()
  const texts = useSitePage('support')
  const content = resolveSupportPage(language, texts.data?.[language])
  const { data } = useSupportPage()
  useDocumentTitle(texts.isPending ? '' : content.title)

  const qrVersion = data?.qrVersion ?? null
  if (texts.isPending)
    return <article className={`${styles.page} ${styles.pending}`} aria-busy="true" />

  return (
    <article className={styles.page}>
      <Container narrow>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{content.eyebrow}</p>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.lead}>{content.lead}</p>
        </header>

        <div className={styles.blocks}>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>{content.digitization.title}</h2>
            <p className={styles.cardText}>{content.digitization.text}</p>
          </section>

          {qrVersion !== null && (
            <section className={styles.qrRow}>
              <img
                className={styles.qr}
                src={supportQrUrl(qrVersion)}
                alt="QR"
                width={220}
                height={220}
              />
              <div className={styles.card}>
                <p className={styles.qrText}>{content.qr}</p>
              </div>
            </section>
          )}

          <section className={styles.partner}>
            <h2 className={styles.cardTitle}>{content.partner.title}</h2>
            <p className={styles.cardText}>{content.partner.text}</p>
            <Link className={styles.partnerEmail} to={routes.contacts}>
              {content.partner.link}
            </Link>
          </section>
        </div>
      </Container>
    </article>
  )
}

import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, Ornament } from '@/shared/ui'
import { useContactItems } from '@/features/site-contacts/queries'
import { useSitePage } from '@/features/site-pages/queries'
import { type InfoPageKey } from './content'
import { resolveInfoPage, resolveSupportPage } from './resolve'
import { SupportForm } from './SupportForm'
import styles from './InfoPage.module.css'

export function InfoPage({ page }: { page: InfoPageKey }) {
  const language = useUiLanguage()
  const texts = useSitePage(page)
  const support = useSitePage('support', page === 'about')
  const content = resolveInfoPage(page, language, texts.data?.[language])
  const contacts = useContactItems()
  useDocumentTitle(texts.isPending ? '' : content.title)

  // the saved text replaces the default one, so the default is not flashed while loading
  if (texts.isPending) return <article className={styles.pending} aria-busy="true" />

  return (
    <article>
      <header className={styles.header}>
        <Ornament className={styles.ornament} />
        <Container narrow>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.lead}>{content.lead}</p>
          {page === 'about' && (
            <ButtonLink to={routes.support} className={styles.headerAction}>
              {resolveSupportPage(language, support.data?.[language]).title}
            </ButtonLink>
          )}
        </Container>
      </header>

      <Container narrow className={styles.body}>
        {page === 'contacts' && contacts.length > 0 && (
          <dl className={styles.contacts}>
            {contacts.map((item) => (
              <div key={item.key} className={styles.contact}>
                <dt>{item.label}</dt>
                <dd>{item.href ? <a href={item.href}>{item.value}</a> : item.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {page === 'contacts' && <SupportForm />}

        {content.sections.map((section, index) => (
          <section key={index} className={styles.section}>
            {section.title && <h2 className={styles.sectionTitle}>{section.title}</h2>}
            {section.paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </section>
        ))}
      </Container>
    </article>
  )
}

export const AboutPage = () => <InfoPage page="about" />
export const ContactsPage = () => <InfoPage page="contacts" />
export const TermsPage = () => <InfoPage page="terms" />

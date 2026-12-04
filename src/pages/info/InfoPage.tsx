import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, Ornament } from '@/shared/ui'
import { contacts, infoPages, supportPage, type InfoPageKey } from './content'
import { SupportForm } from './SupportForm'
import styles from './InfoPage.module.css'

export function InfoPage({ page }: { page: InfoPageKey }) {
  const language = useUiLanguage()
  const content = infoPages[page][language]
  useDocumentTitle(content.title)

  return (
    <article>
      <header className={styles.header}>
        <Ornament className={styles.ornament} />
        <Container narrow>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.lead}>{content.lead}</p>
          {page === 'about' && (
            <ButtonLink to={routes.support} className={styles.headerAction}>
              {supportPage[language].title}
            </ButtonLink>
          )}
        </Container>
      </header>

      <Container narrow className={styles.body}>
        {page === 'contacts' && (
          <dl className={styles.contacts}>
            {contacts.map((item) => (
              <div key={item.label.en} className={styles.contact}>
                <dt>{item.label[language]}</dt>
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

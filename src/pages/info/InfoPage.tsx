import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container, Ornament } from '@/shared/ui'
import { contacts, infoPages, type InfoPageKey } from './content'
import styles from './InfoPage.module.css'
import { SupportForm } from './SupportForm'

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

        {content.sections.map((section, index) => (
          <section key={index} className={styles.section}>
            {section.title && <h2 className={styles.sectionTitle}>{section.title}</h2>}
            {section.paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </section>
        ))}

        {page === 'support' && <SupportForm />}
      </Container>
    </article>
  )
}

export const AboutPage = () => <InfoPage page="about" />
export const ContactsPage = () => <InfoPage page="contacts" />
export const SupportPage = () => <InfoPage page="support" />
export const TermsPage = () => <InfoPage page="terms" />

import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, PageHeader } from '@/shared/ui'
import { ContactValue } from './ContactValue'
import { contacts, infoPages, supportPage, type InfoPageKey } from './content'
import { SupportForm } from './SupportForm'
import styles from './InfoPage.module.css'

export function InfoPage({ page }: { page: InfoPageKey }) {
  const language = useUiLanguage()
  const content = infoPages[page][language]
  useDocumentTitle(content.title)

  const sections = content.sections.map((section, index) => (
    <section key={index} className={styles.section}>
      {section.title && <h2 className={styles.sectionTitle}>{section.title}</h2>}
      {section.paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </section>
  ))

  if (page === 'contacts') {
    return (
      <article>
        <PageHeader title={content.title} lead={content.lead} />
        <Container className={styles.contactsLayout}>
          <div>
            <dl className={styles.contacts}>
              {contacts.map((item) => (
                <div key={item.label.en} className={styles.contact}>
                  <dt>{item.label[language]}</dt>
                  <dd>
                    <ContactValue item={item} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className={styles.prose}>{sections}</div>
          </div>
          <SupportForm />
        </Container>
      </article>
    )
  }

  return (
    <article>
      <PageHeader narrow title={content.title} lead={content.lead}>
        {page === 'about' && (
          <ButtonLink to={routes.support} variant="secondary">
            {supportPage[language].title}
          </ButtonLink>
        )}
      </PageHeader>
      <Container narrow className={styles.prose}>
        {sections}
      </Container>
    </article>
  )
}

export const AboutPage = () => <InfoPage page="about" />
export const ContactsPage = () => <InfoPage page="contacts" />
export const TermsPage = () => <InfoPage page="terms" />

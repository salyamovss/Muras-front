import { useTranslation } from 'react-i18next'
import { isPlaceholder, type ContactItem } from './content'
import styles from './ContactValue.module.css'

// Until the team fills in real contacts the placeholder is shown as "to be confirmed", not as a link
export function ContactValue({ item }: { item: ContactItem }) {
  const { t } = useTranslation()
  if (isPlaceholder(item)) return <span className={styles.pending}>{t('info.pending')}</span>
  return item.href ? <a href={item.href}>{item.value}</a> : <span>{item.value}</span>
}

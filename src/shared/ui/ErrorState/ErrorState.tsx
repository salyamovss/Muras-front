import { useTranslation } from 'react-i18next'
import { Button } from '../Button/Button'
import styles from './ErrorState.module.css'

interface ErrorStateProps {
  onRetry?: () => void
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  const { t } = useTranslation()
  return (
    <div className={styles.root} role="alert">
      <p>{t('errors.loadFailed')}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t('errors.retry')}
        </Button>
      )}
    </div>
  )
}

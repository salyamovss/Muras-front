import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/http'
import { Button } from '../Button/Button'
import styles from './ErrorState.module.css'

interface ErrorStateProps {
  error?: unknown
  onRetry?: () => void
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const { t } = useTranslation()
  const reason = error instanceof ApiError ? error.message : null
  return (
    <div className={styles.root} role="alert">
      <div className={styles.text}>
        <p>{reason ? t('errors.loadFailedShort') : t('errors.loadFailed')}</p>
        {reason && <p className={styles.reason}>{reason}</p>}
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t('errors.retry')}
        </Button>
      )}
    </div>
  )
}

import { useTranslation } from 'react-i18next'
import { cx } from '@/shared/lib/cx'
import styles from './VersionCards.module.css'

export interface VersionCard {
  key: string
  label: string
  complete: boolean
  note?: string
  invalid?: boolean
}

interface VersionCardsProps {
  cards: VersionCard[]
  current: string
  onSelect: (key: string) => void
}

export function VersionCards({ cards, current, onSelect }: VersionCardsProps) {
  const { t } = useTranslation()
  return (
    <div className={styles.cards} role="tablist">
      {cards.map((card) => (
        <button
          key={card.key}
          type="button"
          role="tab"
          aria-selected={card.key === current}
          className={cx(
            styles.card,
            card.key === current && styles.active,
            card.invalid && styles.invalid,
          )}
          data-invalid={card.invalid || undefined}
          onClick={() => onSelect(card.key)}
        >
          <span className={styles.label}>{card.label}</span>
          {card.note ? (
            <span className={styles.state}>{card.note}</span>
          ) : (
            <span className={cx(styles.state, card.complete && styles.complete)}>
              {card.complete ? t('admin.form.filled') : t('admin.form.notFilled')}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

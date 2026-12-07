import { useTranslation } from 'react-i18next'
import type { ContentLanguage } from '@/features/materials/types'
import { Button } from '@/shared/ui'
import styles from './TranslateBar.module.css'

export type TranslateState =
  | { kind: 'idle' }
  | { kind: 'empty' }
  | { kind: 'confirm' }
  | { kind: 'done'; languages: ContentLanguage[] }
  | { kind: 'error'; message: string }

interface TranslateBarProps {
  targets: ContentLanguage[]
  hint?: string
  state: TranslateState
  busy: boolean
  disabled?: boolean
  onTranslate: (overwrite: boolean) => void
  onCancel: () => void
}

export function TranslateBar({
  targets,
  hint,
  state,
  busy,
  disabled = false,
  onTranslate,
  onCancel,
}: TranslateBarProps) {
  const { t } = useTranslation()
  const names = (codes: ContentLanguage[]) => codes.map((code) => t(`languages.${code}`)).join(', ')

  let message = hint ?? t('admin.translate.hint', { languages: names(targets) })
  if (state.kind === 'empty') message = t('admin.translate.empty')
  if (state.kind === 'confirm') message = t('admin.translate.confirm')
  if (state.kind === 'done')
    message = t('admin.translate.done', { languages: names(state.languages) })
  if (state.kind === 'error') message = state.message

  return (
    <div className={styles.bar}>
      <p
        className={state.kind === 'error' ? styles.error : styles.text}
        role={state.kind === 'error' ? 'alert' : 'status'}
      >
        {message}
      </p>
      <div className={styles.buttons}>
        {state.kind === 'confirm' ? (
          <>
            <Button size="sm" variant="secondary" disabled={busy} onClick={onCancel}>
              {t('admin.form.cancel')}
            </Button>
            <Button size="sm" disabled={busy} onClick={() => onTranslate(true)}>
              {t('admin.translate.replace')}
            </Button>
          </>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            disabled={busy || disabled}
            onClick={() => onTranslate(false)}
          >
            {busy ? t('admin.translate.running') : t('admin.translate.button')}
          </Button>
        )}
      </div>
    </div>
  )
}

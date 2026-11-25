import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { User } from '@/features/auth/types'
import { useSetPassword } from '@/features/users/queries'
import { Button, Field, Modal, TextInput } from '@/shared/ui'
import { generatePassword } from './password'
import styles from './UsersPage.module.css'

interface PasswordModalProps {
  user: User
  name: string
  onClose: () => void
  onDone: (notice: string) => void
}

export function PasswordModal({ user, name, onClose, onDone }: PasswordModalProps) {
  const { t } = useTranslation()
  const setPassword = useSetPassword()
  const [password, setValue] = useState('')
  const tooShort = password.length < 8

  return (
    <Modal
      open
      title={t('admin.users.passwordTitle', { name })}
      description={t('admin.users.passwordText')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('admin.common.cancel')}
          </Button>
          <Button
            disabled={tooShort || setPassword.isPending}
            onClick={() =>
              setPassword.mutate(
                { id: user.id, password },
                { onSuccess: () => onDone(t('admin.users.passwordSaved')) },
              )
            }
          >
            {t('admin.common.save')}
          </Button>
        </>
      }
    >
      <Field
        label={t('admin.users.initialPassword')}
        hint={t('admin.users.passwordHint')}
        error={setPassword.isError ? setPassword.error.message : undefined}
        required
      >
        {(id) => (
          <div className={styles.passwordRow}>
            <TextInput
              id={id}
              value={password}
              maxLength={72}
              autoComplete="new-password"
              spellCheck={false}
              onChange={(event) => setValue(event.target.value)}
            />
            <Button size="sm" variant="ghost" onClick={() => setValue(generatePassword())}>
              {t('admin.users.generate')}
            </Button>
          </div>
        )}
      </Field>
    </Modal>
  )
}

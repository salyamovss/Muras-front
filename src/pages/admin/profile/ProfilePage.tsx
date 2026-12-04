import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router'
import { useChangePassword, useUpdateProfile } from '@/features/auth/queries'
import type { User } from '@/features/auth/types'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, Field, Panel, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './ProfilePage.module.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ProfilePage() {
  const { t } = useTranslation()
  const user = useOutletContext<User>()
  useDocumentTitle(t('admin.profile.title'))

  return (
    <>
      <AdminPageHeader title={t('admin.profile.title')} />
      <div className={styles.layout}>
        <ProfileForm user={user} />
        <PasswordForm />
      </div>
    </>
  )
}

function ProfileForm({ user }: { user: User }) {
  const { t } = useTranslation()
  const update = useUpdateProfile()
  const [fullName, setFullName] = useState(user.fullName ?? '')
  const [email, setEmail] = useState(user.email ?? '')
  const [touched, setTouched] = useState(false)

  const errors = {
    fullName: !fullName.trim() ? t('admin.common.required') : undefined,
    email: !EMAIL.test(email.trim()) ? t('admin.users.invalidEmail') : undefined,
  }
  const show = (error?: string) => (touched ? error : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (errors.fullName || errors.email) return
    update.mutate({ fullName: fullName.trim(), email: email.trim() })
  }

  const changed = () => update.reset()

  return (
    <Panel title={t('admin.profile.data')}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <dl className={styles.facts}>
          <div>
            <dt>{t('admin.profile.username')}</dt>
            <dd>{user.username}</dd>
          </div>
          <div>
            <dt>{t('admin.profile.role')}</dt>
            <dd>{t(`admin.roles.${user.role}`)}</dd>
          </div>
        </dl>
        <Field label={t('admin.profile.fullName')} error={show(errors.fullName)}>
          {(id) => (
            <TextInput
              id={id}
              value={fullName}
              maxLength={100}
              autoComplete="name"
              onChange={(event) => {
                setFullName(event.target.value)
                changed()
              }}
            />
          )}
        </Field>
        <Field label={t('admin.profile.email')} error={show(errors.email)}>
          {(id) => (
            <TextInput
              id={id}
              type="email"
              value={email}
              maxLength={255}
              autoComplete="email"
              onChange={(event) => {
                setEmail(event.target.value)
                changed()
              }}
            />
          )}
        </Field>
        {update.isError && (
          <p className={styles.error} role="alert">
            {update.error.message}
          </p>
        )}
        <div className={styles.actions}>
          {update.isSuccess && (
            <span className={styles.saved} role="status">
              {t('admin.profile.saved')}
            </span>
          )}
          <Button type="submit" disabled={update.isPending}>
            {t('admin.common.save')}
          </Button>
        </div>
      </form>
    </Panel>
  )
}

function PasswordForm() {
  const { t } = useTranslation()
  const change = useChangePassword()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [touched, setTouched] = useState(false)

  const errors = {
    current: !current ? t('admin.common.required') : undefined,
    next: next.length < 8 ? t('admin.users.shortPassword') : undefined,
    repeat: repeat !== next ? t('admin.profile.mismatch') : undefined,
  }
  const show = (error?: string) => (touched ? error : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (errors.current || errors.next || errors.repeat) return
    change.mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          setCurrent('')
          setNext('')
          setRepeat('')
          setTouched(false)
        },
      },
    )
  }

  const input =
    (value: string, set: (value: string) => void, autoComplete: string) => (id: string) => (
      <TextInput
        id={id}
        type="password"
        value={value}
        maxLength={72}
        autoComplete={autoComplete}
        onChange={(event) => {
          set(event.target.value)
          change.reset()
        }}
      />
    )

  return (
    <Panel title={t('admin.profile.password')}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <Field label={t('admin.profile.currentPassword')} error={show(errors.current)}>
          {input(current, setCurrent, 'current-password')}
        </Field>
        <Field
          label={t('admin.profile.newPassword')}
          hint={t('admin.profile.passwordHint')}
          error={show(errors.next)}
        >
          {input(next, setNext, 'new-password')}
        </Field>
        <Field label={t('admin.profile.repeatPassword')} error={show(errors.repeat)}>
          {input(repeat, setRepeat, 'new-password')}
        </Field>
        {change.isError && (
          <p className={styles.error} role="alert">
            {change.error.message}
          </p>
        )}
        <div className={styles.actions}>
          {change.isSuccess && (
            <span className={styles.saved} role="status">
              {t('admin.profile.passwordSaved')}
            </span>
          )}
          <Button type="submit" disabled={change.isPending}>
            {t('admin.profile.changePassword')}
          </Button>
        </div>
      </form>
    </Panel>
  )
}

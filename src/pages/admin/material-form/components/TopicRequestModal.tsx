import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useCreateTopicRequest } from '@/features/topic-requests/queries'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Button, Field, Modal, TextArea, TextInput } from '@/shared/ui'
import styles from '../MaterialFormPage.module.css'

interface TopicRequestModalProps {
  initialName: string
  // saves a new material as a draft, so the request can point to it
  getMaterialId: () => Promise<string | undefined>
  onClose: () => void
  onSent: (name: string, materialId?: string) => void
}

export function TopicRequestModal({
  initialName,
  getMaterialId,
  onClose,
  onSent,
}: TopicRequestModalProps) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const create = useCreateTopicRequest()
  const [name, setName] = useState(initialName)
  const [comment, setComment] = useState('')
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)

  const nameError = touched && !name.trim() ? t('admin.common.required') : undefined

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!name.trim() || sending) return
    setSending(true)
    try {
      const materialId = await getMaterialId()
      await create.mutateAsync({
        name: name.trim(),
        language,
        comment: comment.trim() || undefined,
        materialId,
      })
      onSent(name.trim(), materialId)
    } catch {
      setSending(false)
    }
  }

  return (
    <Modal
      open
      title={t('admin.topicRequest.title')}
      description={t('admin.topicRequest.description')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('admin.common.cancel')}
          </Button>
          <Button type="submit" form="topic-request-form" disabled={sending}>
            {t('admin.topicRequest.send')}
          </Button>
        </>
      }
    >
      <form
        id="topic-request-form"
        className={styles.stack}
        onSubmit={(event) => void submit(event)}
        noValidate
      >
        <Field label={t('admin.topicRequest.name')} error={nameError}>
          {(id) => (
            <TextInput
              id={id}
              value={name}
              maxLength={250}
              aria-invalid={Boolean(nameError)}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
        <Field label={t('admin.topicRequest.comment')}>
          {(id) => (
            <TextArea
              id={id}
              rows={3}
              value={comment}
              maxLength={1000}
              onChange={(event) => setComment(event.target.value)}
            />
          )}
        </Field>
        {create.isError && (
          <p className={styles.fieldError} role="alert">
            {create.error.message}
          </p>
        )}
      </form>
    </Modal>
  )
}

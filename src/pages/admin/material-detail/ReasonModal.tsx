import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Field, Modal, TextArea } from '@/shared/ui'

interface ReasonModalProps {
  open: boolean
  title: string
  label: string
  hint?: string
  submitLabel: string
  optional?: boolean
  busy?: boolean
  error?: string | null
  onSubmit: (reason: string) => void
  onClose: () => void
}

export function ReasonModal({
  open,
  title,
  label,
  hint,
  submitLabel,
  optional,
  busy,
  error,
  onSubmit,
  onClose,
}: ReasonModalProps) {
  const { t } = useTranslation()
  const [reason, setReason] = useState('')

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('admin.common.cancel')}
          </Button>
          <Button
            disabled={(!optional && !reason.trim()) || busy}
            onClick={() => onSubmit(reason.trim())}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      <Field label={label} hint={hint} error={error ?? undefined} required={!optional}>
        {(id) => (
          <TextArea
            id={id}
            rows={5}
            maxLength={2000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
      </Field>
    </Modal>
  )
}

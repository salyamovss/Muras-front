import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Permission } from '@/features/auth/types'
import { useSaveTemplate } from '@/features/permission-templates/queries'
import type { PermissionTemplate } from '@/features/permission-templates/types'
import { Button, Field, Modal, TextArea, TextInput } from '@/shared/ui'
import { PermissionList } from './PermissionList'
import styles from './UsersPage.module.css'

interface TemplateModalProps {
  template?: PermissionTemplate
  onClose: () => void
  onDone: (notice: string) => void
}

export function TemplateModal({ template, onClose, onDone }: TemplateModalProps) {
  const { t } = useTranslation()
  const save = useSaveTemplate()
  const [name, setName] = useState(template?.name ?? '')
  const [description, setDescription] = useState(template?.description ?? '')
  const [permissions, setPermissions] = useState<Permission[]>(template?.permissions ?? [])
  const [touched, setTouched] = useState(false)

  const nameError = !name.trim() ? t('admin.common.required') : undefined

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (nameError) return
    save.mutate(
      {
        id: template?.id,
        body: { name: name.trim(), description: description.trim() || null, permissions },
      },
      { onSuccess: () => onDone(t('admin.templates.saved')) },
    )
  }

  return (
    <Modal
      open
      title={template ? t('admin.templates.editTitle') : t('admin.templates.createTitle')}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('admin.common.cancel')}
          </Button>
          <Button type="submit" form="template-form" disabled={save.isPending}>
            {t('admin.common.save')}
          </Button>
        </>
      }
    >
      <form id="template-form" className={styles.form} onSubmit={submit} noValidate>
        <Field label={t('admin.templates.name')} error={touched ? nameError : undefined}>
          {(id) => (
            <TextInput
              id={id}
              value={name}
              maxLength={100}
              placeholder={t('admin.templates.namePlaceholder')}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
        <Field label={t('admin.templates.description')}>
          {(id) => (
            <TextArea
              id={id}
              rows={2}
              value={description}
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
            />
          )}
        </Field>
        <PermissionList
          value={permissions}
          hint={t('admin.templates.permissionsHint')}
          onChange={setPermissions}
        />
        {save.isError && <p className={styles.error}>{save.error.message}</p>}
      </form>
    </Modal>
  )
}

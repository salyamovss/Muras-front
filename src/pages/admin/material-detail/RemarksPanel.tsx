import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useRemarkActions, useRemarks } from '@/features/admin-materials/queries'
import type { AdminMaterial, RemarkVersion, ReviewRemark } from '@/features/admin-materials/types'
import { Button, Field, Panel, Select, TextArea } from '@/shared/ui'
import styles from './RemarksPanel.module.css'
import { useVersionLabel } from './useVersionLabel'

const VERSIONS: RemarkVersion[] = [null, 'ky', 'ru', 'en', 'original']

interface RemarksPanelProps {
  material: AdminMaterial
  editable: boolean
}

// While the material is under review the superadmin leaves remarks here,
// after a return the admin sees them grouped by version
export function RemarksPanel({ material, editable }: RemarksPanelProps) {
  const { t } = useTranslation()
  const { data: remarks } = useRemarks(material.id)
  const { add, remove } = useRemarkActions(material.id)
  const versionLabel = useVersionLabel(material)
  const [version, setVersion] = useState<RemarkVersion>(null)
  const [text, setText] = useState('')

  const versions = VERSIONS.filter((v) => v !== 'original' || material.originalTitle)

  if (!editable && !remarks?.length) return null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    add.mutate({ versionCode: version, text: text.trim() }, { onSuccess: () => setText('') })
  }

  const groups = versions
    .map((v) => ({ version: v, items: remarks?.filter((r) => r.versionCode === v) ?? [] }))
    .filter((group) => group.items.length > 0)

  return (
    <Panel title={t('admin.remarks.title')} className={styles.panel}>
      {groups.length === 0 ? (
        <p className={styles.muted}>{t('admin.remarks.empty')}</p>
      ) : (
        <div className={styles.groups}>
          {groups.map((group) => (
            <section key={group.version ?? 'general'}>
              <h3 className={styles.groupTitle}>{versionLabel(group.version)}</h3>
              <ul className={styles.list}>
                {group.items.map((remark) => (
                  <RemarkItem
                    key={remark.id}
                    remark={remark}
                    onDelete={editable ? () => remove.mutate(remark.id) : undefined}
                    busy={remove.isPending && remove.variables === remark.id}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {editable && (
        <form className={styles.form} onSubmit={submit}>
          <Field label={t('admin.remarks.version')}>
            {(id) => (
              <Select
                id={id}
                value={version ?? ''}
                onChange={(event) => setVersion((event.target.value || null) as RemarkVersion)}
              >
                {versions.map((v) => (
                  <option key={v ?? 'general'} value={v ?? ''}>
                    {versionLabel(v)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            label={t('admin.remarks.text')}
            error={add.isError ? add.error.message : undefined}
          >
            {(id) => (
              <TextArea
                id={id}
                rows={3}
                maxLength={2000}
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            )}
          </Field>
          <div className={styles.formActions}>
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              disabled={!text.trim() || add.isPending}
            >
              {t('admin.remarks.add')}
            </Button>
          </div>
        </form>
      )}
    </Panel>
  )
}

function RemarkItem({
  remark,
  onDelete,
  busy,
}: {
  remark: ReviewRemark
  onDelete?: () => void
  busy: boolean
}) {
  const { t } = useTranslation()
  return (
    <li className={styles.remark}>
      <p className={styles.text}>{remark.text}</p>
      {onDelete && (
        <Button variant="ghost" size="sm" disabled={busy} onClick={onDelete}>
          {t('admin.remarks.delete')}
        </Button>
      )}
    </li>
  )
}

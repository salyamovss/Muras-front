import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategoryName } from '@/features/categories/queries'
import type { Category } from '@/features/categories/types'
import { Icon } from '@/shared/ui'
import styles from './CategoryPicker.module.css'

interface CategoryPickerProps {
  categories: Category[]
  value: string[]
  disabled?: boolean
  onChange: (value: string[]) => void
  onRequest?: (name: string) => void
}

export function CategoryPicker({
  categories,
  value,
  disabled,
  onChange,
  onRequest,
}: CategoryPickerProps) {
  const { t } = useTranslation()
  const categoryName = useCategoryName()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const selected = value
    .map((id) => categories.find((category) => category.id === id))
    .filter((category): category is Category => Boolean(category))

  const options = useMemo(() => {
    const search = query.trim().toLowerCase()
    return categories.filter(
      (category) =>
        !value.includes(category.id) &&
        (!search ||
          Object.values(category.names).some((name) => name?.toLowerCase().includes(search))),
    )
  }, [categories, query, value])

  const requestTopic = () => {
    setOpen(false)
    onRequest?.(query.trim())
  }

  const add = (category: Category) => {
    onChange([...value, category.id])
    setQuery('')
    setActive(0)
    inputRef.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActive((index) => Math.min(index + 1, options.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && open && options[active]) {
      event.preventDefault()
      add(options[active])
    } else if (event.key === 'Escape') {
      setOpen(false)
    } else if (event.key === 'Backspace' && !query && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <>
      <div className={styles.picker}>
        <div className={styles.box} onClick={() => inputRef.current?.focus()}>
          {selected.map((category) => (
            <span key={category.id} className={styles.tag}>
              {categoryName(category)}
              {!disabled && (
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={t('admin.form.removeCategory', { name: categoryName(category) })}
                  onClick={() => onChange(value.filter((id) => id !== category.id))}
                >
                  <Icon name="close" size={12} />
                </button>
              )}
            </span>
          ))}
          {!disabled && (
            <input
              ref={inputRef}
              className={styles.input}
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-label={t('admin.form.categories')}
              placeholder={selected.length ? '' : t('admin.form.categoriesPlaceholder')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              onKeyDown={onKeyDown}
            />
          )}
        </div>
        {open && !disabled && (
          <ul id={listId} role="listbox" className={styles.list}>
            {options.length === 0 ? (
              <li className={styles.empty}>
                {t('admin.form.categoriesEmpty')}
                {onRequest && (
                  <button
                    type="button"
                    className={styles.request}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={requestTopic}
                  >
                    {t('admin.topicRequest.link')}
                  </button>
                )}
              </li>
            ) : (
              options.map((category, index) => (
                <li
                  key={category.id}
                  role="option"
                  aria-selected={index === active}
                  className={index === active ? styles.optionActive : styles.option}
                  onMouseEnter={() => setActive(index)}
                  // mousedown keeps the focus in the input, so the list does not close first
                  onMouseDown={(event) => {
                    event.preventDefault()
                    add(category)
                  }}
                >
                  {categoryName(category)}
                </li>
              ))
            )}
          </ul>
        )}
      </div>
      {onRequest && !disabled && (
        <p className={styles.hint}>
          {t('admin.topicRequest.question')}{' '}
          <button
            type="button"
            className={styles.request}
            onMouseDown={(event) => event.preventDefault()}
            onClick={requestTopic}
          >
            {t('admin.topicRequest.link')}
          </button>
        </p>
      )}
    </>
  )
}

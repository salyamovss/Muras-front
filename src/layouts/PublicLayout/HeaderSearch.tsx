import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { materialTypeIcon } from '@/features/materials/lib/materialTypeIcon'
import { MIN_SUGGESTION_LENGTH, useSearchSuggestions } from '@/features/materials/queries'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { Container, Icon, type IconName } from '@/shared/ui'
import styles from './HeaderSearch.module.css'

interface Option {
  key: string
  to: string
  icon: IconName
  label: string
  meta?: string
}

interface Group {
  title: string
  options: Option[]
}

function catalogUrl(query: Record<string, string>) {
  return `${routes.catalog}?${new URLSearchParams(query)}`
}

export function HeaderSearch() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  // Desktop types right in the header, small screens open a panel under it.
  // Either belongs to the page where it was opened, so navigating closes it
  const here = location.pathname + location.search
  const [opened, setOpened] = useState<{ at: string; mode: 'inline' | 'panel' } | null>(null)
  const open = opened?.at === here
  const mode = open ? opened.mode : null
  const inlineRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [active, setActive] = useState(-1)

  const query = useDebouncedValue(value.trim(), 250)
  const suggestions = useSearchSuggestions(query, i18n.resolvedLanguage)
  const showSuggestions = open && query.length >= MIN_SUGGESTION_LENGTH

  const close = () => {
    setOpened(null)
    setActive(-1)
  }

  const openPanel = () => setOpened({ at: here, mode: 'panel' })
  const openInline = () => setOpened({ at: here, mode: 'inline' })

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement
      const typing =
        target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if (event.key === '/' && !typing) {
        event.preventDefault()
        if (inlineRef.current?.offsetParent) inlineRef.current.focus()
        else setOpened({ at: here, mode: 'panel' })
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [here])

  useEffect(() => {
    if (mode === 'panel') inputRef.current?.focus()
  }, [mode])

  const data = showSuggestions ? suggestions.data : undefined
  const groups: Group[] = []
  if (data?.materials.length) {
    groups.push({
      title: t('headerSearch.materials'),
      options: data.materials.map((m) => ({
        key: `m-${m.slug}`,
        to: routes.material(m.slug),
        icon: m.materialTypeCode ? materialTypeIcon[m.materialTypeCode] : 'document',
        label: m.title,
        meta: [m.authorName, m.yearOrPeriod].filter(Boolean).join(' · '),
      })),
    })
  }
  if (data?.categories.length) {
    groups.push({
      title: t('headerSearch.categories'),
      options: data.categories.map((c) => ({
        key: `c-${c.id}`,
        to: catalogUrl({ category: c.slug }),
        icon: 'filter',
        label: c.name,
      })),
    })
  }
  if (data?.authors.length) {
    groups.push({
      title: t('headerSearch.authors'),
      options: data.authors.map((name) => ({
        key: `a-${name}`,
        to: routes.author(name),
        icon: 'user',
        label: name,
      })),
    })
  }
  const options = groups.flatMap((group) => group.options)
  if (showSuggestions) {
    options.push({
      key: 'all',
      to: catalogUrl({ q: query }),
      icon: 'search',
      label: t('headerSearch.showAll', { query }),
    })
  }

  const go = (to: string) => {
    close()
    setValue('')
    inlineRef.current?.blur()
    void navigate(to)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const option = options[active]
    if (option) return go(option.to)
    const q = value.trim()
    if (q) go(catalogUrl({ q }))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      close()
      event.currentTarget.blur()
    } else if (event.key === 'ArrowDown' && options.length) {
      event.preventDefault()
      setActive((active + 1) % options.length)
    } else if (event.key === 'ArrowUp' && options.length) {
      event.preventDefault()
      setActive(active <= 0 ? options.length - 1 : active - 1)
    }
  }

  const optionId = (index: number) => `${listId}-${index}`
  const renderOption = (option: Option) => {
    const current = options.indexOf(option)
    return (
      <li
        key={option.key}
        id={optionId(current)}
        role="option"
        aria-selected={current === active}
        className={cx(styles.option, current === active && styles.activeOption)}
        onMouseEnter={() => setActive(current)}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => go(option.to)}
      >
        <Icon name={option.icon} size={18} className={styles.optionIcon} />
        <span className={styles.optionText}>
          <span className={styles.optionLabel}>{option.label}</span>
          {option.meta && <span className={styles.optionMeta}>{option.meta}</span>}
        </span>
      </li>
    )
  }

  const inputProps = {
    type: 'search',
    value,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setValue(event.target.value)
      setActive(-1)
    },
    onKeyDown: handleKeyDown,
    placeholder: t('search.placeholder'),
    'aria-label': t('search.label'),
    enterKeyHint: 'search',
    autoComplete: 'off',
    role: 'combobox',
    'aria-expanded': showSuggestions,
    'aria-controls': listId,
    'aria-autocomplete': 'list',
    'aria-activedescendant': active >= 0 ? optionId(active) : undefined,
  } as const

  const results = showSuggestions && (
    <div className={styles.results}>
      {data && groups.length === 0 && <p className={styles.empty}>{t('headerSearch.empty')}</p>}
      <ul id={listId} role="listbox" aria-label={t('search.label')} className={styles.list}>
        {groups.map((group) => (
          <li key={group.title} role="presentation">
            <p className={styles.groupTitle}>{group.title}</p>
            <ul role="group" aria-label={group.title} className={styles.list}>
              {group.options.map(renderOption)}
            </ul>
          </li>
        ))}
        {renderOption(options[options.length - 1])}
      </ul>
    </div>
  )

  return (
    <div className={styles.root}>
      <form role="search" className={styles.inline} onSubmit={handleSubmit}>
        <Icon name="search" size={18} className={styles.inlineIcon} />
        <input
          ref={inlineRef}
          {...inputProps}
          placeholder={t('nav.search')}
          className={styles.inlineInput}
          onFocus={openInline}
          onBlur={close}
        />
        {suggestions.isFetching && mode === 'inline' && showSuggestions && (
          <span className={styles.spinner} aria-hidden="true" />
        )}
      </form>
      {mode === 'inline' && results && <div className={styles.dropdown}>{results}</div>}

      <button
        type="button"
        className={styles.trigger}
        aria-label={t('nav.search')}
        aria-expanded={mode === 'panel'}
        onClick={() => (mode === 'panel' ? close() : openPanel())}
      >
        <Icon name={mode === 'panel' ? 'close' : 'search'} size={18} />
      </button>

      {mode === 'panel' && (
        <div className={styles.panel}>
          <div className={styles.backdrop} onClick={close} aria-hidden="true" />
          <Container className={styles.inner}>
            <form role="search" className={styles.form} onSubmit={handleSubmit}>
              <Icon name="search" className={styles.formIcon} />
              <input ref={inputRef} {...inputProps} className={styles.input} />
              {suggestions.isFetching && showSuggestions && (
                <span className={styles.spinner} aria-hidden="true" />
              )}
            </form>
            {results}
            {!showSuggestions && <p className={styles.hint}>{t('headerSearch.hint')}</p>}
          </Container>
        </div>
      )}
    </div>
  )
}

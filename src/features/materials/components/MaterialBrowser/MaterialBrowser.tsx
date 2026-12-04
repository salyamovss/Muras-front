import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { countrySlug, useCountries, useCountryName } from '@/features/countries/queries'
import { useFocusTrap } from '@/shared/lib/useFocusTrap'
import { Button, ErrorState, Icon, Pagination } from '@/shared/ui'
import { useCatalogFilters } from '../../catalog/useCatalogFilters'
import { useCatalogParams, type CatalogParams } from '../../catalog/useCatalogParams'
import { MATERIAL_TYPES, materialTypeIcon } from '../../lib/materialTypeIcon'
import { usePublicMaterials } from '../../queries'
import type { MaterialFilters, MaterialSort } from '../../types'
import { MaterialCard } from '../MaterialCard/MaterialCard'
import { MaterialGrid } from '../MaterialGrid/MaterialGrid'
import { FilterGroup } from './FilterGroup'
import styles from './MaterialBrowser.module.css'

const PAGE_SIZE = 12
const SORTS: MaterialSort[] = ['newest', 'oldest', 'title']

interface MaterialBrowserProps {
  fixed?: MaterialFilters
  hideCountryFilter?: boolean
}

export function MaterialBrowser({ fixed, hideCountryFilter }: MaterialBrowserProps) {
  const { t } = useTranslation()
  const filtersId = useId()
  const { params, update, reset } = useCatalogParams()
  const {
    filters,
    ready,
    countries: selectedCountries,
    categories: selectedCategories,
  } = useCatalogFilters(params, fixed)
  const { data, isPending, isError, isPlaceholderData, refetch } = usePublicMaterials(
    filters,
    params.page - 1,
    PAGE_SIZE,
    { enabled: ready },
  )

  const countries = useCountries()
  const categories = useCategories()
  const countryName = useCountryName()
  const categoryName = useCategoryName()

  const [filtersOpen, setFiltersOpen] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const closeFilters = useCallback(() => setFiltersOpen(false), [])
  useFocusTrap(sidebarRef, filtersOpen, closeFilters)

  useEffect(() => {
    if (!filtersOpen) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [filtersOpen])

  const goToPage = (page: number) => {
    update({ page })
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  type ListKey = 'type' | 'country' | 'category'
  const chips: { key: ListKey; value: string; label: string }[] = [
    ...params.type.map((type) => ({
      key: 'type' as const,
      value: type,
      label: t(`materialTypesPlural.${type}`),
    })),
    ...(hideCountryFilter ? [] : selectedCountries).map((c) => ({
      key: 'country' as const,
      value: countrySlug(c),
      label: countryName(c),
    })),
    ...selectedCategories.map((c) => ({
      key: 'category' as const,
      value: c.slug,
      label: categoryName(c),
    })),
  ]

  const removeChip = (key: ListKey, value: string) =>
    update({ [key]: (params[key] as string[]).filter((v) => v !== value) })

  return (
    <div className={styles.browser}>
      <div
        className={styles.backdrop}
        data-open={filtersOpen}
        onClick={() => setFiltersOpen(false)}
        aria-hidden="true"
      />
      <aside
        ref={sidebarRef}
        className={styles.sidebar}
        data-open={filtersOpen}
        aria-labelledby={filtersId}
        role={filtersOpen ? 'dialog' : undefined}
        aria-modal={filtersOpen || undefined}
      >
        <div className={styles.sidebarHeader}>
          <h2 id={filtersId}>{t('filters.title')}</h2>
          <button
            type="button"
            className={styles.close}
            onClick={() => setFiltersOpen(false)}
            aria-label={t('nav.close')}
          >
            <Icon name="close" />
          </button>
        </div>

        <FilterGroup
          legend={t('filters.type')}
          value={params.type}
          onChange={(value) => update({ type: value as CatalogParams['type'] })}
          options={MATERIAL_TYPES.map((type) => ({
            value: type,
            label: t(`materialTypesPlural.${type}`),
            icon: <Icon name={materialTypeIcon[type]} size={18} />,
          }))}
        />

        {!hideCountryFilter && countries.data && (
          <FilterGroup
            legend={t('filters.country')}
            value={params.country}
            onChange={(value) => update({ country: value })}
            options={countries.data.map((c) => ({ value: countrySlug(c), label: countryName(c) }))}
          />
        )}

        {categories.data && categories.data.length > 0 && (
          <FilterGroup
            legend={t('filters.category')}
            value={params.category}
            onChange={(value) => update({ category: value })}
            options={categories.data.map((c) => ({ value: c.slug, label: categoryName(c) }))}
          />
        )}

        <div className={styles.sidebarActions}>
          {chips.length > 0 && (
            <Button variant="link" className={styles.reset} onClick={reset}>
              {t('catalog.resetAll')}
            </Button>
          )}
          <Button className={styles.apply} onClick={() => setFiltersOpen(false)}>
            {data ? t('filters.applyCount', { count: data.totalItems }) : t('filters.apply')}
          </Button>
        </div>
      </aside>

      <div className={styles.results} ref={resultsRef}>
        <div className={styles.toolbar}>
          <p className={styles.count} aria-live="polite">
            {data && t('catalog.found', { count: data.totalItems })}
          </p>
          <div className={styles.controls}>
            <Button
              variant="secondary"
              size="sm"
              className={styles.filtersButton}
              icon={<Icon name="filter" size={18} />}
              aria-haspopup="dialog"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(true)}
            >
              {t('filters.show')}
              {chips.length > 0 && <span className={styles.badge}>{chips.length}</span>}
            </Button>
            <label className={styles.sort}>
              <span className="visually-hidden">{t('sort.label')}</span>
              <select
                value={params.sort}
                onChange={(event) => update({ sort: event.target.value as MaterialSort })}
              >
                {(params.q ? ['relevance' as const, ...SORTS] : SORTS).map((sort) => (
                  <option key={sort} value={sort}>
                    {t(`sort.${sort}`)}
                  </option>
                ))}
              </select>
              <Icon name="chevronDown" size={16} className={styles.sortIcon} />
            </label>
          </div>
        </div>

        {(chips.length > 0 || params.q) && (
          <ul className={styles.chips}>
            {params.q && (
              <li className={styles.query}>{t('catalog.searchFor', { query: params.q })}</li>
            )}
            {chips.map((chip) => (
              <li key={`${chip.key}-${chip.value}`}>
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => removeChip(chip.key, chip.value)}
                  aria-label={t('filters.remove', { label: chip.label })}
                >
                  {chip.label}
                  <Icon name="close" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : isPending ? (
          <MaterialGrid.Skeleton count={6} columns={3} />
        ) : data.items.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t('catalog.emptyTitle')}</h2>
            <p>{t('catalog.emptyText')}</p>
            {(chips.length > 0 || params.q) && (
              <Button variant="secondary" onClick={reset}>
                {t('catalog.resetAll')}
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.grid} data-stale={isPlaceholderData}>
            <MaterialGrid columns={3}>
              {data.items.map((material) => (
                <MaterialCard key={material.id} material={material} search={params.q} />
              ))}
            </MaterialGrid>
          </div>
        )}

        {data && (
          <div className={styles.pagination}>
            <Pagination page={params.page} totalPages={data.totalPages} onChange={goToPage} />
          </div>
        )}
      </div>
    </div>
  )
}

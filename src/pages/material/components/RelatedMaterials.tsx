import { useTranslation } from 'react-i18next'
import { MaterialCard } from '@/features/materials/components/MaterialCard/MaterialCard'
import { MaterialGrid } from '@/features/materials/components/MaterialGrid/MaterialGrid'
import { usePublicMaterials } from '@/features/materials/queries'
import type { PublicMaterial } from '@/features/materials/types'
import { SectionHeader } from '@/shared/ui'

export function RelatedMaterials({ material }: { material: PublicMaterial }) {
  const { t } = useTranslation()
  const categoryId = material.categoryIds[0]
  const { data } = usePublicMaterials({ categoryId: categoryId ? [categoryId] : undefined }, 0, 5, {
    enabled: Boolean(categoryId),
  })

  const related = data?.items.filter((item) => item.id !== material.id).slice(0, 4) ?? []
  if (related.length === 0) return null

  return (
    <section aria-labelledby="related-title">
      <SectionHeader id="related-title" title={t('material.related')} />
      <MaterialGrid>
        {related.map((item) => (
          <MaterialCard key={item.id} material={item} />
        ))}
      </MaterialGrid>
    </section>
  )
}

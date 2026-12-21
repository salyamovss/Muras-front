import type { SitePageContent } from '@/features/site-pages/types'
import type { UiLanguage } from '@/shared/i18n'
import {
  infoPages,
  supportPage,
  type InfoPageContent,
  type InfoPageKey,
  type SupportPageContent,
} from './content'

export const SUPPORT_BLOCKS = [
  'eyebrow',
  'digitizationTitle',
  'digitizationText',
  'qr',
  'partnerTitle',
  'partnerText',
  'partnerLink',
] as const

export type SupportBlock = (typeof SUPPORT_BLOCKS)[number]

export function paragraphsOf(text: string | null) {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

// Saved text wins; an empty title or lead falls back to the default one
export function resolveInfoPage(
  page: InfoPageKey,
  language: UiLanguage,
  stored: SitePageContent | null | undefined,
): InfoPageContent {
  const fallback = infoPages[page][language]
  if (!stored) return fallback
  return {
    title: stored.title || fallback.title,
    lead: stored.lead || fallback.lead,
    sections: stored.sections.map((section) => ({
      title: section.title ?? undefined,
      paragraphs: paragraphsOf(section.text),
    })),
  }
}

export function supportBlocksOf(content: SupportPageContent): Record<SupportBlock, string> {
  return {
    eyebrow: content.eyebrow,
    digitizationTitle: content.digitization.title,
    digitizationText: content.digitization.text,
    qr: content.qr,
    partnerTitle: content.partner.title,
    partnerText: content.partner.text,
    partnerLink: content.partner.link,
  }
}

export function resolveSupportPage(
  language: UiLanguage,
  stored: SitePageContent | null | undefined,
): SupportPageContent {
  const fallback = supportPage[language]
  if (!stored) return fallback
  const defaults = supportBlocksOf(fallback)
  const block = (name: SupportBlock) => stored.blocks[name] || defaults[name]
  return {
    eyebrow: block('eyebrow'),
    title: stored.title || fallback.title,
    lead: stored.lead || fallback.lead,
    digitization: { title: block('digitizationTitle'), text: block('digitizationText') },
    qr: block('qr'),
    partner: {
      title: block('partnerTitle'),
      text: block('partnerText'),
      link: block('partnerLink'),
    },
  }
}

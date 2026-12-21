import type { UiLanguage } from '@/shared/i18n'

export type SitePageKey = 'about' | 'terms' | 'contacts' | 'support'

export interface SitePageSection {
  title: string | null
  text: string | null
}

export interface SitePageContent {
  title: string | null
  lead: string | null
  sections: SitePageSection[]
  blocks: Record<string, string>
}

// null on a language means the default text from the code
export type SitePageTexts = Record<UiLanguage, SitePageContent | null>

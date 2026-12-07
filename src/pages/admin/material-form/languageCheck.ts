type Script = 'latin' | 'cyrillic' | 'arabic'

const SCRIPT_OF: Record<string, Script> = {
  ky: 'cyrillic',
  ru: 'cyrillic',
  kk: 'cyrillic',
  tg: 'cyrillic',
  mn: 'cyrillic',
  uk: 'cyrillic',
  be: 'cyrillic',
  en: 'latin',
  uz: 'latin',
  tk: 'latin',
  tr: 'latin',
  de: 'latin',
  fr: 'latin',
  ar: 'arabic',
  fa: 'arabic',
  ug: 'arabic',
  ur: 'arabic',
}

const LETTERS: Record<Script, RegExp> = {
  latin: /[a-zà-ž]/gi,
  cyrillic: /[Ѐ-ӿ]/g,
  arabic: /[؀-ۿ]/g,
}

const KAZAKH_ONLY = /[әғқұһі]/i
const TAJIK_ONLY = /[ӣӯҳҷ]/i
const KYRGYZ_OR_KAZAKH = /[өүң]/i

// Short titles say too little about the language
const MIN_LETTERS = 12

function guessCyrillic(text: string) {
  if (TAJIK_ONLY.test(text)) return 'tg'
  if (KAZAKH_ONLY.test(text)) return 'kk'
  if (KYRGYZ_OR_KAZAKH.test(text)) return 'ky'
  return 'ru'
}

export type LanguageCheck = { ok: true } | { ok: false; suggestion: string | null }

// A rough guess by alphabet and the letters that only some languages have. It only warns:
// names and terms in another language are normal inside a text.
export function checkLanguage(text: string, chosen: string): LanguageCheck {
  const expected = SCRIPT_OF[chosen]
  if (!expected) return { ok: true }

  const counts = (Object.keys(LETTERS) as Script[]).map(
    (script) => [script, text.match(LETTERS[script])?.length ?? 0] as const,
  )
  const total = counts.reduce((sum, [, count]) => sum + count, 0)
  if (total < MIN_LETTERS) return { ok: true }

  const [script, count] = counts.reduce((best, item) => (item[1] > best[1] ? item : best))
  if (count / total < 0.7) return { ok: true }

  if (script !== expected) {
    const suggestion =
      script === 'latin' ? 'en' : script === 'cyrillic' ? guessCyrillic(text) : null
    return { ok: false, suggestion }
  }
  if (script !== 'cyrillic') return { ok: true }

  const guess = guessCyrillic(text)
  if (guess === chosen) return { ok: true }
  // Russian text has none of the special letters, Kyrgyz and Kazakh text almost always has some
  if (chosen === 'ru' || guess === 'kk' || guess === 'tg') return { ok: false, suggestion: guess }
  if (guess === 'ru' && (chosen === 'ky' || chosen === 'kk') && total >= 40) {
    return { ok: false, suggestion: 'ru' }
  }
  return { ok: true }
}

// Languages a superadmin can add as an original language. Codes are ISO 639-1, the ones the
// translation service understands; ky, ru and en are the main languages and are not listed.
export interface KnownLanguage {
  code: string
  names: { ky: string; ru: string; en: string }
}

const language = (code: string, ky: string, ru: string, en: string): KnownLanguage => ({
  code,
  names: { ky, ru, en },
})

export const KNOWN_LANGUAGES: KnownLanguage[] = [
  language('kk', 'Казакча', 'Казахский', 'Kazakh'),
  language('uz', 'Өзбекче', 'Узбекский', 'Uzbek'),
  language('tg', 'Тажикче', 'Таджикский', 'Tajik'),
  language('tk', 'Түркмөнчө', 'Туркменский', 'Turkmen'),
  language('ug', 'Уйгурча', 'Уйгурский', 'Uyghur'),
  language('tt', 'Татарча', 'Татарский', 'Tatar'),
  language('ba', 'Башкырча', 'Башкирский', 'Bashkir'),
  language('az', 'Азербайжанча', 'Азербайджанский', 'Azerbaijani'),
  language('tr', 'Түркчө', 'Турецкий', 'Turkish'),
  language('mn', 'Моңголчо', 'Монгольский', 'Mongolian'),
  language('fa', 'Фарсча', 'Персидский', 'Persian'),
  language('ps', 'Пуштунча', 'Пушту', 'Pashto'),
  language('ar', 'Арабча', 'Арабский', 'Arabic'),
  language('zh', 'Кытайча', 'Китайский', 'Chinese'),
  language('ja', 'Жапончо', 'Японский', 'Japanese'),
  language('ko', 'Корейче', 'Корейский', 'Korean'),
  language('hi', 'Хиндиче', 'Хинди', 'Hindi'),
  language('uk', 'Украинче', 'Украинский', 'Ukrainian'),
  language('be', 'Беларусча', 'Белорусский', 'Belarusian'),
  language('de', 'Немисче', 'Немецкий', 'German'),
  language('fr', 'Французча', 'Французский', 'French'),
  language('es', 'Испанча', 'Испанский', 'Spanish'),
  language('it', 'Италиянча', 'Итальянский', 'Italian'),
  language('pl', 'Полякча', 'Польский', 'Polish'),
  language('la', 'Латынча', 'Латинский', 'Latin'),
]

import type { Category } from '@/features/categories/types'
import type { Country } from '@/features/countries/types'
import type {
  MaterialTranslation,
  MaterialTypeCode,
  PublicMaterial,
} from '@/features/materials/types'

const KGZ = '30000000-0000-4000-8000-000000000001'
const KAZ = '30000000-0000-4000-8000-000000000002'
const UZB = '30000000-0000-4000-8000-000000000003'
const TJK = '30000000-0000-4000-8000-000000000004'
const TKM = '30000000-0000-4000-8000-000000000005'

const category = (id: number, slug: string, ky: string, ru: string, en: string): Category => ({
  id: `40000000-0000-4000-8000-00000000000${id}`,
  slug,
  names: { ky, ru, en },
})

const country = (id: string, code: string, ky: string, ru: string, en: string): Country => ({
  id,
  code,
  names: { ky, ru, en },
  defaultCountry: code === 'KGZ',
})

export const countries: Country[] = [
  country(KGZ, 'KGZ', 'Кыргызстан', 'Кыргызстан', 'Kyrgyzstan'),
  country(KAZ, 'KAZ', 'Казакстан', 'Казахстан', 'Kazakhstan'),
  country(UZB, 'UZB', 'Өзбекстан', 'Узбекистан', 'Uzbekistan'),
  country(TJK, 'TJK', 'Тажикстан', 'Таджикистан', 'Tajikistan'),
  country(TKM, 'TKM', 'Түркмөнстан', 'Туркменистан', 'Turkmenistan'),
]

export const originalLanguages = [
  { code: 'ky', names: { ky: 'Кыргызча', ru: 'Кыргызский', en: 'Kyrgyz' } },
  { code: 'ru', names: { ky: 'Орусча', ru: 'Русский', en: 'Russian' } },
  { code: 'en', names: { ky: 'Англисче', ru: 'Английский', en: 'English' } },
  { code: 'kk', names: { ky: 'Казакча', ru: 'Казахский', en: 'Kazakh' } },
  { code: 'uz', names: { ky: 'Өзбекче', ru: 'Узбекский', en: 'Uzbek' } },
  { code: 'tg', names: { ky: 'Тажикче', ru: 'Таджикский', en: 'Tajik' } },
  { code: 'tk', names: { ky: 'Түркмөнчө', ru: 'Туркменский', en: 'Turkmen' } },
]

export const categories: Category[] = [
  category(
    1,
    'traditional-knowledge',
    'Салттуу билимдер',
    'Традиционные знания',
    'Traditional knowledge',
  ),
  category(2, 'crafts', 'Кол өнөрчүлүк', 'Ремёсла', 'Crafts'),
  category(3, 'oral-tradition', 'Оозеки чыгармачылык', 'Устное творчество', 'Oral tradition'),
  category(4, 'music', 'Музыка', 'Музыка', 'Music'),
  category(5, 'history', 'Тарых', 'История', 'History'),
  category(6, 'architecture', 'Архитектура', 'Архитектура', 'Architecture'),
]

const [knowledge, crafts, oral, music, history, architecture] = categories.map((c) => c.id)

type Texts = Record<
  'ky' | 'ru' | 'en',
  [title: string, description: string, author?: string, place?: string]
>

let counter = 0

function material(
  slug: string,
  type: MaterialTypeCode,
  countryId: string,
  year: string,
  categoryIds: string[],
  texts: Texts,
  publishedAt: string,
  {
    source = null,
    rightsHolder = null,
    ...extra
  }: Partial<PublicMaterial> & {
    source?: string | null
    rightsHolder?: string | null
  } = {},
): PublicMaterial {
  counter += 1
  const translations: MaterialTranslation[] = (['ky', 'ru', 'en'] as const).map((code) => {
    const [title, description, authorName, placeOfOrigin] = texts[code]
    return {
      languageCode: code,
      title,
      description,
      keywords: null,
      authorName: authorName ?? null,
      placeOfOrigin: placeOfOrigin ?? null,
      source,
      rightsHolder,
    }
  })
  return {
    id: `50000000-0000-4000-8000-${String(counter).padStart(12, '0')}`,
    slug,
    materialTypeCode: type,
    accessType: 'OPEN_ACCESS',
    countryId,
    yearOrPeriod: year,
    categoryIds,
    originalLanguageCode: 'ky',
    originalTitle: null,
    originalDescription: null,
    publishedAt,
    translations,
    ...extra,
  }
}

export const materials: PublicMaterial[] = [
  material(
    'boz-uy-kuruu-salttary',
    'PDF',
    KGZ,
    '2019',
    [knowledge, architecture],
    {
      ky: [
        'Боз үй куруу салттары',
        'Боз үйдүн түзүлүшү, бөлүктөрүнүн аталыштары жана аймактык айырмачылыктары тууралуу сүрөттүү изилдөө.',
        'Асан Жумабеков',
        'Нарын облусу',
      ],
      ru: [
        'Традиции строительства юрты',
        'Иллюстрированное исследование устройства юрты, названий её частей и региональных различий.',
        'Асан Жумабеков',
        'Нарынская область',
      ],
      en: [
        'Yurt building traditions',
        'An illustrated study of how the yurt is built, what its parts are called and how it differs from region to region.',
        'Asan Zhumabekov',
        'Naryn Region',
      ],
    },
    '2026-11-20T10:24:00Z',
    {
      source: 'Архив Нарынского краеведческого музея',
      rightsHolder: 'Нарынский краеведческий музей',
    },
  ),
  material(
    'jazgy-kochuu-yrlary',
    'AUDIO',
    KGZ,
    '1974',
    [music, oral],
    {
      ky: [
        'Жазгы көчүү ырлары',
        'Жайлоого көчүү учурунда аткарылган ырлардын талаа жазуулары.',
        'Сабыркан Байгазиева',
        'Талас өрөөнү',
      ],
      ru: [
        'Песни весеннего кочевья',
        'Полевые записи песен, которые пели при перекочёвке на летние пастбища.',
        'Сабыркан Байгазиева',
        'Таласская долина',
      ],
      en: [
        'Songs of the spring migration',
        'Field recordings of songs sung while moving herds to the summer pastures.',
        'Sabyrkan Baigazieva',
        'Talas Valley',
      ],
    },
    '2026-11-19T16:08:00Z',
  ),
  material(
    'chui-valley-ornaments',
    'IMAGE',
    KGZ,
    '1960–1980',
    [crafts],
    {
      ky: [
        'Чүй өрөөнүнүн оймолору',
        'Шырдак жана ала кийиздердеги оюмдардын 68 сүрөтү жана талаа жазмалары.',
        undefined,
        'Чүй облусу',
      ],
      ru: [
        'Орнаменты Чуйской долины',
        '68 фотографий орнаментов на шырдаках и ала-кийизах с полевыми заметками.',
        undefined,
        'Чуйская область',
      ],
      en: [
        'Ornaments of the Chüy Valley',
        '68 photographs of patterns on shyrdak and ala-kiyiz felt rugs, with field notes.',
        undefined,
        'Chüy Region',
      ],
    },
    '2026-11-17T12:40:00Z',
  ),
  material(
    'akylbek-ustanyn-mayegi',
    'VIDEO',
    KGZ,
    '2024',
    [crafts, knowledge],
    {
      ky: [
        'Акылбек уста менен маек',
        'Комуз жасоочу уста жыгач тандоо жана үн коюу жөнүндө айтып берет.',
        'Акылбек Сыдыков',
        'Кочкор',
      ],
      ru: [
        'Интервью с мастером Акылбеком',
        'Мастер по изготовлению комузов рассказывает, как выбирает дерево и настраивает звук.',
        'Акылбек Сыдыков',
        'Кочкор',
      ],
      en: [
        'A conversation with master Akylbek',
        'A komuz maker explains how he chooses the wood and sets the sound of an instrument.',
        'Akylbek Sydykov',
        'Kochkor',
      ],
    },
    '2026-11-15T09:15:00Z',
  ),
  material(
    'kazak-kiiz-ui-zhabdyktary',
    'PDF',
    KAZ,
    '1912',
    [history, crafts],
    {
      ky: [
        'Казак боз үйүнүн жасалгалары',
        '1912-жылы басылган этнографиялык очерк, түстүү таблицалары менен.',
        'Н. Пантусов',
        'Жети-Суу',
      ],
      ru: [
        'Убранство казахской юрты',
        'Этнографический очерк 1912 года с цветными таблицами.',
        'Н. Пантусов',
        'Семиречье',
      ],
      en: [
        'Furnishings of the Kazakh yurt',
        'An ethnographic essay from 1912 with colour plates.',
        'N. Pantusov',
        'Zhetysu',
      ],
    },
    '2026-11-12T14:00:00Z',
  ),
  material(
    'dombra-kuileri',
    'AUDIO',
    KAZ,
    '1958',
    [music],
    {
      ky: [
        'Домбра күүлөрү',
        'Курмангазы жана Даулеткерейдин күүлөрүнүн архивдик жазуулары.',
        'Казак радиосу',
      ],
      ru: ['Кюи для домбры', 'Архивные записи кюев Курмангазы и Даулеткерея.', 'Казахское радио'],
      en: [
        'Dombra küis',
        'Archive recordings of küis by Kurmangazy and Dauletkerei.',
        'Kazakh Radio',
      ],
    },
    '2026-11-10T11:30:00Z',
    {
      originalLanguageCode: 'kk',
      originalTitle: 'Домбыра күйлері',
      originalDescription: 'Құрманғазы мен Дәулеткерей күйлерінің мұрағаттық жазбалары.',
      source: 'Фонд Казахского радио',
    },
  ),
  material(
    'namangan-zardozligi',
    'IMAGE',
    UZB,
    'XIX век',
    [crafts],
    {
      ky: [
        'Наманган зардоздугу',
        'Алтын жип менен сайылган тюбетейлердин жана чапандардын сүрөттөрү.',
        undefined,
        'Наманган',
      ],
      ru: [
        'Наманганская золотошвейка',
        'Фотографии тюбетеек и халатов, расшитых золотой нитью.',
        undefined,
        'Наманган',
      ],
      en: [
        'Namangan gold embroidery',
        'Photographs of skullcaps and robes embroidered with gold thread.',
        undefined,
        'Namangan',
      ],
    },
    '2026-11-08T08:45:00Z',
  ),
  material(
    'bukhara-architecture',
    'PDF',
    UZB,
    '1936',
    [architecture, history],
    {
      ky: [
        'Бухаранын архитектурасы',
        'Медреселер жана мечиттер боюнча өлчөө чиймелери менен альбом.',
        'Б. Засыпкин',
        'Бухара',
      ],
      ru: [
        'Архитектура Бухары',
        'Альбом с обмерными чертежами медресе и мечетей.',
        'Б. Засыпкин',
        'Бухара',
      ],
      en: [
        'The architecture of Bukhara',
        'An album of measured drawings of madrasas and mosques.',
        'B. Zasypkin',
        'Bukhara',
      ],
    },
    '2026-11-05T13:20:00Z',
  ),
  material(
    'shashmaqom',
    'AUDIO',
    TJK,
    '1966',
    [music, oral],
    {
      ky: [
        'Шашмаком',
        'Шашмакомдун алты бөлүгүнөн үзүндүлөр, Душанбе филармониясынын жазуулары.',
        'Барно Исхакова',
        'Душанбе',
      ],
      ru: [
        'Шашмаком',
        'Фрагменты шести частей шашмакома в записях Душанбинской филармонии.',
        'Барно Исхакова',
        'Душанбе',
      ],
      en: [
        'Shashmaqom',
        'Excerpts from all six parts of the Shashmaqom recorded by the Dushanbe Philharmonic.',
        'Barno Iskhakova',
        'Dushanbe',
      ],
    },
    '2026-11-03T17:05:00Z',
  ),
  material(
    'pamir-uylory',
    'VIDEO',
    TJK,
    '2021',
    [architecture, knowledge],
    {
      ky: [
        'Памир үйлөрү',
        'Беш мамылуу памир үйүнүн курулушу жана анын символикасы тууралуу документалдык тасма.',
        'Фаррух Касымов',
        'Хорог',
      ],
      ru: [
        'Памирский дом',
        'Документальный фильм об устройстве памирского дома с пятью столбами и его символике.',
        'Фаррух Касымов',
        'Хорог',
      ],
      en: [
        'The Pamiri house',
        'A documentary about the five-pillar Pamiri house and the meaning behind its structure.',
        'Farrukh Kasymov',
        'Khorog',
      ],
    },
    '2026-10-29T10:00:00Z',
  ),
  material(
    'turkmen-halylary',
    'IMAGE',
    TKM,
    'XIX–XX века',
    [crafts],
    {
      ky: ['Түркмөн килемдери', 'Теке, йомут жана эрсары гүлдөрүнүн каталогу.', undefined, 'Ахал'],
      ru: [
        'Туркменские ковры',
        'Каталог гёлей текинских, йомудских и эрсаринских ковров.',
        undefined,
        'Ахал',
      ],
      en: [
        'Turkmen carpets',
        'A catalogue of Teke, Yomut and Ersari carpet güls.',
        undefined,
        'Ahal',
      ],
    },
    '2026-10-25T15:40:00Z',
  ),
  material(
    'gorogly-dessany',
    'PDF',
    TKM,
    '1941',
    [oral, history],
    {
      ky: [
        '«Гөроглы» дастаны',
        'Бакшылардан жазылып алынган дастандын толук тексти.',
        'Бакшы Пальван',
        'Ташауз',
      ],
      ru: [
        'Дастан «Гёроглы»',
        'Полный текст дастана, записанный со слов бахши.',
        'Бахши Палван',
        'Ташауз',
      ],
      en: [
        'The Görogly epic',
        'The full text of the epic as recorded from a bakhshi performer.',
        'Bakhshi Palvan',
        'Dashoguz',
      ],
    },
    '2026-10-20T12:00:00Z',
    { accessType: 'READ_ONLY' },
  ),
]

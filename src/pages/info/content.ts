import type { UiLanguage } from '@/shared/i18n'

// Draft texts. The project team replaces them with the final wording before launch.
// Values in square brackets are placeholders for real contacts.

export type InfoPageKey = 'about' | 'contacts' | 'terms'

export interface InfoSection {
  title?: string
  paragraphs: string[]
}

export interface InfoPageContent {
  title: string
  lead: string
  sections: InfoSection[]
}

export interface ContactItem {
  label: Record<UiLanguage, string>
  value: string
  href?: string
}

// Адрес проекта: показывается в контактах, в подвале и в карточке «Стать партнёром»
export const projectEmail = 'info@example.kg'

export const contacts: ContactItem[] = [
  {
    label: { ky: 'Электрондук почта', ru: 'Электронная почта', en: 'Email' },
    value: `[${projectEmail}]`,
    href: `mailto:${projectEmail}`,
  },
  {
    label: { ky: 'Телефон', ru: 'Телефон', en: 'Phone' },
    value: '[+996 000 000 000]',
  },
  {
    label: { ky: 'Дарек', ru: 'Адрес', en: 'Address' },
    value: '[Бишкек, ...]',
  },
]

export const isPlaceholder = (item: ContactItem) => item.value.startsWith('[')

export const infoPages: Record<InfoPageKey, Record<UiLanguage, InfoPageContent>> = {
  about: {
    ky: {
      title: 'Долбоор жөнүндө',
      lead: 'Мурас — Борбордук Азиянын маданий, тарыхый жана илимий мурасынын санариптик китепканасы.',
      sections: [
        {
          title: 'Максатыбыз',
          paragraphs: [
            'Кыргызстандын, Казакстандын, Өзбекстандын, Тажикстандын жана Түркмөнстандын китептерин, кол жазмаларын, сүрөттөрүн, аудио жана видео жазууларын бир жерге чогултуп, ар бир адамга жеткиликтүү кылуу.',
            'Бардык өлкөлөрдүн материалдары бирдей шартта жарыяланат.',
          ],
        },
        {
          title: 'Материалдар кантип кошулат',
          paragraphs: [
            'Материалдарды долбоордун администраторлору кошот. Ар бир материал кыргыз, орус жана англис тилдеринде сүрөттөлөт жана жарыяланганга чейин текшерүүдөн өтөт.',
          ],
        },
      ],
    },
    ru: {
      title: 'О проекте',
      lead: 'Мурас — цифровая библиотека культурного, исторического и научного наследия Центральной Азии.',
      sections: [
        {
          title: 'Наша цель',
          paragraphs: [
            'Собрать в одном месте книги, рукописи, фотографии, аудио- и видеозаписи Кыргызстана, Казахстана, Узбекистана, Таджикистана и Туркменистана и сделать их доступными каждому.',
            'Материалы всех стран публикуются на равных условиях.',
          ],
        },
        {
          title: 'Как пополняется архив',
          paragraphs: [
            'Материалы добавляют администраторы проекта. Каждый материал описывается на кыргызском, русском и английском языках и проходит проверку перед публикацией.',
          ],
        },
      ],
    },
    en: {
      title: 'About the project',
      lead: 'Muras is a digital library of the cultural, historical and scientific heritage of Central Asia.',
      sections: [
        {
          title: 'Our goal',
          paragraphs: [
            'To bring together books, manuscripts, photographs, audio and video recordings from Kyrgyzstan, Kazakhstan, Uzbekistan, Tajikistan and Turkmenistan, and make them available to everyone.',
            'Materials from every country are published on equal terms.',
          ],
        },
        {
          title: 'How the archive grows',
          paragraphs: [
            'Items are added by the project’s administrators. Each one is described in Kyrgyz, Russian and English and is reviewed before it is published.',
          ],
        },
      ],
    },
  },
  contacts: {
    ky: {
      title: 'Байланыш',
      lead: 'Суроолоруңуз, сунуштарыңыз же материал боюнча кабарыңыз болсо, бизге жазыңыз.',
      sections: [],
    },
    ru: {
      title: 'Контакты',
      lead: 'Если у вас есть вопрос, предложение или замечание по материалу, напишите нам.',
      sections: [],
    },
    en: {
      title: 'Contacts',
      lead: 'Write to us if you have a question, a suggestion or a note about an item.',
      sections: [],
    },
  },
  terms: {
    ky: {
      title: 'Колдонуу шарттары',
      lead: 'Сайтты колдонуп, сиз төмөнкү шарттарга макул болосуз.',
      sections: [
        {
          title: 'Материалдарга укук',
          paragraphs: [
            'Материалдар алардын укук ээлерине таандык. Укук ээси ар бир материалдын барагында көрсөтүлгөн.',
          ],
        },
        {
          title: 'Жүктөп алуу жана көрүү',
          paragraphs: [
            '«Ачык жеткиликтүү» деп белгиленген материалдарды жеке, билим берүү жана илимий максатта жүктөп алууга болот. «Окуу үчүн гана» деп белгиленгендерди сайтта гана көрүүгө болот.',
            'Материалды колдонгондо булагын жана укук ээсин көрсөтүңүз.',
          ],
        },
      ],
    },
    ru: {
      title: 'Условия использования',
      lead: 'Пользуясь сайтом, вы соглашаетесь с условиями ниже.',
      sections: [
        {
          title: 'Права на материалы',
          paragraphs: [
            'Материалы принадлежат их правообладателям. Правообладатель указан на странице каждого материала.',
          ],
        },
        {
          title: 'Скачивание и просмотр',
          paragraphs: [
            'Материалы с открытым доступом можно скачивать для личного, учебного и научного использования. Материалы с пометкой «только просмотр» доступны для просмотра только на сайте.',
            'При использовании материала указывайте источник и правообладателя.',
          ],
        },
      ],
    },
    en: {
      title: 'Terms of use',
      lead: 'By using the site you agree to the terms below.',
      sections: [
        {
          title: 'Rights to the materials',
          paragraphs: ['Items belong to their rights holders, who are named on each item’s page.'],
        },
        {
          title: 'Downloading and viewing',
          paragraphs: [
            'Open access items may be downloaded for personal, educational and research use. Items marked “view only” can be viewed on the site only.',
            'When you use an item, please credit the source and the rights holder.',
          ],
        },
      ],
    },
  },
}

export interface SupportPageContent {
  eyebrow: string
  title: string
  lead: string
  digitization: { title: string; text: string }
  qr: string
  partner: { title: string; text: string; link: string }
}

export const supportPage: Record<UiLanguage, SupportPageContent> = {
  ky: {
    eyebrow: 'Катышуу',
    title: 'Долбоорду колдоо',
    lead: 'Борбордук Азиянын маданий мурасын сактоого жана ачууга жардам бериңиз.',
    digitization: {
      title: 'Санариптештирүүнү колдоо',
      text: 'Колдоо сейрек басылмаларды сканерлөөгө, жазууларды сактоого жана архивдик материалдарды сүрөттөөгө жардам берет.',
    },
    qr: 'Долбоорду каржылоо үчүн QR-кодду сканерлеңиз.',
    partner: {
      title: 'Өнөктөш болуу',
      text: 'Аймактын документалдык жана оозеки мурасын сактоо үчүн биз менен кызматташыңыз. Сунуштарыңызды «Байланыш» барагы аркылуу жазыңыз.',
      link: 'Биз менен байланышуу',
    },
  },
  ru: {
    eyebrow: 'Участие',
    title: 'Поддержать проект',
    lead: 'Помогите сохранять и открывать культурное наследие Центральной Азии.',
    digitization: {
      title: 'Поддержать оцифровку',
      text: 'Поддержка помогает сканировать редкие издания, сохранять записи и описывать архивные материалы.',
    },
    qr: 'Для финансирования проекта отсканируйте QR-код.',
    partner: {
      title: 'Стать партнёром',
      text: 'Сотрудничайте с нами, чтобы сохранять документальное и устное наследие региона. Предложения присылайте через страницу «Контакты».',
      link: 'Связаться с нами',
    },
  },
  en: {
    eyebrow: 'Get involved',
    title: 'Support the project',
    lead: 'Help preserve and open up the cultural heritage of Central Asia.',
    digitization: {
      title: 'Support digitization',
      text: 'Your support helps scan rare editions, preserve recordings and describe archival materials.',
    },
    qr: 'Scan the QR code to fund the project.',
    partner: {
      title: 'Become a partner',
      text: 'Work with us to preserve the documentary and oral heritage of the region. Send your proposals through the Contacts page.',
      link: 'Contact us',
    },
  },
}

import type { SupportedLocale } from '@/src/types';

export interface Translations {
  nav: {
    home: string;
    services: string;
    team: string;
    gallery: string;
    about: string;
    contact: string;
    book: string;
    call: string;
    admin: string;
    menu: string;
    close: string;
  };
  common: {
    brandName: string;
    locationShort: string;
    all: string;
    searchPlaceholder: string;
    demoNote: string;
    demoBadge: string;
    loading: string;
    errorLoad: string;
    retry: string;
    empty: string;
    priceOnRequest: string;
    from: string;
    details: string;
    bookThis: string;
    bookWithMaster: string;
    anyMaster: string;
    callNow: string;
    openMap: string;
    openTelegram: string;
    openWhatsApp: string;
    openInstagram: string;
    copyText: string;
    copied: string;
    backToServices: string;
    backToTeam: string;
    yearsExp: string;
    workingHoursLabel: string;
    addressLabel: string;
    phoneLabel: string;
    telegramLabel: string;
    phoneNotSet: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    add: string;
    confirm: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    servicesKicker: string;
    servicesTitle: string;
    servicesLink: string;
    teamKicker: string;
    teamTitle: string;
    teamLink: string;
    interiorKicker: string;
    interiorTitle: string;
    interiorBody: string;
    interiorFact1Title: string;
    interiorFact1Text: string;
    interiorFact2Title: string;
    interiorFact2Text: string;
    interiorFact3Title: string;
    interiorFact3Text: string;
    galleryKicker: string;
    galleryTitle: string;
    galleryLink: string;
    stepsKicker: string;
    stepsTitle: string;
    step1Title: string;
    step1Text: string;
    step2Title: string;
    step2Text: string;
    step3Title: string;
    step3Text: string;
    reviewsKicker: string;
    reviewsTitle: string;
    ctaTitle: string;
    ctaText: string;
  };
  servicesPage: {
    kicker: string;
    title: string;
    subtitle: string;
    noResults: string;
    resetFilter: string;
    availableMasters: string;
    relatedServices: string;
    durationLabel: string;
    priceLabel: string;
  };
  teamPage: {
    kicker: string;
    title: string;
    subtitle: string;
    specializations: string;
    servicesOffered: string;
    portfolio: string;
    scheduleSummary: string;
    dayOffLabel: string;
    noResults: string;
  };
  galleryPage: {
    kicker: string;
    title: string;
    subtitle: string;
    closeLightbox: string;
    prevImage: string;
    nextImage: string;
  };
  aboutPage: {
    kicker: string;
    title: string;
    subtitle: string;
    philosophyTitle: string;
    philosophyText: string;
    spaceTitle: string;
    spaceText: string;
    principlesTitle: string;
    principle1Title: string;
    principle1Text: string;
    principle2Title: string;
    principle2Text: string;
    principle3Title: string;
    principle3Text: string;
  };
  contactPage: {
    kicker: string;
    title: string;
    subtitle: string;
    mapCardTitle: string;
    mapCardText: string;
    quickActionsTitle: string;
  };
  bookingPage: {
    kicker: string;
    title: string;
    subtitle: string;
    stepService: string;
    stepMaster: string;
    stepDateTime: string;
    stepDetails: string;
    stepReview: string;
    selectServiceLabel: string;
    selectMasterLabel: string;
    dateLabel: string;
    timeLabel: string;
    customTimeHint: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneHint: string;
    commentLabel: string;
    commentPlaceholder: string;
    nextStep: string;
    prevStep: string;
    summaryTitle: string;
    telegramExplain: string;
    sendViaTelegram: string;
    preparedTitle: string;
    preparedNotice: string;
    cooldownNotice: string;
    cooldownActive: string;
    rateLimitError: string;
    invalidName: string;
    invalidPhone: string;
    invalidService: string;
    invalidDateTime: string;
    dayOffWarning: string;
    availabilityNote: string;
    callInstead: string;
    newRequest: string;
    messagePreview: string;
    pendingBadge: string;
  };
  footer: {
    description: string;
    navigationTitle: string;
    contactsTitle: string;
    hoursTitle: string;
    rights: string;
    adminLink: string;
  };
  statusLabels: Record<'new' | 'contacted' | 'waiting' | 'confirmed' | 'completed' | 'cancelled' | 'no_show', string>;
}

const ru: Translations = {
  nav: {
    home: 'Главная',
    services: 'Услуги',
    team: 'Мастера',
    gallery: 'Галерея',
    about: 'О студии',
    contact: 'Контакты',
    book: 'Записаться',
    call: 'Позвонить',
    admin: 'Админ',
    menu: 'Меню',
    close: 'Закрыть',
  },
  common: {
    brandName: 'MijMary Rose Beauty Studio',
    locationShort: 'Худжанд · Rudaki Plaza',
    all: 'Все',
    searchPlaceholder: 'Поиск по названию…',
    demoNote: 'Демо-каталог: позиции и цены отмечены как образцы до заполнения владельцем в админ-панели.',
    demoBadge: 'Образец',
    loading: 'Загрузка…',
    errorLoad: 'Не удалось загрузить данные.',
    retry: 'Повторить',
    empty: 'Пока нет записей.',
    priceOnRequest: 'По запросу',
    from: 'от',
    details: 'Подробнее',
    bookThis: 'Записаться на услугу',
    bookWithMaster: 'Записаться к мастеру',
    anyMaster: 'Любой свободный мастер',
    callNow: 'Позвонить',
    openMap: 'Открыть на карте',
    openTelegram: 'Написать в Telegram',
    openWhatsApp: 'WhatsApp',
    openInstagram: 'Instagram',
    copyText: 'Скопировать текст',
    copied: 'Скопировано',
    backToServices: 'Все услуги',
    backToTeam: 'Все мастера',
    yearsExp: 'лет опыта',
    workingHoursLabel: 'График работы',
    addressLabel: 'Адрес',
    phoneLabel: 'Телефон',
    telegramLabel: 'Telegram',
    phoneNotSet: 'Номер уточняется в настройках студии',
    save: 'Сохранить',
    cancel: 'Отмена',
    delete: 'Удалить',
    edit: 'Изменить',
    add: 'Добавить',
    confirm: 'Подтвердить',
  },
  home: {
    eyebrow: 'г. Худжанд · здание Rudaki Plaza',
    heroTitle: 'Красота в архитектурной тишине',
    heroSubtitle: 'Двухуровневая студия MijMary Rose в Худжанде: волосы, ногтевой сервис, макияж и уход за кожей. Запись в Telegram за 1 минуту.',
    heroPrimaryCta: 'Записаться в Telegram',
    heroSecondaryCta: 'Смотреть услуги',
    servicesKicker: 'Услуги и цены',
    servicesTitle: 'Каталог процедур в TJS',
    servicesLink: 'Все услуги',
    teamKicker: 'Команда',
    teamTitle: 'Мастера студии',
    teamLink: 'Все мастера',
    interiorKicker: 'Пространство Rudaki Plaza',
    interiorTitle: 'Интерьер, созданный для спокойного визита',
    interiorBody: 'Арочные зеркала с мягкой подсветкой, светлый мрамор, пудровые кресла и отдельные зоны для волос, маникюра и ухода за кожей.',
    interiorFact1Title: '2 уровня',
    interiorFact1Text: 'Отдельные зоны приёма, укладок, маникюра и процедурный кабинет.',
    interiorFact2Title: 'Ежедневно 09:00–20:00',
    interiorFact2Text: 'Удобные окна утром, днём и после работы.',
    interiorFact3Title: 'Запись без ожидания',
    interiorFact3Text: 'Заявка уходит администратору @LordFrontend в Telegram в один клик.',
    galleryKicker: 'Интерьер и работы',
    galleryTitle: 'Кадры студии',
    galleryLink: 'Открыть галерею',
    stepsKicker: 'Как записаться',
    stepsTitle: 'Три шага до подтверждённого визита',
    step1Title: '1. Выберите услугу и время',
    step1Text: 'Укажите процедуру, мастера и удобную дату в каталоге с ценами в TJS.',
    step2Title: '2. Отправьте готовое сообщение',
    step2Text: 'Сайт сам соберёт текст заявки. В Telegram нажмите «Отправить» для @LordFrontend.',
    step3Title: '3. Получите подтверждение',
    step3Text: 'Администратор проверит расписание и подтвердит точное время ответа.',
    reviewsKicker: 'Отзывы',
    reviewsTitle: 'Впечатления гостей',
    ctaTitle: 'Готовы выбрать удобное время?',
    ctaText: 'Подготовьте заявку в Telegram или позвоните в студию в Худжанде (Rudaki Plaza).',
  },
  servicesPage: {
    kicker: 'Каталог',
    title: 'Услуги и стоимость',
    subtitle: 'Актуальные категории, длительность процедур и цены в таджикских сомони (TJS).',
    noResults: 'По вашему запросу услуги не найдены.',
    resetFilter: 'Сбросить фильтры',
    availableMasters: 'Мастера услуги',
    relatedServices: 'Похожие процедуры',
    durationLabel: 'Длительность',
    priceLabel: 'Стоимость',
  },
  teamPage: {
    kicker: 'Специалисты',
    title: 'Мастера MijMary Rose',
    subtitle: 'Выберите специалиста по направлению, изучите профиль и отправьте заявку на запись.',
    specializations: 'Специализации',
    servicesOffered: 'Услуги мастера',
    portfolio: 'Примеры работ',
    scheduleSummary: 'Рабочий график',
    dayOffLabel: 'Выходной',
    noResults: 'Активные мастера пока не добавлены.',
  },
  galleryPage: {
    kicker: 'Портфолио',
    title: 'Галерея студии',
    subtitle: 'Реальное пространство в Rudaki Plaza, детали интерьера и примеры направлений.',
    closeLightbox: 'Закрыть просмотр',
    prevImage: 'Назад',
    nextImage: 'Вперёд',
  },
  aboutPage: {
    kicker: 'О студии',
    title: 'MijMary Rose Beauty Studio в Худжанде',
    subtitle: 'Светлое двухуровневое пространство в здании Rudaki Plaza, где каждая зона продумана для комфортной работы мастеров и спокойного отдыха гостей.',
    philosophyTitle: 'Подход к работе',
    philosophyText: 'Мы отказались от перегруженного сервиса и длинных анкет. На сайте указаны понятные цены в TJS, длительность процедур и прямая связь с администратором без посредников.',
    spaceTitle: 'Архитектура зала',
    spaceText: 'В основе оформления — пудровый бархат, белый мрамор, тёплые рейки и арочные зеркала с рассеянным светом, не искажающим оттенки волос и макияжа.',
    principlesTitle: 'Как мы работаем',
    principle1Title: 'Понятные условия',
    principle1Text: 'Длительность и стоимость согласуются до начала процедуры.',
    principle2Title: 'Прямая связь',
    principle2Text: 'Все вопросы и переносы решаются в одном чате Telegram или по звонку.',
    principle3Title: 'Уважение к времени',
    principle3Text: 'Мы подтверждаем запись вручную после проверки реального графика мастера.',
  },
  contactPage: {
    kicker: 'Контакты',
    title: 'Приходите в Rudaki Plaza',
    subtitle: 'г. Худжанд, здание Rudaki Plaza. Позвоните одним нажатием или напишите администратору в Telegram.',
    mapCardTitle: 'Точка на Google Картах',
    mapCardText: 'Откройте маршрут до входа в здание Rudaki Plaza, г. Худжанд.',
    quickActionsTitle: 'Связь в один клик',
  },
  bookingPage: {
    kicker: 'Онлайн-заявка',
    title: 'Запись через Telegram',
    subtitle: 'Выберите услугу, время и оставьте номер +992. Готовое сообщение откроется в Telegram @LordFrontend.',
    stepService: 'Услуга',
    stepMaster: 'Мастер',
    stepDateTime: 'Дата и время',
    stepDetails: 'Контакты',
    stepReview: 'Отправка',
    selectServiceLabel: 'Выберите процедуру',
    selectMasterLabel: 'Выберите специалиста',
    dateLabel: 'Желаемая дата',
    timeLabel: 'Желаемое время',
    customTimeHint: 'Доступность подтверждает администратор вручную в Telegram.',
    fullNameLabel: 'Ваше имя',
    fullNamePlaceholder: 'Например, Мадина',
    phoneLabel: 'Номер телефона (+992)',
    phonePlaceholder: '+992 92 123 45 67',
    phoneHint: 'Формат Таджикистана: +992 и 9 цифр.',
    commentLabel: 'Пожелания (необязательно)',
    commentPlaceholder: 'Например, нужен вечерний макияж к 18:00',
    nextStep: 'Далее',
    prevStep: 'Назад',
    summaryTitle: 'Ваша заявка',
    telegramExplain: 'Нажмите «Отправить в Telegram» — откроется чат @LordFrontend с готовым текстом. Заявка считается переданной только после нажатия «Отправить» внутри Telegram.',
    sendViaTelegram: 'Отправить в Telegram',
    preparedTitle: 'Заявка подготовлена',
    preparedNotice: 'Это запрос на запись, а не автоматическая бронь. Пожалуйста, нажмите «Отправить» в Telegram и дождитесь подтверждения времени от администратора.',
    cooldownNotice: 'Защита от спама: не чаще 1 заявки в минуту.',
    cooldownActive: 'Повторная отправка будет доступна через',
    rateLimitError: 'Подождите минуту перед повторной отправкой заявки.',
    invalidName: 'Укажите имя (минимум 2 символа).',
    invalidPhone: 'Введите номер в формате +992 XX XXX XX XX.',
    invalidService: 'Сначала выберите услугу.',
    invalidDateTime: 'Укажите дату и время визита.',
    dayOffWarning: 'У выбранного мастера этот день отмечен как выходной.',
    availabilityNote: 'График обновляется администратором. Итоговое время закрепляется после ответа в Telegram.',
    callInstead: 'Позвонить в студию',
    newRequest: 'Создать новую заявку',
    messagePreview: 'Текст сообщения',
    pendingBadge: 'Ожидает отправки в Telegram',
  },
  footer: {
    description: 'Студия красоты в г. Худжанд, здание Rudaki Plaza. Услуги волос, ногтей, макияжа и ухода.',
    navigationTitle: 'Разделы',
    contactsTitle: 'Контакты',
    hoursTitle: 'Режим работы',
    rights: 'Все права защищены.',
    adminLink: 'Вход для владельца',
  },
  statusLabels: {
    new: 'Новая',
    contacted: 'Связались',
    waiting: 'Ожидает',
    confirmed: 'Подтверждена',
    completed: 'Завершена',
    cancelled: 'Отменена',
    no_show: 'Неявка',
  },
};

const tj: Translations = {
  nav: {
    home: 'Асосӣ',
    services: 'Хизматрасониҳо',
    team: 'Устоҳо',
    gallery: 'Галерея',
    about: 'Дар бораи мо',
    contact: 'Тамос',
    book: 'Номнавис шудан',
    call: 'Занг задан',
    admin: 'Админ',
    menu: 'Меню',
    close: 'Пӯшидан',
  },
  common: {
    brandName: 'MijMary Rose Beauty Studio',
    locationShort: 'Хуҷанд · Rudaki Plaza',
    all: 'Ҳама',
    searchPlaceholder: 'Ҷустуҷӯ аз рӯи ном…',
    demoNote: 'Каталоги намунавӣ: нархҳо ва мавқеъҳо то пур кардани соҳибмулк ҳамчун намуна нишон дода шудаанд.',
    demoBadge: 'Намуна',
    loading: 'Боргирӣ…',
    errorLoad: 'Бор кардани маълумот имконпазир нашуд.',
    retry: 'Аз нав кӯшиш кунед',
    empty: 'Ҳоло маълумот нест.',
    priceOnRequest: 'Бо дархост',
    from: 'аз',
    details: 'Муфассал',
    bookThis: 'Ба ин хизмат номнавис шавед',
    bookWithMaster: 'Ба ин усто номнавис шавед',
    anyMaster: 'Ҳар устои озод',
    callNow: 'Занг задан',
    openMap: 'Дар харита кушодан',
    openTelegram: 'Ба Telegram навиштан',
    openWhatsApp: 'WhatsApp',
    openInstagram: 'Instagram',
    copyText: 'Нусха гирифтани матн',
    copied: 'Нусха гирифта шуд',
    backToServices: 'Ҳамаи хизматрасониҳо',
    backToTeam: 'Ҳамаи устоҳо',
    yearsExp: 'сол таҷриба',
    workingHoursLabel: 'Реҷаи кор',
    addressLabel: 'Суроға',
    phoneLabel: 'Телефон',
    telegramLabel: 'Telegram',
    phoneNotSet: 'Рақам дар танзимоти студия муайян карда мешавад',
    save: 'Захира кардан',
    cancel: 'Бекор кардан',
    delete: 'Нест кардан',
    edit: 'Тағйир додан',
    add: 'Илова кардан',
    confirm: 'Тасдиқ кардан',
  },
  home: {
    eyebrow: 'ш. Хуҷанд · бинои Rudaki Plaza',
    heroTitle: 'Зебоӣ дар фазои орому муосир',
    heroSubtitle: 'Студияи дуошёнаи MijMary Rose дар Хуҷанд: мӯй, маникюр, ороиш ва нигоҳубини пӯст. Дархости зуд тавассути Telegram дар 1 дақиқа.',
    heroPrimaryCta: 'Номнависӣ тавассути Telegram',
    heroSecondaryCta: 'Дидани хизматрасониҳо',
    servicesKicker: 'Хизматрасониҳо ва нархҳо',
    servicesTitle: 'Каталог бо TJS',
    servicesLink: 'Ҳамаи хизматрасониҳо',
    teamKicker: 'Даста',
    teamTitle: 'Устоҳои студия',
    teamLink: 'Ҳамаи устоҳо',
    interiorKicker: 'Фазои Rudaki Plaza',
    interiorTitle: 'Интерьер барои истироҳати ором',
    interiorBody: 'Оинаҳои аркавии рӯшноӣ, мармари сафед, курсиҳои пудрагӣ ва минтақаҳои алоҳида барои мӯй, маникюр ва косметология.',
    interiorFact1Title: '2 ошёна',
    interiorFact1Text: 'Қисмҳои алоҳидаи қабул, ороиши мӯй, маникюр ва утоқи косметологӣ.',
    interiorFact2Title: 'Ҳар рӯз 09:00–20:00',
    interiorFact2Text: 'Вақтҳои қулай субҳ, рӯз ва баъд аз кор.',
    interiorFact3Title: 'Сабт бидуни интизорӣ',
    interiorFact3Text: 'Дархост бо як пахш ба маъмур @LordFrontend дар Telegram меравад.',
    galleryKicker: 'Интерьер ва корҳо',
    galleryTitle: 'Аксҳои студия',
    galleryLink: 'Кушодани галерея',
    stepsKicker: 'Тартиби сабт',
    stepsTitle: 'Се қадами оддӣ то қабули тасдиқшуда',
    step1Title: '1. Хизмат ва вақтро интихоб кунед',
    step1Text: 'Аз рӯйхати хизматрасониҳо бо нархи TJS санаи муносибро интихоб намоед.',
    step2Title: '2. Паёми тайёрро фиристед',
    step2Text: 'Сомона матнро худаш тайёр мекунад. Дар Telegram ба @LordFrontend «Фиристодан»-ро пахш кунед.',
    step3Title: '3. Тасдиқро гиред',
    step3Text: 'Маъмур ҷадвалро месанҷад ва вақти дақиқро ба шумо тасдиқ мекунад.',
    reviewsKicker: 'Фикру мулоҳизаҳо',
    reviewsTitle: 'Таассуроти меҳмонон',
    ctaTitle: 'Мехоҳед вақти муносиб интихоб кунед?',
    ctaText: 'Дархостро дар Telegram омода кунед ё ба студия дар Хуҷанд (Rudaki Plaza) занг занед.',
  },
  servicesPage: {
    kicker: 'Каталог',
    title: 'Хизматрасониҳо ва нархҳо',
    subtitle: 'Бахшҳо, давомнокии раванд ва нархҳо бо сомонии Тоҷикистон (TJS).',
    noResults: 'Аз рӯи ҷустуҷӯи шумо хизматрасонӣ ёфт нашуд.',
    resetFilter: 'Тоза кардани филтр',
    availableMasters: 'Устоҳои ин хизмат',
    relatedServices: 'Хизматрасониҳои монанд',
    durationLabel: 'Давомнокӣ',
    priceLabel: 'Нарх',
  },
  teamPage: {
    kicker: 'Мутахассисон',
    title: 'Устоҳои MijMary Rose',
    subtitle: 'Усторо аз рӯи самт интихоб намоед, профилро бинед ва дархост фиристед.',
    specializations: 'Ихтисосҳо',
    servicesOffered: 'Хизматрасониҳои усто',
    portfolio: 'Намунаи корҳо',
    scheduleSummary: 'Ҷадвали кор',
    dayOffLabel: 'Рӯзи истироҳат',
    noResults: 'Устоҳои фаъол ҳоло илова нашудаанд.',
  },
  galleryPage: {
    kicker: 'Портфолио',
    title: 'Галереяи студия',
    subtitle: 'Фазои воқеӣ дар Rudaki Plaza, ҷузъиёти интерьер ва самтҳои корӣ.',
    closeLightbox: 'Пӯшидани акс',
    prevImage: 'Қаблӣ',
    nextImage: 'Оянда',
  },
  aboutPage: {
    kicker: 'Дар бораи студия',
    title: 'MijMary Rose Beauty Studio дар Хуҷанд',
    subtitle: 'Фазои равшани дуошёна дар бинои Rudaki Plaza, ки ҳар як гӯшаи он барои роҳати меҳмонон ва кори дақиқи устоҳо офарида шудааст.',
    philosophyTitle: 'Муносибати мо ба кор',
    philosophyText: 'Мо аз анкетаҳои дароз даст кашидем. Дар сомона нархҳои равшан бо TJS, давомнокӣ ва робитаи мустақим бо маъмур мавҷуданд.',
    spaceTitle: 'Меъмории толор',
    spaceText: 'Ороиш бо махмали пудрагӣ, мармари сафед, чӯбҳои гарм ва оинаҳои аркавӣ бо равшании табиӣ сохта шудааст.',
    principlesTitle: 'Принсипҳои кор',
    principle1Title: 'Нархи равшан',
    principle1Text: 'Арзиш ва вақти хизмат пеш аз оғоз мувофиқа карда мешавад.',
    principle2Title: 'Робитаи мустақим',
    principle2Text: 'Ҳама саволҳо дар як чати Telegram ё бо занги телефон ҳал мешаванд.',
    principle3Title: 'Эҳтиром ба вақт',
    principle3Text: 'Маъмур пас аз санҷидани ҷадвали воқеии усто вақтро тасдиқ мекунад.',
  },
  contactPage: {
    kicker: 'Тамос',
    title: 'Ба Rudaki Plaza биёед',
    subtitle: 'ш. Хуҷанд, бинои Rudaki Plaza. Бо як пахш занг занед ё дар Telegram ба маъмур нависед.',
    mapCardTitle: 'Нуқта дар Google Харитаҳо',
    mapCardText: 'Роҳро то бинои Rudaki Plaza дар Хуҷанд кушоед.',
    quickActionsTitle: 'Тамос бо як пахш',
  },
  bookingPage: {
    kicker: 'Дархости онлайн',
    title: 'Номнависӣ тавассути Telegram',
    subtitle: 'Хизмат, вақт ва рақами +992-ро ворид кунед. Паёми тайёр дар Telegram @LordFrontend кушода мешавад.',
    stepService: 'Хизмат',
    stepMaster: 'Усто',
    stepDateTime: 'Сана ва вақт',
    stepDetails: 'Тамос',
    stepReview: 'Фиристодан',
    selectServiceLabel: 'Хизматро интихоб кунед',
    selectMasterLabel: 'Усторо интихоб кунед',
    dateLabel: 'Санаи дилхоҳ',
    timeLabel: 'Вақти дилхоҳ',
    customTimeHint: 'Вақти озодро маъмур дастӣ дар Telegram тасдиқ мекунад.',
    fullNameLabel: 'Номи шумо',
    fullNamePlaceholder: 'Масалан, Мадина',
    phoneLabel: 'Рақами телефон (+992)',
    phonePlaceholder: '+992 92 123 45 67',
    phoneHint: 'Формати Тоҷикистон: +992 ва 9 рақам.',
    commentLabel: 'Эзоҳ (ихтиёрӣ)',
    commentPlaceholder: 'Масалан, ороиши шомгоҳӣ соати 18:00',
    nextStep: 'Оянда',
    prevStep: 'Қафо',
    summaryTitle: 'Дархости шумо',
    telegramExplain: '«Фиристодан ба Telegram»-ро пахш кунед — чати @LordFrontend бо матни тайёр кушода мешавад. Дархост танҳо баъд аз пахш кардани «Фиристодан» дар дохили Telegram ирсол мешавад.',
    sendViaTelegram: 'Фиристодан ба Telegram',
    preparedTitle: 'Дархост омода шуд',
    preparedNotice: 'Ин дархост аст, на бронкунии худкор. Лутфан дар Telegram тугмаи «Фиристодан»-ро пахш кунед ва тасдиқи маъмурро интизор шавед.',
    cooldownNotice: 'Ҳимоя аз спам: на бештар аз 1 дархост дар 1 дақиқа.',
    cooldownActive: 'Дархости нав пас аз',
    rateLimitError: 'Лутфан пеш аз фиристодани дархости нав 1 дақиқа интизор шавед.',
    invalidName: 'Номи худро ворид кунед (на камтар аз 2 ҳарф).',
    invalidPhone: 'Рақамро дар формати +992 XX XXX XX XX ворид кунед.',
    invalidService: 'Аввал хизматро интихоб кунед.',
    invalidDateTime: 'Сана ва вақтро интихоб намоед.',
    dayOffWarning: 'Ин рӯз барои устои интихобшуда рӯзи истироҳат аст.',
    availabilityNote: 'Ҷадвал аз ҷониби маъмур нав карда мешавад. Вақти ниҳоӣ пас аз ҷавоб дар Telegram тасдиқ мешавад.',
    callInstead: 'Ба студия занг занед',
    newRequest: 'Дархости нав сохтан',
    messagePreview: 'Матни паём',
    pendingBadge: 'Интизори фиристодан дар Telegram',
  },
  footer: {
    description: 'Студияи зебоӣ дар ш. Хуҷанд, бинои Rudaki Plaza. Хизматрасониҳои мӯй, маникюр, ороиш ва нигоҳубин.',
    navigationTitle: 'Бахшҳо',
    contactsTitle: 'Тамос',
    hoursTitle: 'Реҷаи кор',
    rights: 'Ҳамаи ҳуқуқҳо ҳифз шудаанд.',
    adminLink: 'Вуруд барои соҳибмулк',
  },
  statusLabels: {
    new: 'Нав',
    contacted: 'Тамос гирифта шуд',
    waiting: 'Интизорӣ',
    confirmed: 'Тасдиқшуда',
    completed: 'Анҷомёфта',
    cancelled: 'Бекоршуда',
    no_show: 'Наомад',
  },
};

const en: Translations = {
  nav: {
    home: 'Home',
    services: 'Services',
    team: 'Specialists',
    gallery: 'Gallery',
    about: 'About',
    contact: 'Contact',
    book: 'Book now',
    call: 'Call',
    admin: 'Admin',
    menu: 'Menu',
    close: 'Close',
  },
  common: {
    brandName: 'MijMary Rose Beauty Studio',
    locationShort: 'Khujand · Rudaki Plaza',
    all: 'All',
    searchPlaceholder: 'Search by name…',
    demoNote: 'Sample catalog: services and prices are marked as demo until updated by the owner in the admin panel.',
    demoBadge: 'Sample',
    loading: 'Loading…',
    errorLoad: 'Unable to load studio data.',
    retry: 'Retry',
    empty: 'No entries yet.',
    priceOnRequest: 'On request',
    from: 'from',
    details: 'Details',
    bookThis: 'Book this service',
    bookWithMaster: 'Book this specialist',
    anyMaster: 'Any available specialist',
    callNow: 'Call studio',
    openMap: 'Open on map',
    openTelegram: 'Message on Telegram',
    openWhatsApp: 'WhatsApp',
    openInstagram: 'Instagram',
    copyText: 'Copy message',
    copied: 'Copied',
    backToServices: 'All services',
    backToTeam: 'All specialists',
    yearsExp: 'years experience',
    workingHoursLabel: 'Opening hours',
    addressLabel: 'Address',
    phoneLabel: 'Phone',
    telegramLabel: 'Telegram',
    phoneNotSet: 'Phone number pending in studio settings',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    confirm: 'Confirm',
  },
  home: {
    eyebrow: 'Khujand · Rudaki Plaza',
    heroTitle: 'Beauty shaped in calm architecture',
    heroSubtitle: 'Two-level MijMary Rose studio in Khujand: hair, nails, makeup, and skincare. Prepare your booking request in one minute via Telegram.',
    heroPrimaryCta: 'Book via Telegram',
    heroSecondaryCta: 'View services',
    servicesKicker: 'Services & prices',
    servicesTitle: 'Service menu in TJS',
    servicesLink: 'All services',
    teamKicker: 'Team',
    teamTitle: 'Studio specialists',
    teamLink: 'All specialists',
    interiorKicker: 'Rudaki Plaza space',
    interiorTitle: 'An interior built for an unhurried visit',
    interiorBody: 'Illuminated arched mirrors, white marble surfaces, powder-rose seating, and dedicated zones for hair, manicure, and facial care.',
    interiorFact1Title: '2 levels',
    interiorFact1Text: 'Separate reception, hair stations, manicure bar, and private skincare suite.',
    interiorFact2Title: 'Daily 09:00–20:00',
    interiorFact2Text: 'Morning, daytime, and evening appointment windows.',
    interiorFact3Title: 'Direct Telegram booking',
    interiorFact3Text: 'Requests go straight to @LordFrontend in one tap.',
    galleryKicker: 'Space & portfolio',
    galleryTitle: 'Inside the studio',
    galleryLink: 'Open gallery',
    stepsKicker: 'How booking works',
    stepsTitle: 'Three steps to a confirmed visit',
    step1Title: '1. Pick a service & time',
    step1Text: 'Browse TJS prices, duration, and choose your preferred date.',
    step2Title: '2. Send the prepared message',
    step2Text: 'Your request is formatted automatically. Press Send inside Telegram to @LordFrontend.',
    step3Title: '3. Receive manual confirmation',
    step3Text: 'The administrator checks the schedule and confirms your exact slot.',
    reviewsKicker: 'Guest notes',
    reviewsTitle: 'Feedback from visitors',
    ctaTitle: 'Ready to choose a time?',
    ctaText: 'Prepare a request for Telegram or call our studio in Khujand (Rudaki Plaza).',
  },
  servicesPage: {
    kicker: 'Catalog',
    title: 'Services & pricing',
    subtitle: 'Categories, procedure duration, and transparent rates in Tajik somoni (TJS).',
    noResults: 'No services match your filter.',
    resetFilter: 'Reset filters',
    availableMasters: 'Available specialists',
    relatedServices: 'Related services',
    durationLabel: 'Duration',
    priceLabel: 'Price',
  },
  teamPage: {
    kicker: 'Specialists',
    title: 'MijMary Rose team',
    subtitle: 'Choose a specialist by discipline, inspect their profile, and prepare a booking request.',
    specializations: 'Specializations',
    servicesOffered: 'Services offered',
    portfolio: 'Selected works',
    scheduleSummary: 'Working schedule',
    dayOffLabel: 'Day off',
    noResults: 'No active specialists have been added yet.',
  },
  galleryPage: {
    kicker: 'Portfolio',
    title: 'Studio gallery',
    subtitle: 'The physical studio in Rudaki Plaza, architectural details, and featured work.',
    closeLightbox: 'Close viewer',
    prevImage: 'Previous',
    nextImage: 'Next',
  },
  aboutPage: {
    kicker: 'About',
    title: 'MijMary Rose Beauty Studio in Khujand',
    subtitle: 'A sunlit two-story space inside Rudaki Plaza designed for calm visits and accurate color work.',
    philosophyTitle: 'How we work',
    philosophyText: 'Clear TJS pricing, stated procedure times, and direct contact with the studio administrator without complicated portals.',
    spaceTitle: 'Interior architecture',
    spaceText: 'Powder-rose velvet, white marble, warm oak slats, and diffused arched mirrors keep light natural and comfortable.',
    principlesTitle: 'Studio standards',
    principle1Title: 'Clear terms',
    principle1Text: 'Duration and TJS pricing are agreed before your procedure starts.',
    principle2Title: 'Direct communication',
    principle2Text: 'Bookings and reschedules happen in one Telegram chat or phone call.',
    principle3Title: 'Real confirmation',
    principle3Text: 'Slots are confirmed manually after verifying the specialist schedule.',
  },
  contactPage: {
    kicker: 'Contact',
    title: 'Visit us at Rudaki Plaza',
    subtitle: 'Khujand, Rudaki Plaza building. Call in one tap or message the studio administrator on Telegram.',
    mapCardTitle: 'Google Maps pin',
    mapCardText: 'Open turn-by-turn directions to Rudaki Plaza in Khujand.',
    quickActionsTitle: 'One-tap actions',
  },
  bookingPage: {
    kicker: 'Booking request',
    title: 'Book via Telegram',
    subtitle: 'Choose your service, preferred time, and +992 phone number. A prefilled message opens in @LordFrontend.',
    stepService: 'Service',
    stepMaster: 'Specialist',
    stepDateTime: 'Date & time',
    stepDetails: 'Details',
    stepReview: 'Send',
    selectServiceLabel: 'Choose a service',
    selectMasterLabel: 'Choose a specialist',
    dateLabel: 'Preferred date',
    timeLabel: 'Preferred time',
    customTimeHint: 'Exact slot availability is confirmed manually in Telegram.',
    fullNameLabel: 'Your name',
    fullNamePlaceholder: 'e.g., Madina',
    phoneLabel: 'Phone number (+992)',
    phonePlaceholder: '+992 92 123 45 67',
    phoneHint: 'Tajikistan format: +992 followed by 9 digits.',
    commentLabel: 'Note (optional)',
    commentPlaceholder: 'e.g., evening styling for 18:00',
    nextStep: 'Continue',
    prevStep: 'Back',
    summaryTitle: 'Request summary',
    telegramExplain: 'Press "Send via Telegram" to open @LordFrontend with your prepared text. Your request is only sent after you press Send inside Telegram.',
    sendViaTelegram: 'Send via Telegram',
    preparedTitle: 'Request prepared',
    preparedNotice: 'This is a booking request, not an automatic reservation. Press Send in Telegram and wait for the administrator to confirm your time.',
    cooldownNotice: 'Rate limit: 1 booking request per minute.',
    cooldownActive: 'Next request available in',
    rateLimitError: 'Please wait one minute before sending another request.',
    invalidName: 'Enter your name (at least 2 characters).',
    invalidPhone: 'Enter a valid +992 XX XXX XX XX phone number.',
    invalidService: 'Select a service first.',
    invalidDateTime: 'Choose a date and time.',
    dayOffWarning: 'This day is marked as a day off for the selected specialist.',
    availabilityNote: 'Schedules are managed by the administrator. Final times are locked after Telegram confirmation.',
    callInstead: 'Call the studio',
    newRequest: 'Prepare another request',
    messagePreview: 'Message preview',
    pendingBadge: 'Waiting to be sent in Telegram',
  },
  footer: {
    description: 'Beauty studio in Khujand, Rudaki Plaza. Hair, nails, makeup, and skincare services.',
    navigationTitle: 'Pages',
    contactsTitle: 'Contacts',
    hoursTitle: 'Hours',
    rights: 'All rights reserved.',
    adminLink: 'Owner sign in',
  },
  statusLabels: {
    new: 'New',
    contacted: 'Contacted',
    waiting: 'Waiting',
    confirmed: 'Confirmed',
    completed: 'Completed',
    cancelled: 'Cancelled',
    no_show: 'No-show',
  },
};

export const DICTIONARY: Record<SupportedLocale, Translations> = { ru, tj, en };

export const LOCALE_LABELS: Array<{ code: SupportedLocale; label: string }> = [
  { code: 'ru', label: 'RU' },
  { code: 'tj', label: 'TJ' },
  { code: 'en', label: 'EN' },
];

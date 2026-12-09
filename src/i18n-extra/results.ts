// Interface strings of the result details, materials and rules pages.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // ---- Session details (moderator view of one test attempt) ----
  'results.attemptN': { uz: '{number}-urinish', 'uz-cyrl': '{number}-уриниш', ru: 'Попытка {number}' },
  'results.answers': { uz: 'Javoblar', 'uz-cyrl': 'Жавоблар', ru: 'Ответы' },
  'results.colQuestion': { uz: 'Savol', 'uz-cyrl': 'Савол', ru: 'Вопрос' },
  'results.colAnswer': { uz: 'Javob', 'uz-cyrl': 'Жавоб', ru: 'Ответ' },
  'results.colResult': { uz: 'Natija', 'uz-cyrl': 'Натижа', ru: 'Результат' },
  'results.questionN': { uz: '{number}-savol', 'uz-cyrl': '{number}-савол', ru: 'Вопрос {number}' },
  'results.noAnswer': { uz: 'Javob berilmagan', 'uz-cyrl': 'Жавоб берилмаган', ru: 'Нет ответа' },
  'results.filterLabel': { uz: "Javoblarni ko'rsatish", 'uz-cyrl': 'Жавобларни кўрсатиш', ru: 'Показать ответы' },
  'results.filterAll': { uz: 'Barchasi', 'uz-cyrl': 'Барчаси', ru: 'Все' },
  'results.filterWrong': { uz: "Noto'g'ri va javobsiz", 'uz-cyrl': 'Нотўғри ва жавобсиз', ru: 'Неверные и без ответа' },
  'results.noWrong': { uz: "Noto'g'ri javoblar yo'q.", 'uz-cyrl': 'Нотўғри жавоблар йўқ.', ru: 'Неправильных ответов нет.' },

  'results.violationsError': {
    uz: "Qoidabuzarliklar ro'yxatini yuklab bo'lmadi.",
    'uz-cyrl': 'Қоидабузарликлар рўйхатини юклаб бўлмади.',
    ru: 'Не удалось загрузить список нарушений.'
  },
  'results.snapshotAlt': {
    uz: '{id}-qoidabuzarlik paytidagi surat',
    'uz-cyrl': '{id}-қоидабузарлик пайтидаги сурат',
    ru: 'Снимок в момент нарушения №{id}'
  },

  'results.noRecording': {
    uz: "Bu test uchun video yozuv yo'q.",
    'uz-cyrl': 'Бу тест учун видео ёзув йўқ.',
    ru: 'Для этого теста видеозаписи нет.'
  },
  'results.recordingError': {
    uz: "Video yozuv ma'lumotlarini yuklab bo'lmadi.",
    'uz-cyrl': 'Видео ёзув маълумотларини юклаб бўлмади.',
    ru: 'Не удалось загрузить данные видеозаписи.'
  },
  'results.megabytes': { uz: 'MB', 'uz-cyrl': 'МБ', ru: 'МБ' },
  'results.video.loading': { uz: 'Video yuklanmoqda…', 'uz-cyrl': 'Видео юкланмоқда…', ru: 'Видео загружается…' },
  'results.video.networkError': {
    uz: 'Videoni yuklashda tarmoq xatosi.',
    'uz-cyrl': 'Видеони юклашда тармоқ хатоси.',
    ru: 'Ошибка сети при загрузке видео.'
  },
  'results.video.playbackError': {
    uz: "Videoni ijro etib bo'lmadi.",
    'uz-cyrl': 'Видеони ижро этиб бўлмади.',
    ru: 'Не удалось воспроизвести видео.'
  },
  'results.video.notSupported': {
    uz: 'Bu brauzer HLS formatidagi videoni ijro eta olmaydi.',
    'uz-cyrl': 'Бу браузер HLS форматидаги видеони ижро эта олмайди.',
    ru: 'Этот браузер не воспроизводит видео в формате HLS.'
  },
  'results.video.loadFailed': {
    uz: "Videoni yuklab bo'lmadi.",
    'uz-cyrl': 'Видеони юклаб бўлмади.',
    ru: 'Не удалось загрузить видео.'
  },
  'results.video.tagUnsupported': {
    uz: "Brauzeringiz videoni ijro etishni qo'llab-quvvatlamaydi.",
    'uz-cyrl': 'Браузерингиз видеони ижро этишни қўллаб-қувватламайди.',
    ru: 'Ваш браузер не поддерживает воспроизведение видео.'
  },

  // ---- Study materials ----
  'results.guides.path': { uz: 'Joriy papka', 'uz-cyrl': 'Жорий папка', ru: 'Текущая папка' },
  'results.guides.open': { uz: 'Ochish', 'uz-cyrl': 'Очиш', ru: 'Открыть' },
  'results.guides.newTab': { uz: 'yangi oynada ochiladi', 'uz-cyrl': 'янги ойнада очилади', ru: 'откроется в новой вкладке' },
  'results.guides.folder': { uz: 'Papka', 'uz-cyrl': 'Папка', ru: 'Папка' },
  'results.guides.link': { uz: 'Havola', 'uz-cyrl': 'Ҳавола', ru: 'Ссылка' },
  'results.guides.file': { uz: 'Fayl', 'uz-cyrl': 'Файл', ru: 'Файл' },
  'results.guides.empty': {
    uz: "Hozircha materiallar yo'q.",
    'uz-cyrl': 'Ҳозирча материаллар йўқ.',
    ru: 'Материалов пока нет.'
  },
  'results.guides.emptyFolder': {
    uz: "Bu papkada hozircha hech narsa yo'q.",
    'uz-cyrl': 'Бу папкада ҳозирча ҳеч нарса йўқ.',
    ru: 'В этой папке пока ничего нет.'
  },

  // ---- Test rules ----
  'results.rules.lead': {
    uz: "Testni boshlashdan oldin o'qib chiqing.",
    'uz-cyrl': 'Тестни бошлашдан олдин ўқиб чиқинг.',
    ru: 'Прочитайте перед началом теста.'
  },
  'results.rules.chooseTest': { uz: 'Testni tanlash', 'uz-cyrl': 'Тестни танлаш', ru: 'Выбрать тест' },
};

export default strings;

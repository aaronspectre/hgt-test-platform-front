// Interface strings of the result details, materials and rules pages.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // ---- Certificates (one per passed test; the server draws them) ----
  'certificate.title': { uz: "Sertifikat", 'uz-cyrl': "Сертификат", ru: "Сертификат" },
  'certificate.numbered': { uz: "Sertifikat № {number}", 'uz-cyrl': "Сертификат № {number}", ru: "Сертификат № {number}" },
  'certificate.passedTest': { uz: "«{test}» testi muvaffaqiyatli topshirilgan", 'uz-cyrl': "«{test}» тести муваффақиятли топширилган", ru: "Тест «{test}» пройден успешно" },
  'certificate.issuedOn': { uz: "{date} kuni berilgan", 'uz-cyrl': "{date} куни берилган", ru: "Выдан {date}" },
  'certificate.download': { uz: "PDF yuklab olish", 'uz-cyrl': "PDF юклаб олиш", ru: "Скачать PDF" },
  'certificate.open': { uz: "Sertifikatni ochish", 'uz-cyrl': "Сертификатни очиш", ru: "Открыть сертификат" },
  'certificate.imageAlt': { uz: "Sertifikat № {number}. {name}, «{test}» testi.", 'uz-cyrl': "Сертификат № {number}. {name}, «{test}» тести.", ru: "Сертификат № {number}. {name}, тест «{test}»." },
  'certificate.preparing': { uz: "Sertifikat tayyorlanmoqda…", 'uz-cyrl': "Сертификат тайёрланмоқда…", ru: "Сертификат готовится…" },
  'certificate.preparingNote': { uz: "Odatda bir necha soniya oladi. Sahifa o'zi yangilanadi.", 'uz-cyrl': "Одатда бир неча сония олади. Саҳифа ўзи янгиланади.", ru: "Обычно это занимает несколько секунд. Страница обновится сама." },
  'certificate.slow': { uz: "Sertifikat odatdagidan uzoqroq tayyorlanmoqda. Sahifani yopmang yoki keyinroq qayting.", 'uz-cyrl': "Сертификат одатдагидан узоқроқ тайёрланмоқда. Саҳифани ёпманг ёки кейинроқ қайтинг.", ru: "Сертификат готовится дольше обычного. Не закрывайте страницу или вернитесь позже." },
  'certificate.imageError': { uz: "Sertifikat rasmini yuklab bo'lmadi.", 'uz-cyrl': "Сертификат расмини юклаб бўлмади.", ru: "Не удалось загрузить изображение сертификата." },
  'certificate.publicNote': { uz: "Sertifikatdagi QR-kod shu sahifaga olib keladi: uni hisobga kirmasdan tekshirish mumkin.", 'uz-cyrl': "Сертификатдаги QR-код шу саҳифага олиб келади: уни ҳисобга кирмасдан текшириш мумкин.", ru: "QR-код на сертификате ведёт на эту страницу: проверить его можно без входа в систему." },
  'certificate.notFound': { uz: "Sertifikat topilmadi", 'uz-cyrl': "Сертификат топилмади", ru: "Сертификат не найден" },
  'certificate.notFoundMessage': { uz: "Havola noto'g'ri yoki bu test topshirilmagan: sertifikat faqat topshirilgan test uchun beriladi.", 'uz-cyrl': "Ҳавола нотўғри ёки бу тест топширилмаган: сертификат фақат топширилган тест учун берилади.", ru: "Ссылка неверна или тест не пройден: сертификат выдаётся только за пройденный тест." },
  // ---- Recording, before and during the test ----
  'prestart.recordingOn': { uz: "Test videoga yoziladi. Mikrofoningiz bo'lsa, brauzer unga ruxsat so'raydi: ruxsat bersangiz, ovoz ham yoziladi, bermasangiz, faqat tasvir.", 'uz-cyrl': "Тест видеога ёзилади. Микрофонингиз бўлса, браузер унга рухсат сўрайди: рухсат берсангиз, овоз ҳам ёзилади, бермасангиз, фақат тасвир.", ru: "Тест записывается на видео. Если есть микрофон, браузер попросит к нему доступ: если разрешите, запишется и звук, если нет, только изображение." },
  'prestart.recordingOff': { uz: "Bu test videoga yozilmaydi: kamera faqat qoidabuzarliklarni kuzatadi.", 'uz-cyrl': "Бу тест видеога ёзилмайди: камера фақат қоидабузарликларни кузатади.", ru: "Этот тест не записывается на видео: камера только следит за нарушениями." },
  'exam.cameraNotRecorded': { uz: "Yozilmaydi", 'uz-cyrl': "Ёзилмайди", ru: "Без записи" },
  // ---- Session recording: states and gaps ----
  'session.recordingInProgress': { uz: "Test hali davom etmoqda yoki hozirgina tugadi. Video yozuv test tugaganidan bir necha daqiqa keyin tayyor bo'ladi.", 'uz-cyrl': "Тест ҳали давом этмоқда ёки ҳозиргина тугади. Видео ёзув тест тугаганидан бир неча дақиқа кейин тайёр бўлади.", ru: "Тест ещё идёт или только что закончился. Видеозапись будет готова через несколько минут после окончания теста." },
  'session.recordingFailed': { uz: "Video yozuvni tayyorlab bo'lmadi: yuborilgan qismlarini o'qib bo'lmadi.", 'uz-cyrl': "Видео ёзувни тайёрлаб бўлмади: юборилган қисмларини ўқиб бўлмади.", ru: "Видеозапись не удалось собрать: присланные части не читаются." },
  'session.recordingGapsTitle': { uz: "Yozuvda bo'shliqlar bor", 'uz-cyrl': "Ёзувда бўшлиқлар бор", ru: "В записи есть пропуски" },
  'session.recordingGap.missing': { uz: "taxminan {length} yozilmagan: qismlari serverga yetib kelmagan", 'uz-cyrl': "тахминан {length} ёзилмаган: қисмлари серверга етиб келмаган", ru: "около {length} нет: части записи не дошли до сервера" },
  'session.recordingGap.interrupted': { uz: "yozuv {length} to'xtagan: sahifa yopilgan yoki qayta yuklangan", 'uz-cyrl': "ёзув {length} тўхтаган: саҳифа ёпилган ёки қайта юкланган", ru: "запись прерывалась на {length}: страница была закрыта или перезагружена" },
  'session.recordingGap.unreadable': { uz: "{length} yozuvni o'qib bo'lmadi", 'uz-cyrl': "{length} ёзувни ўқиб бўлмади", ru: "{length} записи не удалось прочитать" },
  'session.gapSeconds': { uz: "{n} soniya", 'uz-cyrl': "{n} сония", ru: "{n} с" },
  'session.gapMinutes': { uz: "{m} daqiqa {s} soniya", 'uz-cyrl': "{m} дақиқа {s} сония", ru: "{m} мин {s} с" },
  'session.gapUnknown': { uz: "noma'lum vaqt", 'uz-cyrl': "номаълум вақт", ru: "неизвестное время" },
  'session.recordingSeek': { uz: "Videoni {time} ga o'tkazish", 'uz-cyrl': "Видеони {time} га ўтказиш", ru: "Перемотать видео на {time}" },
  'session.recordingOff': { uz: "Bu test uchun video yozuv o'chirilgan.", 'uz-cyrl': "Бу тест учун видео ёзув ўчирилган.", ru: "Для этого теста видеозапись выключена." },
  'session.recordingNoSound': { uz: "Ovozsiz yozuv.", 'uz-cyrl': "Овозсиз ёзув.", ru: "Запись без звука." },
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
  // Every question not right in full: wrong, partly right, without an answer
  'results.filterWrong': { uz: "To'liq to'g'ri emas", 'uz-cyrl': 'Тўлиқ тўғри эмас', ru: 'Не полностью верные' },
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
  // The result, as the server decided it (points earned out of all the test's points)
  'result.points': {
    uz: '{total} balldan {earned}',
    'uz-cyrl': '{total} баллдан {earned}',
    ru: '{earned} из {total} баллов',
  },
  'result.passMark': {
    uz: "O'tish bali: {mark}",
    'uz-cyrl': 'Ўтиш бали: {mark}',
    ru: 'Проходной балл: {mark}',
  },
  'result.endedByTime': {
    uz: 'Vaqt tugadi: vaqtida berilgan javoblar hisoblandi.',
    'uz-cyrl': 'Вақт тугади: вақтида берилган жавоблар ҳисобланди.',
    ru: 'Время вышло: засчитаны ответы, данные вовремя.',
  },
  'result.endedForViolations': {
    uz: "Test qoidabuzarliklar uchun to'xtatildi: ball hisoblandi, lekin test o'tilmagan.",
    'uz-cyrl': 'Тест қоидабузарликлар учун тўхтатилди: балл ҳисобланди, лекин тест ўтилмаган.',
    ru: 'Тест остановлен из-за нарушений: балл подсчитан, но тест не сдан.',
  },
};

export default strings;

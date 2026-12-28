// The instructions of a test, read before it starts (pages/TestInstructionsPage.tsx). They say
// what the test page and the server really do: change them together.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'instructions.title': { uz: "Test yo'riqnomasi", 'uz-cyrl': 'Тест йўриқномаси', ru: 'Инструкция к тесту' },
  // On the list of tests
  'prestart.chosen': { uz: 'Tanlangan test', 'uz-cyrl': 'Танланган тест', ru: 'Выбранный тест' },
  'instructions.open': { uz: "Yo'riqnomaga o'tish", 'uz-cyrl': 'Йўриқномага ўтиш', ru: 'Перейти к инструкции' },
  'instructions.notYet': {
    uz: "Test hali boshlanmaydi: avval yo'riqnomani o'qiysiz.",
    'uz-cyrl': 'Тест ҳали бошланмайди: аввал йўриқномани ўқийсиз.',
    ru: 'Тест ещё не начнётся: сначала вы прочитаете инструкцию.',
  },

  'instructions.steps': { uz: "Test qanday o'tadi", 'uz-cyrl': 'Тест қандай ўтади', ru: 'Как проходит тест' },
  'instructions.clock': { uz: 'Vaqt', 'uz-cyrl': 'Вақт', ru: 'Время' },
  'instructions.clockText': {
    uz: "«Testni boshlash» tugmasini bosishingiz bilan vaqt hisobi boshlanadi va to'xtamaydi: yuz tekshiruvi paytida ham, sahifa yopilsa ham.",
    'uz-cyrl': '«Тестни бошлаш» тугмасини босишингиз билан вақт ҳисоби бошланади ва тўхтамайди: юз текшируви пайтида ҳам, саҳифа ёпилса ҳам.',
    ru: 'Отсчёт начинается, как только вы нажмёте «Начать тест», и не останавливается: ни во время проверки лица, ни если закрыть страницу.',
  },
  'instructions.face': { uz: 'Yuz tekshiruvi', 'uz-cyrl': 'Юз текшируви', ru: 'Проверка лица' },
  'instructions.answers': { uz: 'Javoblar', 'uz-cyrl': 'Жавоблар', ru: 'Ответы' },
  'instructions.answersText': {
    uz: "Savollarga istalgan tartibda javob berish va javobni test tugaguncha o'zgartirish mumkin.",
    'uz-cyrl': 'Саволларга исталган тартибда жавоб бериш ва жавобни тест тугагунча ўзгартириш мумкин.',
    ru: 'Отвечать можно в любом порядке, а менять ответ — до конца теста.',
  },
  'instructions.window': { uz: 'Test sahifasi', 'uz-cyrl': 'Тест саҳифаси', ru: 'Страница теста' },
  'instructions.windowText': {
    uz: "Test faqat bitta oynada ishlaydi. Boshqa oyna yoki varaqqa o'tmang va test sahifasidan chiqmang.",
    'uz-cyrl': 'Тест фақат битта ойнада ишлайди. Бошқа ойна ёки вараққа ўтманг ва тест саҳифасидан чиқманг.',
    ru: 'Тест работает только в одном окне. Не переходите в другое окно или вкладку и не покидайте страницу теста.',
  },
  'instructions.lost': { uz: 'Aloqa uzilsa', 'uz-cyrl': 'Алоқа узилса', ru: 'Если связь прервалась' },
  'instructions.lostText': {
    uz: "Testni testlar ro'yxatidan qayta oching va yuz tekshiruvidan yana o'ting. Savollar va yuborilgan javoblar saqlanib qoladi.",
    'uz-cyrl': 'Тестни тестлар рўйхатидан қайта очинг ва юз текширувидан яна ўтинг. Саволлар ва юборилган жавоблар сақланиб қолади.',
    ru: 'Откройте тест снова из списка тестов и ещё раз пройдите проверку лица. Вопросы и отправленные ответы сохранятся.',
  },
  'instructions.end': { uz: 'Testning tugashi', 'uz-cyrl': 'Тестнинг тугаши', ru: 'Окончание теста' },
  'instructions.endText': {
    uz: "Test hamma savollarga javob berganingizda, uni o'zingiz yakunlaganingizda yoki vaqt tugaganda tugaydi. Boshlangan testni bekor qilib bo'lmaydi.",
    'uz-cyrl': 'Тест ҳамма саволларга жавоб берганингизда, уни ўзингиз якунлаганингизда ёки вақт тугаганда тугайди. Бошланган тестни бекор қилиб бўлмайди.',
    ru: 'Тест закончится, когда вы ответите на все вопросы, завершите его сами или выйдет время. Отменить начатый тест нельзя.',
  },

  'instructions.read': { uz: "Yo'riqnomani o'qib chiqdim", 'uz-cyrl': 'Йўриқномани ўқиб чиқдим', ru: 'Я прочитал(а) инструкцию' },
  'instructions.gone': { uz: 'Bu test sizga ochiq emas', 'uz-cyrl': 'Бу тест сизга очиқ эмас', ru: 'Этот тест вам недоступен' },
};

export default strings;

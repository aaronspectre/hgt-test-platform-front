// Interface strings of the moderator pages (employees, candidates).
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // ---- Employees list ----
  'mod.employees.subtitle': {
    uz: 'Har bir xodimning test natijalari, sertifikatlar va Excelga eksport.',
    'uz-cyrl': 'Ҳар бир ходимнинг тест натижалари, сертификатлар ва Excelга экспорт.',
    ru: 'Результаты тестов по каждому сотруднику, сертификаты и выгрузка в Excel.',
  },
  'mod.filter.search': { uz: 'Qidiruv', 'uz-cyrl': 'Қидирув', ru: 'Поиск' },
  'mod.filter.searchPlaceholder': {
    uz: 'Login, PINFL yoki ism',
    'uz-cyrl': 'Логин, ПИНФЛ ёки исм',
    ru: 'Логин, ПИНФЛ или имя',
  },
  'mod.filter.reset': { uz: 'Tozalash', 'uz-cyrl': 'Тозалаш', ru: 'Сбросить' },
  'mod.found': { uz: 'Topildi: {count}', 'uz-cyrl': 'Топилди: {count}', ru: 'Найдено: {count}' },
  'mod.truncated': {
    uz: "Dastlabki {shown} ta xodim ko'rsatilgan, jami {total} ta. Qolganlarini topish uchun qidiruvni aniqlashtiring.",
    'uz-cyrl': 'Дастлабки {shown} та ходим кўрсатилган, жами {total} та. Қолганларини топиш учун қидирувни аниқлаштиринг.',
    ru: 'Показаны первые {shown} из {total}. Уточните поиск, чтобы найти остальных.',
  },
  'mod.empty.filtered': {
    uz: "So'rovni o'zgartiring yoki filtrlarni tozalang.",
    'uz-cyrl': 'Сўровни ўзгартиринг ёки фильтрларни тозаланг.',
    ru: 'Измените запрос или сбросьте фильтры.',
  },

  // ---- Employee details ----
  'mod.history.empty': {
    uz: 'Xodim hali test topshirmagan.',
    'uz-cyrl': 'Ходим ҳали тест топширмаган.',
    ru: 'Сотрудник ещё не проходил тесты.',
  },

  // ---- New candidate ----
  'mod.candidate.subtitle': {
    uz: "Xodimlar ro'yxatida hali yo'q shaxs uchun vaqtinchalik hisob.",
    'uz-cyrl': 'Ходимлар рўйхатида ҳали йўқ шахс учун вақтинчалик ҳисоб.',
    ru: 'Временная учётная запись для человека, которого ещё нет в списке сотрудников.',
  },
  'mod.candidate.loginHint': {
    uz: 'Kandidat tizimga shu raqam orqali kiradi.',
    'uz-cyrl': 'Кандидат тизимга шу рақам орқали киради.',
    ru: 'С этим номером кандидат входит в систему.',
  },
  'mod.candidate.passwordHint': {
    uz: "Kamida 8 ta belgi. Parolni yozib oling: yaratilgandan keyin uni ko'rib bo'lmaydi.",
    'uz-cyrl': 'Камида 8 та белги. Паролни ёзиб олинг: яратилгандан кейин уни кўриб бўлмайди.',
    ru: 'Не короче 8 символов. Запишите пароль: после создания посмотреть его нельзя.',
  },
  'mod.candidate.passwordMin': {
    uz: "Parol kamida 8 ta belgidan iborat bo'lishi kerak",
    'uz-cyrl': 'Парол камида 8 та белгидан иборат бўлиши керак',
    ru: 'Пароль должен содержать минимум 8 символов',
  },
  'mod.candidate.generate': { uz: 'Parol yaratish', 'uz-cyrl': 'Парол яратиш', ru: 'Сгенерировать' },

  // ---- One test session ----
  'mod.session.result': { uz: 'Natija', 'uz-cyrl': 'Натижа', ru: 'Результат' },
  'mod.session.answers': {
    uz: "Savollar bo'yicha javoblar",
    'uz-cyrl': 'Саволлар бўйича жавоблар',
    ru: 'Ответы по вопросам',
  },
  'mod.session.question': { uz: 'Savol', 'uz-cyrl': 'Савол', ru: 'Вопрос' },
  'mod.session.questionN': { uz: '{number}-savol', 'uz-cyrl': '{number}-савол', ru: 'Вопрос {number}' },
  'mod.session.attemptN': { uz: '{number}-urinish', 'uz-cyrl': '{number}-уриниш', ru: 'Попытка {number}' },
  'mod.session.violation': { uz: 'Sabab: {type}.', 'uz-cyrl': 'Сабаб: {type}.', ru: 'Причина: {type}.' },
  'mod.session.notScored': {
    uz: 'Test yakunlanmagan, ball hisoblanmagan.',
    'uz-cyrl': 'Тест якунланмаган, балл ҳисобланмаган.',
    ru: 'Тест не завершён, балл не выставлен.',
  },
};

export default strings;

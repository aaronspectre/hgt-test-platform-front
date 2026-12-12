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
  // A test switched off in the admin: still listed, for the results it already has
  'mod.filter.switchedOff': {
    uz: "{title} (o'chirilgan)",
    'uz-cyrl': '{title} (ўчирилган)',
    ru: '{title} (отключён)',
  },
  'mod.found': { uz: 'Topildi: {count}', 'uz-cyrl': 'Топилди: {count}', ru: 'Найдено: {count}' },
  // A moderator marked read-only: sees everything, changes nothing
  'mod.readOnly': { uz: "Faqat ko'rish", 'uz-cyrl': 'Фақат кўриш', ru: 'Только просмотр' },
  'mod.readOnlyHint': {
    uz: "Siz hamma narsani ko'ra olasiz, lekin hech narsani o'zgartira olmaysiz.",
    'uz-cyrl': 'Сиз ҳамма нарсани кўра оласиз, лекин ҳеч нарсани ўзгартира олмайсиз.',
    ru: 'Вы можете всё просматривать, но ничего не можете изменять.',
  },
  // The moderator's session page: the photo taken by the face check before the test
  'mod.startPhoto': { uz: 'Boshlashdagi surat', 'uz-cyrl': 'Бошлашдаги сурат', ru: 'Фото при начале' },
  'mod.startPhotoHint': {
    uz: "Test oldidan yuzni tekshirishda olingan. Kattalashtirish uchun bosing.",
    'uz-cyrl': 'Тест олдидан юзни текширишда олинган. Катталаштириш учун босинг.',
    ru: 'Снято при проверке лица перед тестом. Нажмите, чтобы увеличить.',
  },
  'mod.startPhotoAlt': {
    uz: '{name}: test boshidagi surat',
    'uz-cyrl': '{name}: тест бошидаги сурат',
    ru: '{name}: фото при начале теста',
  },
  // Status filter: with a test chosen, about that test
  'mod.filter.status.passed': { uz: "O'tgan", 'uz-cyrl': 'Ўтган', ru: 'Сдали' },
  'mod.filter.status.failed': { uz: "O'tmagan", 'uz-cyrl': 'Ўтмаган', ru: 'Не сдали' },
  'mod.filter.status.active': { uz: 'Hozir topshirmoqda', 'uz-cyrl': 'Ҳозир топширмоқда', ru: 'Проходят сейчас' },
  'mod.filter.status.never_started': { uz: 'Topshirmagan', 'uz-cyrl': 'Топширмаган', ru: 'Не проходили' },
  // Columns: the numbers of the best finished test
  'mod.col.points': { uz: 'Ball', 'uz-cyrl': 'Балл', ru: 'Баллы' },
  'mod.col.lastTest': { uz: 'Oxirgi test', 'uz-cyrl': 'Охирги тест', ru: 'Последний тест' },
  'mod.filter.all': { uz: 'Hammasi', 'uz-cyrl': 'Ҳаммаси', ru: 'Все' },
  'mod.filter.more': { uz: 'Boshqa filtrlar', 'uz-cyrl': 'Бошқа филтрлар', ru: 'Другие фильтры' },
  'mod.filter.moreOn': { uz: 'Boshqa filtrlar: {count}', 'uz-cyrl': 'Бошқа филтрлар: {count}', ru: 'Другие фильтры: {count}' },
  'mod.filter.domain': { uz: 'Ish sohasi', 'uz-cyrl': 'Иш соҳаси', ru: 'Сфера работы' },
  'mod.filter.domain.natural_gas': { uz: 'Tabiiy gaz', 'uz-cyrl': 'Табиий газ', ru: 'Природный газ' },
  'mod.filter.domain.lpg_gas': { uz: 'Suyultirilgan gaz', 'uz-cyrl': 'Суюлтирилган газ', ru: 'Сжиженный газ' },
  'mod.filter.domain.both': { uz: 'Ikkalasi ham', 'uz-cyrl': 'Иккаласи ҳам', ru: 'Оба' },
  'mod.filter.domain.candidate': { uz: 'Kandidatlar', 'uz-cyrl': 'Кандидатлар', ru: 'Кандидаты' },
  'mod.filter.level': { uz: 'Daraja', 'uz-cyrl': 'Даража', ru: 'Уровень' },
  'mod.filter.level.junior': { uz: 'Kichik mutaxassis', 'uz-cyrl': 'Кичик мутахассис', ru: 'Младший специалист' },
  'mod.filter.level.engineer': { uz: 'Muhandis', 'uz-cyrl': 'Муҳандис', ru: 'Инженер' },
  'mod.filter.level.senior': { uz: 'Katta mutaxassis', 'uz-cyrl': 'Катта мутахассис', ru: 'Старший специалист' },
  'mod.filter.period': { uz: 'Testlar sanasi', 'uz-cyrl': 'Тестлар санаси', ru: 'Даты тестов' },
  'mod.filter.from': { uz: 'Shu kundan', 'uz-cyrl': 'Шу кундан', ru: 'С этого дня' },
  'mod.filter.to': { uz: 'Shu kungacha', 'uz-cyrl': 'Шу кунгача', ru: 'По этот день' },
  'mod.col.partlyHint': {
    uz: "+{count} qisman to'g'ri",
    'uz-cyrl': '+{count} қисман тўғри',
    ru: '+{count} частично верно',
  },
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
  'mod.candidate.pinflHint': {
    uz: "14 ta raqam. Kandidat tizimga shu PINFL bilan kiradi. Bu PINFL bilan kandidat avval bo'lgan bo'lsa, uning hisobi qayta ochiladi.",
    'uz-cyrl': '14 та рақам. Кандидат тизимга шу ПИНФЛ билан киради. Бу ПИНФЛ билан кандидат аввал бўлган бўлса, унинг ҳисоби қайта очилади.',
    ru: '14 цифр. С этим ПИНФЛ кандидат входит в систему. Если кандидат с этим ПИНФЛ уже был, его учётная запись откроется снова.',
  },
  'mod.candidate.reactivated': {
    uz: 'Kandidatning hisobi qayta ochildi: yangi parol va kirish muddati saqlandi',
    'uz-cyrl': 'Кандидатнинг ҳисоби қайта очилди: янги парол ва кириш муддати сақланди',
    ru: 'Учётная запись кандидата открыта снова: новый пароль и срок доступа сохранены',
  },
  'mod.candidate.pinflInvalid': {
    uz: 'PINFL 14 ta raqamdan iborat',
    'uz-cyrl': 'ПИНФЛ 14 та рақамдан иборат',
    ru: 'ПИНФЛ состоит из 14 цифр',
  },
  'mod.candidate.access': { uz: 'Kirish muddati', 'uz-cyrl': 'Кириш муддати', ru: 'Срок доступа' },
  'mod.candidate.unitHours': { uz: 'soat', 'uz-cyrl': 'соат', ru: 'часов' },
  'mod.candidate.unitDays': { uz: 'kun', 'uz-cyrl': 'кун', ru: 'дней' },
  'mod.candidate.accessHint': {
    uz: '1 soatdan 30 kungacha. Kirish {date} da yoki test tugashi bilan yopiladi: kandidatda bitta urinish bor.',
    'uz-cyrl': '1 соатдан 30 кунгача. Кириш {date} да ёки тест тугаши билан ёпилади: кандидатда битта уриниш бор.',
    ru: 'От 1 часа до 30 дней. Доступ закроется {date} или сразу после теста: у кандидата одна попытка.',
  },
  'mod.candidate.accessInvalid': {
    uz: "1 soatdan 30 kungacha bo'lishi kerak",
    'uz-cyrl': '1 соатдан 30 кунгача бўлиши керак',
    ru: 'Должно быть от 1 часа до 30 дней',
  },
  'mod.candidate.accessUntil': { uz: 'Kirish muddati', 'uz-cyrl': 'Кириш муддати', ru: 'Доступ до' },
  'mod.candidate.accessEnded': { uz: 'yopilgan', 'uz-cyrl': 'ёпилган', ru: 'закрыт' },
  // ---- Attempts per test (owner, 2026-12-11) ----
  'mod.attempts.title': { uz: 'Urinishlar', 'uz-cyrl': 'Уринишлар', ru: 'Попытки' },
  'mod.attempts.hint': {
    uz: "Barcha urinishlar ishlatilgach, ular oxirgisidan 24 soat o'tib o'zi qaytadi.",
    'uz-cyrl': 'Барча уринишлар ишлатилгач, улар охиргисидан 24 соат ўтиб ўзи қайтади.',
    ru: 'Когда все попытки использованы, они сами возвращаются через 24 часа после последней.',
  },
  'mod.attempts.used': {
    uz: 'Ishlatilgan: {used} / {limit}',
    'uz-cyrl': 'Ишлатилган: {used} / {limit}',
    ru: 'Использовано: {used} из {limit}',
  },
  'mod.attempts.backAt': {
    uz: 'Urinishlar tugagan. Ular {time} da qaytadi.',
    'uz-cyrl': 'Уринишлар тугаган. Улар {time} да қайтади.',
    ru: 'Попытки исчерпаны. Они вернутся {time}.',
  },
  'mod.attempts.lastReset': {
    uz: 'Qaytarilgan: {time} ({name})',
    'uz-cyrl': 'Қайтарилган: {time} ({name})',
    ru: 'Возвращены: {time} ({name})',
  },
  'mod.attempts.reset': { uz: 'Urinishlarni qaytarish', 'uz-cyrl': 'Уринишларни қайтариш', ru: 'Вернуть попытки' },
  'mod.attempts.resetFailed': {
    uz: "Urinishlarni qaytarib bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Уринишларни қайтариб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось вернуть попытки. Попробуйте ещё раз.',
  },
  'mod.candidate.endAccess': { uz: 'Kirishni hozir yopish', 'uz-cyrl': 'Киришни ҳозир ёпиш', ru: 'Закрыть доступ сейчас' },
  'mod.candidate.endAccessTitle': {
    uz: 'Kandidatning kirishini yopasizmi?',
    'uz-cyrl': 'Кандидатнинг киришини ёпасизми?',
    ru: 'Закрыть доступ кандидату?',
  },
  'mod.candidate.endAccessMessage': {
    uz: "{name} endi tizimga kira olmaydi. Testi hozir davom etayotgan bo'lsa, u darhol tugaydi va berilgan javoblar bo'yicha baholanadi.",
    'uz-cyrl': '{name} энди тизимга кира олмайди. Тести ҳозир давом этаётган бўлса, у дарҳол тугайди ва берилган жавоблар бўйича баҳоланади.',
    ru: '{name} больше не сможет войти. Если тест сейчас идёт, он сразу завершится и будет оценён по уже данным ответам.',
  },
  'mod.candidate.endAccessFailed': {
    uz: "Kirishni yopib bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Киришни ёпиб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось закрыть доступ. Попробуйте ещё раз.',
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

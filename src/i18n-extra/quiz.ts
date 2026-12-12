// Strings of the live quizzes: the player's phone, the projector, the moderators' list.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'nav.quiz': { uz: 'Viktorina', 'uz-cyrl': 'Викторина', ru: 'Викторина' },

  // ---- The player's phone ----
  'quiz.title': { uz: 'Viktorina', 'uz-cyrl': 'Викторина', ru: 'Викторина' },
  'quiz.codeLabel': { uz: 'Ekrandagi kod', 'uz-cyrl': 'Экрандаги код', ru: 'Код с экрана' },
  'quiz.codeHint': { uz: '6 ta raqam', 'uz-cyrl': '6 та рақам', ru: '6 цифр' },
  'quiz.join': { uz: "Qo'shilish", 'uz-cyrl': 'Қўшилиш', ru: 'Войти' },
  'quiz.noSuchGame': {
    uz: "Bunday kodli viktorina yo'q yoki u tugagan. Ekrandagi kodni tekshiring.",
    'uz-cyrl': 'Бундай кодли викторина йўқ ёки у тугаган. Экрандаги кодни текширинг.',
    ru: 'Викторины с таким кодом нет или она закончилась. Проверьте код на экране.',
  },
  'quiz.employeesOnly': { uz: 'Viktorinada faqat xodimlar qatnashadi.', 'uz-cyrl': 'Викторинада фақат ходимлар қатнашади.', ru: 'В викторине участвуют только сотрудники.' },
  'quiz.readOnly': { uz: "Bu hisob faqat ko'rish uchun, u viktorinada qatnasha olmaydi.", 'uz-cyrl': 'Бу ҳисоб фақат кўриш учун, у викторинада қатнаша олмайди.', ru: 'Этот аккаунт только для просмотра и не может играть.' },
  'quiz.youAreIn': { uz: 'Siz viktorinadasiz', 'uz-cyrl': 'Сиз викторинадасиз', ru: 'Вы в игре' },
  'quiz.waitForStart': {
    uz: 'Savollar shu yerda chiqadi. Bu sahifani yopmang.',
    'uz-cyrl': 'Саволлар шу ерда чиқади. Бу саҳифани ёпманг.',
    ru: 'Вопросы появятся здесь. Не закрывайте эту страницу.',
  },
  'quiz.questionOf': { uz: '{number}-savol, jami {total}', 'uz-cyrl': '{number}-савол, жами {total}', ru: 'Вопрос {number} из {total}' },
  'quiz.getReady': { uz: 'Tayyorlaning', 'uz-cyrl': 'Тайёрланинг', ru: 'Приготовьтесь' },
  'quiz.answerTaken': { uz: 'Javobingiz qabul qilindi', 'uz-cyrl': 'Жавобингиз қабул қилинди', ru: 'Ответ принят' },
  'quiz.timeIsUp': { uz: 'Vaqt tugadi', 'uz-cyrl': 'Вақт тугади', ru: 'Время вышло' },
  'quiz.tooLate': { uz: 'Javob kech keldi va hisobga olinmadi', 'uz-cyrl': 'Жавоб кеч келди ва ҳисобга олинмади', ru: 'Ответ пришёл поздно и не засчитан' },
  'quiz.sendAgain': { uz: 'Javob yuborilmadi. Yana bosing.', 'uz-cyrl': 'Жавоб юборилмади. Яна босинг.', ru: 'Ответ не отправлен. Нажмите ещё раз.' },
  'quiz.right': { uz: "To'g'ri", 'uz-cyrl': 'Тўғри', ru: 'Верно' },
  'quiz.wrong': { uz: "Noto'g'ri", 'uz-cyrl': 'Нотўғри', ru: 'Неверно' },
  'quiz.noAnswer': { uz: 'Javob bermadingiz', 'uz-cyrl': 'Жавоб бермадингиз', ru: 'Вы не ответили' },
  'quiz.rightAnswer': { uz: "To'g'ri javob", 'uz-cyrl': 'Тўғри жавоб', ru: 'Правильный ответ' },
  'quiz.yourPlace': { uz: "O'rningiz", 'uz-cyrl': 'Ўрнингиз', ru: 'Ваше место' },
  'quiz.placeOf': { uz: '{players} kishi orasida', 'uz-cyrl': '{players} киши орасида', ru: 'из {players}' },
  'quiz.points': { uz: 'Ballar', 'uz-cyrl': 'Баллар', ru: 'Баллы' },
  'quiz.rightAnswers': { uz: "To'g'ri javoblar", 'uz-cyrl': 'Тўғри жавоблар', ru: 'Верных ответов' },
  'quiz.over': { uz: 'Viktorina tugadi', 'uz-cyrl': 'Викторина тугади', ru: 'Викторина закончилась' },
  'quiz.noConnection': { uz: "Aloqa yo'q, qayta ulanmoqda...", 'uz-cyrl': 'Алоқа йўқ, қайта уланмоқда...', ru: 'Нет связи, подключаемся снова...' },
  'quiz.secondsLeft': { uz: 'Qolgan soniyalar', 'uz-cyrl': 'Қолган сониялар', ru: 'Осталось секунд' },

  // ---- Both ----
  'quiz.ranking': { uz: 'Reyting', 'uz-cyrl': 'Рейтинг', ru: 'Рейтинг' },
  'quiz.winners': { uz: "G'oliblar", 'uz-cyrl': 'Ғолиблар', ru: 'Победители' },
  'quiz.branches': { uz: 'Filiallar', 'uz-cyrl': 'Филиаллар', ru: 'Филиалы' },
  'quiz.branchesNote': {
    uz: "O'yinchilarning o'rtacha bali. Kamida 3 o'yinchi.",
    'uz-cyrl': 'Ўйинчиларнинг ўртача бали. Камида 3 ўйинчи.',
    ru: 'Средний балл игроков. Не меньше 3 игроков.',
  },
  'quiz.nobodyYet': { uz: "Hali hech kim ball to'plamadi", 'uz-cyrl': 'Ҳали ҳеч ким балл тўпламади', ru: 'Пока никто не набрал баллов' },

  // ---- The projector and the host ----
  'quiz.host.scan': { uz: 'Telefoningiz bilan skanerlang', 'uz-cyrl': 'Телефонингиз билан сканерланг', ru: 'Отсканируйте телефоном' },
  'quiz.host.orType': { uz: 'yoki {address} sahifasini ochib, kodni yozing', 'uz-cyrl': 'ёки {address} саҳифасини очиб, кодни ёзинг', ru: 'или откройте {address} и введите код' },
  'quiz.host.code': { uz: 'Kod', 'uz-cyrl': 'Код', ru: 'Код' },
  'quiz.host.signIn': { uz: "Saytga o'z hisobingiz bilan kiring", 'uz-cyrl': 'Сайтга ўз ҳисобингиз билан киринг', ru: 'Войдите на сайт под своим аккаунтом' },
  'quiz.host.players': { uz: "O'yinchilar: {n}", 'uz-cyrl': 'Ўйинчилар: {n}', ru: 'Игроков: {n}' },
  'quiz.host.nobody': { uz: "Hali hech kim qo'shilmadi", 'uz-cyrl': 'Ҳали ҳеч ким қўшилмади', ru: 'Пока никто не вошёл' },
  'quiz.host.start': { uz: 'Boshlash', 'uz-cyrl': 'Бошлаш', ru: 'Начать' },
  'quiz.host.showAnswer': { uz: "Javobni ko'rsatish", 'uz-cyrl': 'Жавобни кўрсатиш', ru: 'Показать ответ' },
  'quiz.host.next': { uz: 'Keyingi savol', 'uz-cyrl': 'Кейинги савол', ru: 'Следующий вопрос' },
  'quiz.host.toResults': { uz: "G'oliblarni ko'rsatish", 'uz-cyrl': 'Ғолибларни кўрсатиш', ru: 'Показать победителей' },
  'quiz.host.answered': { uz: 'Javob berdi: {players} kishidan {answered} tasi', 'uz-cyrl': 'Жавоб берди: {players} кишидан {answered} таси', ru: 'Ответили: {answered} из {players}' },
  'quiz.host.end': { uz: 'Tugatish', 'uz-cyrl': 'Тугатиш', ru: 'Закончить' },
  'quiz.host.endTitle': { uz: 'Viktorina hozir tugatilsinmi?', 'uz-cyrl': 'Викторина ҳозир тугатилсинми?', ru: 'Закончить викторину сейчас?' },
  'quiz.host.endText': {
    uz: "Qolgan savollar berilmaydi. G'oliblar shu paytgacha to'plangan ballar bo'yicha aniqlanadi.",
    'uz-cyrl': 'Қолган саволлар берилмайди. Ғолиблар шу пайтгача тўпланган баллар бўйича аниқланади.',
    ru: 'Оставшиеся вопросы не будут заданы. Победители определятся по баллам, набранным к этому моменту.',
  },
  'quiz.host.fullscreen': { uz: "To'liq ekran", 'uz-cyrl': 'Тўлиқ экран', ru: 'На весь экран' },
  'quiz.host.moveFailed': { uz: "Amal bajarilmadi. Yana bosing.", 'uz-cyrl': 'Амал бажарилмади. Яна босинг.', ru: 'Не получилось. Нажмите ещё раз.' },
  'quiz.host.backToList': { uz: "Viktorinalar ro'yxati", 'uz-cyrl': 'Викториналар рўйхати', ru: 'К списку викторин' },

  // ---- The moderators' list ----
  'quiz.mod.title': { uz: 'Viktorinalar', 'uz-cyrl': 'Викториналар', ru: 'Викторины' },
  'quiz.mod.lead': {
    uz: "Savollar admin panelda yoziladi. Viktorinani oching va ekranni proyektorga chiqaring: odamlar telefonidan kod orqali qo'shiladi. Hammadan saytga bir kun oldin kirib qo'yishni so'rang.",
    'uz-cyrl': 'Саволлар админ панелда ёзилади. Викторинани очинг ва экранни проекторга чиқаринг: одамлар телефонидан код орқали қўшилади. Ҳаммадан сайтга бир кун олдин кириб қўйишни сўранг.',
    ru: 'Вопросы пишутся в админке. Откройте викторину и выведите экран на проектор: люди входят с телефона по коду. Попросите всех войти на сайт накануне.',
  },
  'quiz.mod.empty': { uz: "Hali viktorina yo'q", 'uz-cyrl': 'Ҳали викторина йўқ', ru: 'Викторин пока нет' },
  'quiz.mod.emptyText': {
    uz: 'Admin panelda viktorina yarating va uni tayyor deb belgilang.',
    'uz-cyrl': 'Админ панелда викторина яратинг ва уни тайёр деб белгиланг.',
    ru: 'Создайте викторину в админке и отметьте её готовой.',
  },
  'quiz.mod.questions': { uz: 'Savollar: {n}', 'uz-cyrl': 'Саволлар: {n}', ru: 'Вопросов: {n}' },
  'quiz.mod.open': { uz: 'Ochish', 'uz-cyrl': 'Очиш', ru: 'Открыть' },
  'quiz.mod.openFailed': { uz: "Viktorinani ochib bo'lmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Викторинани очиб бўлмади. Қайта уриниб кўринг.', ru: 'Не удалось открыть викторину. Попробуйте ещё раз.' },
  'quiz.mod.games': { uz: "O'yinlar", 'uz-cyrl': 'Ўйинлар', ru: 'Игры' },
  'quiz.mod.running': { uz: 'Davom etmoqda', 'uz-cyrl': 'Давом этмоқда', ru: 'Идёт' },
  'quiz.mod.finished': { uz: 'Tugagan', 'uz-cyrl': 'Тугаган', ru: 'Закончена' },
};

export default strings;

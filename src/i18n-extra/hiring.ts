// Strings of the job applications: the form inside Telegram and the recruiters' pages.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'nav.applications': { uz: 'Arizalar', 'uz-cyrl': 'Аризалар', ru: 'Заявки' },
  'hiring.newCount': { uz: 'yangi: {n}', 'uz-cyrl': 'янги: {n}', ru: 'новых: {n}' },

  // ---- The form inside Telegram ----
  'apply.title': { uz: 'Ishga ariza', 'uz-cyrl': 'Ишга ариза', ru: 'Заявка на работу' },
  'apply.lead': {
    uz: 'Arizangizni rezyumeingiz bilan yuboring. Javob shu botga keladi.',
    'uz-cyrl': 'Аризангизни резюмеингиз билан юборинг. Жавоб шу ботга келади.',
    ru: 'Отправьте заявку вместе с резюме. Ответ придёт в чат с ботом.',
  },
  'apply.name': { uz: 'Familiya, ism, otasining ismi', 'uz-cyrl': 'Фамилия, исм, отасининг исми', ru: 'Фамилия, имя, отчество' },
  'apply.nameError': { uz: "To'liq ismingizni yozing", 'uz-cyrl': 'Тўлиқ исмингизни ёзинг', ru: 'Укажите полное имя' },
  'apply.pinfl': { uz: 'JShShIR (PINFL)', 'uz-cyrl': 'ЖШШИР (ПИНФЛ)', ru: 'ПИНФЛ' },
  'apply.pinflHint': {
    uz: 'Pasport yoki ID-kartadagi 14 ta raqam',
    'uz-cyrl': 'Паспорт ёки ID-картадаги 14 та рақам',
    ru: '14 цифр из паспорта или ID-карты',
  },
  'apply.pinflError': { uz: "14 ta raqam bo'lishi kerak", 'uz-cyrl': '14 та рақам бўлиши керак', ru: 'Должно быть 14 цифр' },
  'apply.cv': { uz: 'Rezyume', 'uz-cyrl': 'Резюме', ru: 'Резюме' },
  'apply.cvHint': { uz: 'PDF, DOCX yoki rasm, 10 MB gacha', 'uz-cyrl': 'PDF, DOCX ёки расм, 10 МБ гача', ru: 'PDF, DOCX или фото, до 10 МБ' },
  'apply.cvChoose': { uz: 'Fayl tanlash', 'uz-cyrl': 'Файл танлаш', ru: 'Выбрать файл' },
  'apply.cvChange': { uz: 'Boshqa fayl', 'uz-cyrl': 'Бошқа файл', ru: 'Другой файл' },
  'apply.cvMissing': { uz: 'Rezyumeni tanlang', 'uz-cyrl': 'Резюмени танланг', ru: 'Выберите файл с резюме' },
  'apply.cvTooLarge': { uz: 'Fayl 10 MB dan katta', 'uz-cyrl': 'Файл 10 МБ дан катта', ru: 'Файл больше 10 МБ' },
  'apply.cvWrongType': {
    uz: 'Bu fayl turi mos emas. PDF, DOCX, JPEG yoki PNG yuboring.',
    'uz-cyrl': 'Бу файл тури мос эмас. PDF, DOCX, JPEG ёки PNG юборинг.',
    ru: 'Такой файл не подходит. Отправьте PDF, DOCX, JPEG или PNG.',
  },
  // The lawyer's text (owner, 2026-12-13): the reminder above the box is theirs, the box only says
  // yes to it. They sent it in English; the law's own terms are used in each language.
  'apply.reminderTitle': { uz: 'Eslatma!', 'uz-cyrl': 'Эслатма!', ru: 'Напоминание!' },
  'apply.reminder': {
    uz: "O'zbekiston Respublikasining 2019-yil 2-iyuldagi O'RQ-547-son «Shaxsga doir ma'lumotlar to'g'risida»gi Qonuniga muvofiq sizdan ma'lumotlarga ishlov berishga rozilik so'raladi. Shaxsga doir ma'lumotlaringizga ishlov berishga rozilik bersangiz, siz haqingizdagi umumiy foydalanishdagi ma'lumotlar, ya'ni roziligingiz bilan hamma uchun ochiq bo'lgan yoki maxfiylikka rioya etish talablari tatbiq etilmaydigan ma'lumotlar dasturimizda oshkor qilinishi mumkin. Subyektning yozma roziligi bilan, shu jumladan elektron hujjat shaklida, umumiy foydalanishdagi manbalarga uning familiyasi, ismi, otasining ismi, tug'ilgan yili va joyi, manzili, abonent raqami, kasbi haqidagi ma'lumotlar va subyekt ma'lum qilgan boshqa ma'lumotlar kiritilishi mumkin. Siz kiritgan maxfiy ma'lumotlar uchinchi shaxslarga tarqatilmaydi!",
    'uz-cyrl': 'Ўзбекистон Республикасининг 2019 йил 2 июлдаги ЎРҚ-547-сон «Шахсга доир маълумотлар тўғрисида»ги Қонунига мувофиқ сиздан маълумотларга ишлов беришга розилик сўралади. Шахсга доир маълумотларингизга ишлов беришга розилик берсангиз, сиз ҳақингиздаги умумий фойдаланишдаги маълумотлар, яъни розилигингиз билан ҳамма учун очиқ бўлган ёки махфийликка риоя этиш талаблари татбиқ этилмайдиган маълумотлар дастуримизда ошкор қилиниши мумкин. Субъектнинг ёзма розилиги билан, шу жумладан электрон ҳужжат шаклида, умумий фойдаланишдаги манбаларга унинг фамилияси, исми, отасининг исми, туғилган йили ва жойи, манзили, абонент рақами, касби ҳақидаги маълумотлар ва субъект маълум қилган бошқа маълумотлар киритилиши мумкин. Сиз киритган махфий маълумотлар учинчи шахсларга тарқатилмайди!',
    ru: 'В соответствии с Законом Республики Узбекистан «О персональных данных» от 02.07.2019 № ЗРУ-547 у вас запрашивается согласие на обработку данных. Если вы даёте согласие на обработку своих персональных данных, в нашей программе могут быть раскрыты общедоступные сведения о вас, то есть доступные всем с вашего согласия или такие, на которые не распространяются требования о соблюдении конфиденциальности. С письменного согласия субъекта, в том числе в форме электронного документа, в общедоступные источники могут включаться его фамилия, имя, отчество, год и место рождения, адрес, абонентский номер, сведения о профессии и иные сведения, сообщённые субъектом. Введённые вами конфиденциальные сведения не передаются третьим лицам!',
  },
  'apply.consent': {
    uz: "Shaxsga doir ma'lumotlarimga ishlov berilishiga roziman",
    'uz-cyrl': 'Шахсга доир маълумотларимга ишлов берилишига розиман',
    ru: 'Даю согласие на обработку моих персональных данных',
  },
  'apply.consentError': { uz: 'Rozilik kerak', 'uz-cyrl': 'Розилик керак', ru: 'Без согласия заявку отправить нельзя' },
  'apply.send': { uz: 'Arizani yuborish', 'uz-cyrl': 'Аризани юбориш', ru: 'Отправить заявку' },
  'apply.sending': { uz: 'Yuborilmoqda: {n}%', 'uz-cyrl': 'Юборилмоқда: {n}%', ru: 'Отправка: {n}%' },
  'apply.close': { uz: 'Yopish', 'uz-cyrl': 'Ёпиш', ru: 'Закрыть' },

  'apply.newTitle': { uz: 'Arizangiz yuborildi', 'uz-cyrl': 'Аризангиз юборилди', ru: 'Заявка отправлена' },
  'apply.newText': {
    uz: "Uni ko'rib chiqamiz va javobni bot orqali yuboramiz.",
    'uz-cyrl': 'Уни кўриб чиқамиз ва жавобни бот орқали юборамиз.',
    ru: 'Мы рассмотрим её и пришлём ответ в чат с ботом.',
  },
  'apply.approvedTitle': { uz: 'Arizangiz tasdiqlangan', 'uz-cyrl': 'Аризангиз тасдиқланган', ru: 'Заявка одобрена' },
  'apply.approvedText': {
    uz: 'Login va parol bot bilan suhbatda. Saytga {date} gacha kirish mumkin.',
    'uz-cyrl': 'Логин ва парол бот билан суҳбатда. Сайтга {date} гача кириш мумкин.',
    ru: 'Логин и пароль в чате с ботом. Войти на сайт можно до {date}.',
  },
  'apply.testedTitle': { uz: 'Siz testni topshirdingiz', 'uz-cyrl': 'Сиз тестни топширдингиз', ru: 'Вы прошли тест' },
  'apply.testedText': {
    uz: 'Natija bizda. Yangi arizani {date} dan keyin yuborish mumkin.',
    'uz-cyrl': 'Натижа бизда. Янги аризани {date} дан кейин юбориш мумкин.',
    ru: 'Результат у нас. Новую заявку можно отправить после {date}.',
  },
  'apply.refusedText': {
    uz: 'Oldingi arizangiz tasdiqlanmadi. {date} dan boshlab yana ariza berishingiz mumkin.',
    'uz-cyrl': 'Олдинги аризангиз тасдиқланмади. {date} дан бошлаб яна ариза беришингиз мумкин.',
    ru: 'Ваша прошлая заявка не одобрена. Подать её снова можно с {date}.',
  },
  'apply.outsideTitle': { uz: 'Formani Telegram orqali oching', 'uz-cyrl': 'Формани Telegram орқали очинг', ru: 'Откройте форму через Telegram' },
  'apply.outsideText': {
    uz: "Ariza Telegram-bot orqali beriladi: botga yozing va tilni tanlang.",
    'uz-cyrl': 'Ариза Telegram-бот орқали берилади: ботга ёзинг ва тилни танланг.',
    ru: 'Заявка подаётся через бота в Telegram: напишите ему и выберите язык.',
  },
  'apply.expired': {
    uz: "Forma uzoq vaqt ochiq turdi. Uni yoping va botdan qayta oching.",
    'uz-cyrl': 'Форма узоқ вақт очиқ турди. Уни ёпинг ва ботдан қайта очинг.',
    ru: 'Форма была открыта слишком долго. Закройте её и откройте снова из чата с ботом.',
  },
  'apply.error.not_now': {
    uz: "Bu JShShIR bo'yicha hozir ariza qabul qilib bo'lmaydi. Raqamni tekshiring.",
    'uz-cyrl': 'Бу ЖШШИР бўйича ҳозир ариза қабул қилиб бўлмайди. Рақамни текширинг.',
    ru: 'Заявку с этим ПИНФЛ сейчас принять нельзя. Проверьте номер.',
  },
  'apply.error.too_many_tries': {
    uz: "Urinishlar ko'p bo'ldi. Bir soatdan keyin qayta yuboring.",
    'uz-cyrl': 'Уринишлар кўп бўлди. Бир соатдан кейин қайта юборинг.',
    ru: 'Слишком много попыток. Отправьте снова через час.',
  },
  'apply.error.busy': {
    uz: "Hozir arizalar juda ko'p. Bir soatdan keyin qayta yuboring.",
    'uz-cyrl': 'Ҳозир аризалар жуда кўп. Бир соатдан кейин қайта юборинг.',
    ru: 'Сейчас слишком много заявок. Отправьте снова через час.',
  },
  'apply.error.failed': {
    uz: "Ariza yuborilmadi. Internetni tekshiring va qayta yuboring.",
    'uz-cyrl': 'Ариза юборилмади. Интернетни текширинг ва қайта юборинг.',
    ru: 'Заявка не отправлена. Проверьте интернет и отправьте снова.',
  },

  // ---- The recruiters' list ----
  'hiring.title': { uz: 'Arizalar', 'uz-cyrl': 'Аризалар', ru: 'Заявки' },
  'hiring.lead': {
    uz: 'Telegram-bot orqali yuborilgan ishga arizalar. Qarordan 6 oy keyin ular rezyume bilan birga o\'chiriladi.',
    'uz-cyrl': 'Telegram-бот орқали юборилган ишга аризалар. Қарордан 6 ой кейин улар резюме билан бирга ўчирилади.',
    ru: 'Заявки на работу из бота в Telegram. Через 6 месяцев после решения они удаляются вместе с резюме.',
  },
  'hiring.state.new': { uz: 'Yangi', 'uz-cyrl': 'Янги', ru: 'Новая' },
  'hiring.state.approved': { uz: 'Tasdiqlangan', 'uz-cyrl': 'Тасдиқланган', ru: 'Одобрена' },
  'hiring.state.refused': { uz: 'Rad etilgan', 'uz-cyrl': 'Рад этилган', ru: 'Отказано' },
  'hiring.filter.new': { uz: 'Yangi', 'uz-cyrl': 'Янги', ru: 'Новые' },
  'hiring.filter.approved': { uz: 'Tasdiqlangan', 'uz-cyrl': 'Тасдиқланган', ru: 'Одобренные' },
  'hiring.filter.refused': { uz: 'Rad etilgan', 'uz-cyrl': 'Рад этилган', ru: 'Отказ' },
  'hiring.filter.all': { uz: 'Hammasi', 'uz-cyrl': 'Ҳаммаси', ru: 'Все' },
  'hiring.filterLabel': { uz: "Holat bo'yicha", 'uz-cyrl': 'Ҳолат бўйича', ru: 'По состоянию' },
  'hiring.search': { uz: 'Ism yoki JShShIR', 'uz-cyrl': 'Исм ёки ЖШШИР', ru: 'Имя или ПИНФЛ' },
  'hiring.emptyNew': { uz: "Yangi arizalar yo'q", 'uz-cyrl': 'Янги аризалар йўқ', ru: 'Новых заявок нет' },
  'hiring.empty': { uz: "Arizalar yo'q", 'uz-cyrl': 'Аризалар йўқ', ru: 'Заявок нет' },
  'hiring.noTest': { uz: "Hali test yo'q", 'uz-cyrl': 'Ҳали тест йўқ', ru: 'Теста ещё нет' },
  'hiring.notDelivered': { uz: 'Xabar yetkazilmadi', 'uz-cyrl': 'Хабар етказилмади', ru: 'Сообщение не доставлено' },
  'hiring.pageOf': { uz: '{page} / {pages} sahifa', 'uz-cyrl': '{page} / {pages} саҳифа', ru: 'Страница {page} из {pages}' },
  'hiring.previous': { uz: 'Oldingi', 'uz-cyrl': 'Олдинги', ru: 'Назад' },
  'hiring.next': { uz: 'Keyingi', 'uz-cyrl': 'Кейинги', ru: 'Дальше' },

  // ---- One application ----
  'hiring.received': { uz: 'Yuborilgan', 'uz-cyrl': 'Юборилган', ru: 'Отправлена' },
  'hiring.telegram': { uz: 'Telegramda', 'uz-cyrl': 'Telegramда', ru: 'В Telegram' },
  'hiring.language': { uz: 'Til', 'uz-cyrl': 'Тил', ru: 'Язык' },
  'hiring.cv': { uz: 'Rezyume', 'uz-cyrl': 'Резюме', ru: 'Резюме' },
  'hiring.cvDownload': { uz: 'Yuklab olish ({kind}, {size})', 'uz-cyrl': 'Юклаб олиш ({kind}, {size})', ru: 'Скачать ({kind}, {size})' },
  'hiring.cvMissing': { uz: "Fayl topilmadi", 'uz-cyrl': 'Файл топилмади', ru: 'Файл не найден' },
  'hiring.cvFailed': { uz: "Yuklab bo'lmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Юклаб бўлмади. Қайта уриниб кўринг.', ru: 'Не удалось скачать. Попробуйте ещё раз.' },
  'hiring.earlier': { uz: 'Oldingi arizalari', 'uz-cyrl': 'Олдинги аризалари', ru: 'Прошлые заявки' },
  'hiring.decision': { uz: 'Qaror', 'uz-cyrl': 'Қарор', ru: 'Решение' },
  'hiring.decisionHint': {
    uz: "Tasdiqlansa, nomzodga akkaunt ochiladi, login va parol unga Telegramda yuboriladi.",
    'uz-cyrl': 'Тасдиқланса, номзодга аккаунт очилади, логин ва парол унга Telegramда юборилади.',
    ru: 'При одобрении откроется аккаунт кандидата, логин и пароль уйдут ему в Telegram.',
  },
  'hiring.approve': { uz: 'Tasdiqlash', 'uz-cyrl': 'Тасдиқлаш', ru: 'Одобрить' },
  'hiring.refuse': { uz: 'Rad etish', 'uz-cyrl': 'Рад этиш', ru: 'Отказать' },
  'hiring.approveTitle': { uz: 'Arizani tasdiqlash', 'uz-cyrl': 'Аризани тасдиқлаш', ru: 'Одобрить заявку' },
  'hiring.refuseTitle': { uz: 'Ariza rad etilsinmi?', 'uz-cyrl': 'Ариза рад этилсинми?', ru: 'Отказать по заявке?' },
  'hiring.refuseText': {
    uz: "{name}ga Telegramda rad javobi yuboriladi. U 30 kundan keyin yana ariza berishi mumkin. Qarorni qaytarib bo'lmaydi.",
    'uz-cyrl': '{name}га Telegramда рад жавоби юборилади. У 30 кундан кейин яна ариза бериши мумкин. Қарорни қайтариб бўлмайди.',
    ru: '{name}: в Telegram уйдёт отказ. Подать заявку снова можно будет через 30 дней. Отменить решение нельзя.',
  },
  'hiring.isEmployee': {
    uz: "Bu JShShIR xodimga tegishli. Arizani tasdiqlab bo'lmaydi.",
    'uz-cyrl': 'Бу ЖШШИР ходимга тегишли. Аризани тасдиқлаб бўлмайди.',
    ru: 'Этот ПИНФЛ принадлежит сотруднику. Одобрить заявку нельзя.',
  },
  'hiring.accessAlreadyOpen': {
    uz: "Bu nomzodga kirish allaqachon ochilgan. Tasdiqlash uchun muddat tugashini kuting yoki uni xodimlar sahifasida yoping.",
    'uz-cyrl': 'Бу номзодга кириш аллақачон очилган. Тасдиқлаш учун муддат тугашини кутинг ёки уни ходимлар саҳифасида ёпинг.',
    ru: 'Доступ этому кандидату уже открыт. Чтобы одобрить заявку, дождитесь его конца или закройте его на странице сотрудников.',
  },
  'hiring.decidedBy': { uz: '{name}, {date}', 'uz-cyrl': '{name}, {date}', ru: '{name}, {date}' },
  'hiring.accessUntil': { uz: 'Kirish muddati', 'uz-cyrl': 'Кириш муддати', ru: 'Доступ до' },
  'hiring.accessOver': { uz: 'tugagan', 'uz-cyrl': 'тугаган', ru: 'закончился' },
  'hiring.accessClosedEarly': { uz: 'muddatidan oldin yopilgan', 'uz-cyrl': 'муддатидан олдин ёпилган', ru: 'закрыт раньше срока' },
  'hiring.message': { uz: 'Telegramdagi xabar', 'uz-cyrl': 'Telegramдаги хабар', ru: 'Сообщение в Telegram' },
  'hiring.message.sending': { uz: 'Yuborilmoqda', 'uz-cyrl': 'Юборилмоқда', ru: 'Отправляется' },
  'hiring.message.sent': { uz: 'Yuborilgan', 'uz-cyrl': 'Юборилган', ru: 'Отправлено' },
  'hiring.message.blocked': {
    uz: 'Yetkazilmadi: nomzod bot bilan suhbatni yopgan',
    'uz-cyrl': 'Етказилмади: номзод бот билан суҳбатни ёпган',
    ru: 'Не доставлено: человек закрыл чат с ботом',
  },
  'hiring.message.failed': { uz: 'Yetkazilmadi', 'uz-cyrl': 'Етказилмади', ru: 'Не доставлено' },
  'hiring.sendAgain': { uz: 'Qayta yuborish', 'uz-cyrl': 'Қайта юбориш', ru: 'Отправить ещё раз' },
  'hiring.sendAgainHint': {
    uz: 'Yangi parol yaratiladi, eskisi ishlamaydi.',
    'uz-cyrl': 'Янги парол яратилади, эскиси ишламайди.',
    ru: 'Создаётся новый пароль, старый перестаёт работать.',
  },
  'hiring.results': { uz: 'Test natijalari', 'uz-cyrl': 'Тест натижалари', ru: 'Результаты тестов' },
  'hiring.resultsEmpty': { uz: 'Nomzod hali test topshirmagan.', 'uz-cyrl': 'Номзод ҳали тест топширмаган.', ru: 'Кандидат ещё не проходил тест.' },
  'hiring.running': { uz: 'Test davom etmoqda', 'uz-cyrl': 'Тест давом этмоқда', ru: 'Тест идёт' },
  'hiring.passed': { uz: "O'tdi", 'uz-cyrl': 'Ўтди', ru: 'Сдан' },
  'hiring.notPassed': { uz: "O'tmadi", 'uz-cyrl': 'Ўтмади', ru: 'Не сдан' },
  'hiring.error.decided': {
    uz: "Bu ariza bo'yicha boshqa odam qaror qilgan.",
    'uz-cyrl': 'Бу ариза бўйича бошқа одам қарор қилган.',
    ru: 'По этой заявке уже решил другой человек.',
  },
  'hiring.error.being_sent': { uz: 'Xabar hozir yuborilmoqda.', 'uz-cyrl': 'Хабар ҳозир юборилмоқда.', ru: 'Сообщение как раз отправляется.' },
  'hiring.error.access_over': { uz: 'Kirish muddati tugagan.', 'uz-cyrl': 'Кириш муддати тугаган.', ru: 'Доступ уже закончился.' },
  'hiring.error.failed': { uz: "Bajarilmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Бажарилмади. Қайта уриниб кўринг.', ru: 'Не получилось. Попробуйте ещё раз.' },
};

export default strings;

// Reviews of the platform: the form for everybody and the moderators' list.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'nav.feedback': { uz: 'Fikr bildirish', 'uz-cyrl': 'Фикр билдириш', ru: 'Оставить отзыв' },
  'nav.reviews': { uz: 'Fikrlar', 'uz-cyrl': 'Фикрлар', ru: 'Отзывы' },

  'feedback.good': { uz: 'Yaxshi', 'uz-cyrl': 'Яхши', ru: 'Хорошо' },
  'feedback.bad': { uz: 'Yomon', 'uz-cyrl': 'Ёмон', ru: 'Плохо' },

  // ---- Writing one ----
  'feedback.title': { uz: 'Platforma haqida fikringiz', 'uz-cyrl': 'Платформа ҳақида фикрингиз', ru: 'Ваш отзыв о платформе' },
  // Not anonymous, unlike the surveys: this must be said (apps/feedback in the backend)
  'feedback.named': {
    uz: "Fikringizni moderatorlar o'qiydi va ismingizni ko'radi.",
    'uz-cyrl': 'Фикрингизни модераторлар ўқийди ва исмингизни кўради.',
    ru: 'Отзыв прочитают модераторы, они увидят ваше имя.',
  },
  'feedback.question': { uz: 'Platforma sizga qanday?', 'uz-cyrl': 'Платформа сизга қандай?', ru: 'Как вам платформа?' },
  'feedback.textGood': { uz: 'Nima yoqdi? (ixtiyoriy)', 'uz-cyrl': 'Нима ёқди? (ихтиёрий)', ru: 'Что понравилось? (необязательно)' },
  'feedback.textBad': { uz: 'Nima yoqmadi yoki ishlamadi?', 'uz-cyrl': 'Нима ёқмади ёки ишламади?', ru: 'Что не понравилось или не работает?' },
  'feedback.chooseKind': { uz: 'Yaxshi yoki yomonni tanlang.', 'uz-cyrl': 'Яхши ёки ёмонни танланг.', ru: 'Выберите: хорошо или плохо.' },
  'feedback.textNeeded': {
    uz: 'Nima yomonligini yozing, aks holda uni tuzatib bo\'lmaydi.',
    'uz-cyrl': 'Нима ёмонлигини ёзинг, акс ҳолда уни тузатиб бўлмайди.',
    ru: 'Напишите, что плохо, иначе это не исправить.',
  },
  'feedback.send': { uz: 'Yuborish', 'uz-cyrl': 'Юбориш', ru: 'Отправить' },
  'feedback.sending': { uz: 'Yuborilmoqda...', 'uz-cyrl': 'Юборилмоқда...', ru: 'Отправляется...' },
  'feedback.left': { uz: 'Yana yuborish mumkin: {n}', 'uz-cyrl': 'Яна юбориш мумкин: {n}', ru: 'Можно отправить ещё: {n}' },
  'feedback.limit': {
    uz: '24 soatda 3 tagacha fikr yuborish mumkin. Keyingisini {time} dan yuborasiz.',
    'uz-cyrl': '24 соатда 3 тагача фикр юбориш мумкин. Кейингисини {time} дан юборасиз.',
    ru: 'За 24 часа можно отправить до 3 отзывов. Следующий — с {time}.',
  },
  'feedback.readOnly': {
    uz: "Hisobingiz faqat ko'rish uchun: fikr yuborib bo'lmaydi.",
    'uz-cyrl': 'Ҳисобингиз фақат кўриш учун: фикр юбориб бўлмайди.',
    ru: 'Ваша учётная запись только для просмотра: отправить отзыв нельзя.',
  },
  'feedback.failed': {
    uz: "Fikr yuborilmadi. Matn shu sahifada turibdi, qayta urinib ko'ring.",
    'uz-cyrl': 'Фикр юборилмади. Матн шу саҳифада турибди, қайта уриниб кўринг.',
    ru: 'Отзыв не отправлен. Текст остался на странице, попробуйте ещё раз.',
  },
  'feedback.thanks': { uz: 'Rahmat, fikringiz yuborildi', 'uz-cyrl': 'Раҳмат, фикрингиз юборилди', ru: 'Спасибо, отзыв отправлен' },
  'feedback.another': { uz: 'Yana yozish', 'uz-cyrl': 'Яна ёзиш', ru: 'Написать ещё' },

  // ---- The moderators' list ----
  'feedback.listTitle': { uz: 'Platforma haqida fikrlar', 'uz-cyrl': 'Платформа ҳақида фикрлар', ru: 'Отзывы о платформе' },
  'feedback.listLead': {
    uz: "Xodimlar va kandidatlar yozgan fikrlar. O'qiganingizni belgilab qo'ying, shunda boshqalar ham ko'radi.",
    'uz-cyrl': 'Ходимлар ва кандидатлар ёзган фикрлар. Ўқиганингизни белгилаб қўйинг, шунда бошқалар ҳам кўради.',
    ru: 'Отзывы сотрудников и кандидатов. Отмечайте прочитанные, чтобы это видели и другие модераторы.',
  },
  'feedback.stateLabel': { uz: 'Holati', 'uz-cyrl': 'Ҳолати', ru: 'Состояние' },
  'feedback.state.new': { uz: 'Yangi', 'uz-cyrl': 'Янги', ru: 'Новые' },
  'feedback.state.reviewed': { uz: "Ko'rib chiqilgan", 'uz-cyrl': 'Кўриб чиқилган', ru: 'Просмотренные' },
  'feedback.all': { uz: 'Hammasi', 'uz-cyrl': 'Ҳаммаси', ru: 'Все' },
  'feedback.kindLabel': { uz: 'Fikr turi', 'uz-cyrl': 'Фикр тури', ru: 'Вид отзыва' },
  'feedback.candidate': { uz: 'Kandidat', 'uz-cyrl': 'Кандидат', ru: 'Кандидат' },
  'feedback.noText': { uz: 'Matnsiz', 'uz-cyrl': 'Матнсиз', ru: 'Без текста' },
  'feedback.markReviewed': { uz: "Ko'rib chiqildi", 'uz-cyrl': 'Кўриб чиқилди', ru: 'Просмотрено' },
  'feedback.reviewedBy': { uz: "Ko'rib chiqdi: {name}, {date}", 'uz-cyrl': 'Кўриб чиқди: {name}, {date}', ru: 'Просмотрено: {name}, {date}' },
  'feedback.reviewedOn': { uz: "Ko'rib chiqilgan: {date}", 'uz-cyrl': 'Кўриб чиқилган: {date}', ru: 'Просмотрено: {date}' },
  'feedback.markFailed': { uz: "Belgilab bo'lmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Белгилаб бўлмади. Қайта уриниб кўринг.', ru: 'Не удалось отметить. Попробуйте ещё раз.' },
  'feedback.emptyNew': { uz: "Yangi fikrlar yo'q", 'uz-cyrl': 'Янги фикрлар йўқ', ru: 'Новых отзывов нет' },
  'feedback.empty': { uz: "Bunday fikrlar yo'q", 'uz-cyrl': 'Бундай фикрлар йўқ', ru: 'Таких отзывов нет' },
  'feedback.newCount': { uz: 'Yangi fikrlar: {n}', 'uz-cyrl': 'Янги фикрлар: {n}', ru: 'Новых отзывов: {n}' },
};

export default strings;

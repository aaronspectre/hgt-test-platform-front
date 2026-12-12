// Strings of the anonymous surveys: the employee's page and the moderators' results.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'nav.polls': { uz: "So'rovnomalar", 'uz-cyrl': 'Сўровномалар', ru: 'Опросы' },

  // ---- On the home page ----
  'polls.invite': { uz: "Anonim so'rovnoma", 'uz-cyrl': 'Аноним сўровнома', ru: 'Анонимный опрос' },
  'polls.questions': { uz: 'Savollar: {n}', 'uz-cyrl': 'Саволлар: {n}', ru: 'Вопросов: {n}' },
  'polls.until': { uz: '{date} gacha', 'uz-cyrl': '{date} гача', ru: 'До {date}' },
  'polls.open': { uz: 'Javob berish', 'uz-cyrl': 'Жавоб бериш', ru: 'Ответить' },

  // ---- Answering ----
  // Promise no more than the server keeps: somebody with direct access to the database could
  // still try to match rows (apps/polls/models.py in the backend)
  'polls.privacyTitle': {
    uz: 'Javoblaringiz ismingizsiz saqlanadi',
    'uz-cyrl': 'Жавобларингиз исмингизсиз сақланади',
    ru: 'Ваши ответы хранятся без имени',
  },
  'polls.privacyCounts': {
    uz: "Moderatorlar har bir filialda nechta odam javob berganini ko'radi, ismlarni ko'rmaydi.",
    'uz-cyrl': 'Модераторлар ҳар бир филиалда нечта одам жавоб берганини кўради, исмларни кўрмайди.',
    ru: 'Модераторы видят, сколько человек ответило в каждом филиале, но не видят имён.',
  },
  'polls.privacyBranch': {
    uz: "Javoblar bilan birga filialingiz saqlanadi. 5 tadan kam odam javob bergan filial javoblari alohida ko'rsatilmaydi.",
    'uz-cyrl': 'Жавоблар билан бирга филиалингиз сақланади. 5 тадан кам одам жавоб берган филиал жавоблари алоҳида кўрсатилмайди.',
    ru: 'Вместе с ответами хранится ваш филиал. Ответы филиала, где ответило меньше 5 человек, отдельно не показываются.',
  },
  'polls.privacyFinal': {
    uz: "Yuborilgandan keyin javoblarni ko'rib ham, o'zgartirib ham bo'lmaydi.",
    'uz-cyrl': 'Юборилгандан кейин жавобларни кўриб ҳам, ўзгартириб ҳам бўлмайди.',
    ru: 'После отправки ответы нельзя ни посмотреть, ни изменить.',
  },
  'polls.optional': { uz: 'ixtiyoriy', 'uz-cyrl': 'ихтиёрий', ru: 'необязательно' },
  'polls.several': { uz: 'bir nechta javob mumkin', 'uz-cyrl': 'бир нечта жавоб мумкин', ru: 'можно выбрать несколько' },
  'polls.scaleLow': { uz: '1: yomon', 'uz-cyrl': '1: ёмон', ru: '1: плохо' },
  'polls.scaleHigh': { uz: '5: yaxshi', 'uz-cyrl': '5: яхши', ru: '5: хорошо' },
  'polls.textHint': {
    uz: "Agar ismingiz bilinmasin desangiz, matnda o'zingizni tanitadigan narsalarni yozmang.",
    'uz-cyrl': 'Агар исмингиз билинмасин десангиз, матнда ўзингизни танитадиган нарсаларни ёзманг.',
    ru: 'Чтобы вас не узнали, не пишите в тексте того, что на вас указывает.',
  },
  'polls.send': { uz: 'Javoblarni yuborish', 'uz-cyrl': 'Жавобларни юбориш', ru: 'Отправить ответы' },
  'polls.sending': { uz: 'Yuborilmoqda...', 'uz-cyrl': 'Юборилмоқда...', ru: 'Отправляется...' },
  'polls.answerThis': { uz: 'Bu savolga javob bering', 'uz-cyrl': 'Бу саволга жавоб беринг', ru: 'Ответьте на этот вопрос' },
  'polls.missing': {
    uz: "Javob berilmagan savollar bor: {n}",
    'uz-cyrl': 'Жавоб берилмаган саволлар бор: {n}',
    ru: 'Вопросов без ответа: {n}',
  },
  'polls.sendFailed': {
    uz: "Javoblar yuborilmadi. Ular shu sahifada turibdi, qayta urinib ko'ring.",
    'uz-cyrl': 'Жавоблар юборилмади. Улар шу саҳифада турибди, қайта уриниб кўринг.',
    ru: 'Ответы не отправлены. Они остались на этой странице, попробуйте ещё раз.',
  },
  'polls.thanksTitle': { uz: 'Rahmat, javoblaringiz qabul qilindi', 'uz-cyrl': 'Раҳмат, жавобларингиз қабул қилинди', ru: 'Спасибо, ваши ответы приняты' },
  'polls.alreadyTitle': { uz: "Siz bu so'rovnomaga javob bergansiz", 'uz-cyrl': 'Сиз бу сўровномага жавоб бергансиз', ru: 'Вы уже ответили на этот опрос' },
  'polls.goneTitle': { uz: "So'rovnoma yopilgan yoki siz uchun emas", 'uz-cyrl': 'Сўровнома ёпилган ёки сиз учун эмас', ru: 'Опрос закрыт или не предназначен для вас' },
  'polls.home': { uz: 'Bosh sahifaga', 'uz-cyrl': 'Бош саҳифага', ru: 'На главную' },

  // ---- Moderators ----
  'polls.mod.title': { uz: "Anonim so'rovnomalar", 'uz-cyrl': 'Аноним сўровномалар', ru: 'Анонимные опросы' },
  'polls.mod.lead': {
    uz: "So'rovnomalar admin panelda yaratiladi. Natijalar so'rovnoma yopilgandan keyin ko'rinadi.",
    'uz-cyrl': 'Сўровномалар админ панелда яратилади. Натижалар сўровнома ёпилгандан кейин кўринади.',
    ru: 'Опросы создаются в админке. Результаты видны после закрытия опроса.',
  },
  'polls.mod.empty': { uz: "Hali so'rovnoma yo'q", 'uz-cyrl': 'Ҳали сўровнома йўқ', ru: 'Опросов пока нет' },
  'polls.mod.status.planned': { uz: 'Hali ochilmagan', 'uz-cyrl': 'Ҳали очилмаган', ru: 'Ещё не открыт' },
  'polls.mod.status.open': { uz: 'Ochiq', 'uz-cyrl': 'Очиқ', ru: 'Открыт' },
  'polls.mod.status.closed': { uz: 'Yopilgan', 'uz-cyrl': 'Ёпилган', ru: 'Закрыт' },
  'polls.mod.answeredOf': {
    uz: 'Javob berdi: {people} kishidan {answered} tasi',
    'uz-cyrl': 'Жавоб берди: {people} кишидан {answered} таси',
    ru: 'Ответили: {answered} из {people}',
  },
  'polls.mod.participation': { uz: 'Qatnashish', 'uz-cyrl': 'Қатнашиш', ru: 'Участие' },
  'polls.mod.branch': { uz: 'Filial', 'uz-cyrl': 'Филиал', ru: 'Филиал' },
  'polls.mod.answered': { uz: 'Javob berdi', 'uz-cyrl': 'Жавоб берди', ru: 'Ответили' },
  'polls.mod.people': { uz: 'Jami', 'uz-cyrl': 'Жами', ru: 'Всего' },
  'polls.mod.otherBranches': { uz: 'Boshqa filiallar', 'uz-cyrl': 'Бошқа филиаллар', ru: 'Другие филиалы' },
  'polls.mod.noBranch': { uz: "Filiali noma'lum", 'uz-cyrl': 'Филиали номаълум', ru: 'Филиал неизвестен' },
  'polls.mod.waitTitle': { uz: "Natijalar {date} dan keyin ko'rinadi", 'uz-cyrl': 'Натижалар {date} дан кейин кўринади', ru: 'Результаты появятся после {date}' },
  'polls.mod.waitText': {
    uz: "So'rovnoma ochiq paytida natijalarni ko'rsatish kim nima deb javob berganini bildirib qo'yishi mumkin edi.",
    'uz-cyrl': 'Сўровнома очиқ пайтида натижаларни кўрсатиш ким нима деб жавоб берганини билдириб қўйиши мумкин эди.',
    ru: 'Если показывать их, пока опрос открыт, можно было бы понять, кто что ответил.',
  },
  'polls.mod.tooFewTitle': { uz: 'Javoblar juda kam', 'uz-cyrl': 'Жавоблар жуда кам', ru: 'Слишком мало ответов' },
  'polls.mod.tooFewText': {
    uz: "5 tadan kam odam javob berdi, shuning uchun javoblar ko'rsatilmaydi.",
    'uz-cyrl': '5 тадан кам одам жавоб берди, шунинг учун жавоблар кўрсатилмайди.',
    ru: 'Ответило меньше 5 человек, поэтому ответы не показываются.',
  },
  'polls.mod.answers': { uz: 'Javoblar: {n}', 'uz-cyrl': 'Жавоблар: {n}', ru: 'Ответов: {n}' },
  'polls.mod.average': { uz: "O'rtacha baho", 'uz-cyrl': 'Ўртача баҳо', ru: 'Средняя оценка' },
  'polls.mod.option': { uz: 'Variant', 'uz-cyrl': 'Вариант', ru: 'Вариант' },
  'polls.mod.byBranch': { uz: "Filiallar bo'yicha", 'uz-cyrl': 'Филиаллар бўйича', ru: 'По филиалам' },
  'polls.mod.noTexts': { uz: 'Hech kim yozmagan', 'uz-cyrl': 'Ҳеч ким ёзмаган', ru: 'Никто ничего не написал' },
  'polls.mod.severalNote': {
    uz: "Bir nechta variant tanlash mumkin edi, shuning uchun yig'indi 100% dan oshishi mumkin.",
    'uz-cyrl': 'Бир нечта вариант танлаш мумкин эди, шунинг учун йиғинди 100% дан ошиши мумкин.',
    ru: 'Можно было выбрать несколько вариантов, поэтому сумма может быть больше 100%.',
  },
  'polls.mod.download': { uz: 'Excelga yuklash', 'uz-cyrl': 'Excelга юклаш', ru: 'Скачать в Excel' },
  'polls.mod.downloadFailed': { uz: "Faylni yuklab bo'lmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Файлни юклаб бўлмади. Қайта уриниб кўринг.', ru: 'Не удалось скачать файл. Попробуйте ещё раз.' },
};

export default strings;

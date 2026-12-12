// How a test is put together and scored, on the rules page (components/HowTestsWork.tsx).
// The rules themselves are the server's: apps/surveys/question_query.py, Answer.judge and
// SurveySession.result in the backend; its admin has the full version for staff.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'howto.chosen.title': { uz: 'Savollar qanday tanlanadi', 'uz-cyrl': 'Саволлар қандай танланади', ru: 'Как подбираются вопросы' },
  'howto.random': { uz: 'Tasodifiy', 'uz-cyrl': 'Тасодифий', ru: 'Случайно' },
  'howto.randomText': {
    uz: "Savollar testning savollar bazasidan tasodifiy olinadi, shuning uchun har kimda o'z to'plami bo'ladi. Test boshlangach, to'plam o'zgarmaydi.",
    'uz-cyrl': 'Саволлар тестнинг саволлар базасидан тасодифий олинади, шунинг учун ҳар кимда ўз тўплами бўлади. Тест бошлангач, тўплам ўзгармайди.',
    ru: 'Вопросы выбираются из банка теста случайно, поэтому набор у каждого свой. После начала теста он не меняется.',
  },
  'howto.domain': { uz: "Faoliyat sohangiz bo'yicha", 'uz-cyrl': 'Фаолият соҳангиз бўйича', ru: 'По вашей сфере работы' },
  'howto.domainText': {
    uz: "Tabiiy gaz, suyultirilgan gaz yoki ikkalasi bo'yicha savollar va hamma uchun umumiy savollar tushadi.",
    'uz-cyrl': 'Табиий газ, суюлтирилган газ ёки иккаласи бўйича саволлар ва ҳамма учун умумий саволлар тушади.',
    ru: 'Попадаются вопросы по природному газу, сжиженному газу или по обоим и вопросы, общие для всех.',
  },
  'howto.categories': { uz: "Kategoriyalar bo'yicha", 'uz-cyrl': 'Категориялар бўйича', ru: 'По категориям' },
  'howto.categoriesText': {
    uz: "Testda kategoriyalar belgilangan bo'lsa, har biridan belgilangan ulushda savol olinadi. Ulushlar quyida, testning o'zida ko'rsatilgan.",
    'uz-cyrl': 'Тестда категориялар белгиланган бўлса, ҳар биридан белгиланган улушда савол олинади. Улушлар қуйида, тестнинг ўзида кўрсатилган.',
    ru: 'Если в тесте заданы категории, из каждой берётся своя доля вопросов. Доли указаны ниже, у самого теста.',
  },
  'howto.level': { uz: "Darajangiz bo'yicha", 'uz-cyrl': 'Даражангиз бўйича', ru: 'По вашему уровню' },
  'howto.levelText': {
    uz: "Savollar soni darajangizga bog'liq bo'lishi mumkin. Katta mutaxassislarga qiyinroq savollar ko'proq tushadi.",
    'uz-cyrl': 'Саволлар сони даражангизга боғлиқ бўлиши мумкин. Катта мутахассисларга қийинроқ саволлар кўпроқ тушади.',
    ru: 'От уровня может зависеть число вопросов. Старшим специалистам чаще попадаются сложные вопросы.',
  },

  'howto.scored.title': { uz: 'Natija qanday hisoblanadi', 'uz-cyrl': 'Натижа қандай ҳисобланади', ru: 'Как считается результат' },
  'howto.single': { uz: "Bitta to'g'ri javob", 'uz-cyrl': 'Битта тўғри жавоб', ru: 'Один верный ответ' },
  'howto.singleText': {
    uz: "To'g'ri javob savolning hamma balini beradi, noto'g'ri javob esa 0 ball.",
    'uz-cyrl': 'Тўғри жавоб саволнинг ҳамма балини беради, нотўғри жавоб эса 0 балл.',
    ru: 'Верный ответ даёт все баллы вопроса, неверный — 0.',
  },
  'howto.multiple': { uz: "Bir nechta to'g'ri javob", 'uz-cyrl': 'Бир нечта тўғри жавоб', ru: 'Несколько верных ответов' },
  'howto.multipleText': {
    uz: "Ball to'g'ri javoblar orasida teng bo'linadi. Har bir to'g'ri tanlov o'z ulushini qo'shadi, har bir noto'g'ri tanlov bitta ulushni ayiradi, lekin 0 dan past tushmaydi.",
    'uz-cyrl': 'Балл тўғри жавоблар орасида тенг бўлинади. Ҳар бир тўғри танлов ўз улушини қўшади, ҳар бир нотўғри танлов битта улушни айиради, лекин 0 дан паст тушмайди.',
    ru: 'Баллы делятся поровну между верными ответами. Каждый верный выбор добавляет свою долю, каждый неверный отнимает одну, но не ниже 0.',
  },
  'howto.example': {
    uz: "Misol: savol 1 ball, 2 ta to'g'ri javobi bor",
    'uz-cyrl': 'Мисол: савол 1 балл, 2 та тўғри жавоби бор',
    ru: 'Пример: вопрос на 1 балл, верных ответов 2',
  },
  'howto.example.both': { uz: "Ikkala to'g'ri javob", 'uz-cyrl': 'Иккала тўғри жавоб', ru: 'Оба верных' },
  'howto.example.one': { uz: "Bitta to'g'ri javob", 'uz-cyrl': 'Битта тўғри жавоб', ru: 'Один верный' },
  'howto.example.bothAndWrong': { uz: "Ikkala to'g'ri va bitta noto'g'ri", 'uz-cyrl': 'Иккала тўғри ва битта нотўғри', ru: 'Оба верных и один неверный' },
  'howto.example.oneAndWrong': { uz: "Bitta to'g'ri va bitta noto'g'ri", 'uz-cyrl': 'Битта тўғри ва битта нотўғри', ru: 'Один верный и один неверный' },
  'howto.empty': { uz: "Javobsiz savol", 'uz-cyrl': 'Жавобсиз савол', ru: 'Вопрос без ответа' },
  'howto.emptyText': { uz: '0 ball.', 'uz-cyrl': '0 балл.', ru: '0 баллов.' },
  'howto.result': { uz: 'Yakuniy foiz', 'uz-cyrl': 'Якуний фоиз', ru: 'Итоговый процент' },
  'howto.resultText': {
    uz: "To'plangan ball ÷ testning hamma bali × 100. Masalan, 10 balldan 7 ball — 70%. Foiz o'tish balidan past bo'lmasa, test topshirilgan hisoblanadi.",
    'uz-cyrl': 'Тўпланган балл ÷ тестнинг ҳамма бали × 100. Масалан, 10 баллдан 7 балл — 70%. Фоиз ўтиш балидан паст бўлмаса, тест топширилган ҳисобланади.',
    ru: 'Набранные баллы ÷ все баллы теста × 100. Например, 7 баллов из 10 — это 70%. Тест сдан, если процент не ниже проходного балла.',
  },
  'howto.ending': { uz: "Vaqt tugasa yoki test to'xtatilsa", 'uz-cyrl': 'Вақт тугаса ёки тест тўхтатилса', ru: 'Если вышло время или тест остановлен' },
  'howto.endingText': {
    uz: "Vaqt tugasa, shu paytgacha berilgan javoblar hisoblanadi. Test qoidabuzarlik uchun to'xtatilsa, ball qancha bo'lishidan qat'i nazar topshirilmagan hisoblanadi.",
    'uz-cyrl': 'Вақт тугаса, шу пайтгача берилган жавоблар ҳисобланади. Тест қоидабузарлик учун тўхтатилса, балл қанча бўлишидан қатъи назар топширилмаган ҳисобланади.',
    ru: 'Если вышло время, считаются ответы, данные до этого. Если тест остановлен за нарушения, он не сдан при любом балле.',
  },

  'howto.eachTest': { uz: "Har bir test bo'yicha", 'uz-cyrl': 'Ҳар бир тест бўйича', ru: 'По каждому тесту' },
  'howto.shares': { uz: 'Savollar ulushi', 'uz-cyrl': 'Саволлар улуши', ru: 'Доли вопросов' },
};

export default strings;

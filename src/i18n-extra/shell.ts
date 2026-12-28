// Strings of the app shell: the sidebar, the phone menu.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // Under "LPG Trade" in the logo
  'shell.appName': {
    uz: 'Malaka platformasi',
    'uz-cyrl': 'Малака платформаси',
    ru: 'Квалификационная платформа',
  },
  'shell.moderation': { uz: 'Boshqaruv', 'uz-cyrl': 'Бошқарув', ru: 'Управление' },
  'shell.openMenu': { uz: 'Menyuni ochish', 'uz-cyrl': 'Менюни очиш', ru: 'Открыть меню' },
  'shell.closeMenu': { uz: 'Menyuni yopish', 'uz-cyrl': 'Менюни ёпиш', ru: 'Закрыть меню' },

  // A candidate's access: how long it lasts (owner, 2026-12-11: show it, warn before a test)
  'access.left': { uz: 'Kirish: {time} qoldi', 'uz-cyrl': 'Кириш: {time} қолди', ru: 'Доступ: осталось {time}' },
  'access.until': {
    uz: 'Kirish muddati {date} da tugaydi',
    'uz-cyrl': 'Кириш муддати {date} да тугайди',
    ru: 'Доступ заканчивается {date}',
  },
  // One test for each access (owner, 2026-12-12): the access closes when the test ends
  'access.closed': { uz: 'Kirish yopilgan', 'uz-cyrl': 'Кириш ёпилган', ru: 'Доступ закрыт' },
  'access.oneTest': {
    uz: 'Sizda bitta urinish bor. Test tugashi bilan kirish yopiladi.',
    'uz-cyrl': 'Сизда битта уриниш бор. Тест тугаши билан кириш ёпилади.',
    ru: 'У вас одна попытка. Когда тест закончится, доступ закроется.',
  },
  'access.oneOfTests': {
    uz: 'Bu testlardan faqat bittasini topshirish mumkin.',
    'uz-cyrl': 'Бу тестлардан фақат биттасини топшириш мумкин.',
    ru: 'Из этих тестов можно пройти только один.',
  },
  'access.otherRunning': {
    uz: "Sizda bitta test bor va u allaqachon boshlangan. O'sha testga qayting.",
    'uz-cyrl': 'Сизда битта тест бор ва у аллақачон бошланган. Ўша тестга қайтинг.',
    ru: 'У вас один тест, и он уже идёт. Вернитесь к нему.',
  },
  'access.testDone': {
    uz: "Test yakunlandi, kirish yopildi. Natijani yana 2 daqiqa ko'rish mumkin, keyin tizimdan chiqasiz.",
    'uz-cyrl': 'Тест якунланди, кириш ёпилди. Натижани яна 2 дақиқа кўриш мумкин, кейин тизимдан чиқасиз.',
    ru: 'Тест завершён, доступ закрыт. Результат виден ещё 2 минуты, потом вы выйдете из системы.',
  },
  'access.openCertificate': {
    uz: "Sertifikatni hozir oching va saqlab qo'ying.",
    'uz-cyrl': 'Сертификатни ҳозир очинг ва сақлаб қўйинг.',
    ru: 'Откройте и сохраните сертификат сейчас.',
  },
  'access.days': { uz: '{n} kun', 'uz-cyrl': '{n} кун', ru: '{n} д.' },
  'access.hours': { uz: '{n} soat', 'uz-cyrl': '{n} соат', ru: '{n} ч' },
  'access.minutes': { uz: '{n} daq.', 'uz-cyrl': '{n} дақ.', ru: '{n} мин' },
  'access.endsBeforeTest': {
    uz: "Kirish muddatingiz {time} dan keyin tugaydi. Test {limit} daqiqa davom etmaydi: kirish tugaganda u ham tugaydi va shu paytgacha berilgan javoblar bo'yicha baholanadi.",
    'uz-cyrl': 'Кириш муддатингиз {time} дан кейин тугайди. Тест {limit} дақиқа давом этмайди: кириш тугаганда у ҳам тугайди ва шу пайтгача берилган жавоблар бўйича баҳоланади.',
    ru: 'Ваш доступ закончится через {time}. Тест не продлится {limit} мин: он завершится вместе с доступом и будет оценён по ответам, данным к этому времени.',
  },
};

export default strings;

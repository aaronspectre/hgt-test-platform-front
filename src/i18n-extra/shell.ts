// Strings of the app shell: the sidebar, the phone menu.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'shell.appName': {
    uz: 'Bilimni tekshirish',
    'uz-cyrl': 'Билимни текшириш',
    ru: 'Проверка знаний',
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

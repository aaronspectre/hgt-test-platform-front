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
};

export default strings;

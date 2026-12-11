// Strings added with the redesign of 2026-12-11 (gauges, the test cards, the exam screen).
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // Read out instead of the gauge drawing
  'gauge.label': {
    uz: "Natija: 100 balldan {score}",
    'uz-cyrl': 'Натижа: 100 баллдан {score}',
    ru: 'Результат: {score} из 100',
  },
  'gauge.passMark': { uz: "O'tish bali {mark}", 'uz-cyrl': 'Ўтиш бали {mark}', ru: 'Проходной балл {mark}' },
  'home.testsTaken': { uz: 'Topshirilgan testlar', 'uz-cyrl': 'Топширилган тестлар', ru: 'Пройдено тестов' },
  // The test cards on the selection page
  'select.chosen': { uz: 'Tanlangan', 'uz-cyrl': 'Танланган', ru: 'Выбран' },
  'select.attemptsLeft': { uz: '{used} / {max} urinish', 'uz-cyrl': '{used} / {max} уриниш', ru: 'Попыток: {used} из {max}' },
  // The exam screen
  'exam.questionShort': { uz: 'Savol', 'uz-cyrl': 'Савол', ru: 'Вопрос' },
  // A folder's item count on the guides page; Uzbek has one form, Russian three
  'guides.items.none': { uz: "Hozircha bo'sh", 'uz-cyrl': 'Ҳозирча бўш', ru: 'Пока пусто' },
  'guides.items.one': { uz: '{n} ta material', 'uz-cyrl': '{n} та материал', ru: '{n} материал' },
  'guides.items.few': { uz: '{n} ta material', 'uz-cyrl': '{n} та материал', ru: '{n} материала' },
  'guides.items.many': { uz: '{n} ta material', 'uz-cyrl': '{n} та материал', ru: '{n} материалов' },
};

export default strings;

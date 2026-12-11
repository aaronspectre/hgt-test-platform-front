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
  'home.noResultYet': {
    uz: "Birinchi testdan keyin natijangiz shu yerda ko'rinadi.",
    'uz-cyrl': 'Биринчи тестдан кейин натижангиз шу ерда кўринади.',
    ru: 'После первого теста здесь появится ваш результат.',
  },
  // The test cards on the selection page
  'select.chosen': { uz: 'Tanlangan', 'uz-cyrl': 'Танланган', ru: 'Выбран' },
  'select.attemptsLeft': { uz: '{used} / {max} urinish', 'uz-cyrl': '{used} / {max} уриниш', ru: 'Попыток: {used} из {max}' },
  // The exam screen
  'exam.questionShort': { uz: 'Savol', 'uz-cyrl': 'Савол', ru: 'Вопрос' },
};

export default strings;

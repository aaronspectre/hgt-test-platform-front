// Strings of the skills map and of "My skills". Merged into the dictionary in src/i18n.tsx;
// every entry needs all three languages. The skills' own names come from the server.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'nav.skills': { uz: "Ko'nikmalar", 'uz-cyrl': 'Кўникмалар', ru: 'Навыки' },

  'skills.state.covered': { uz: 'Tasdiqlangan', 'uz-cyrl': 'Тасдиқланган', ru: 'Подтверждён' },
  'skills.state.soon': { uz: 'Muddati tugayapti', 'uz-cyrl': 'Муддати тугаяпти', ru: 'Скоро истекает' },
  'skills.state.below': { uz: "O'tish balidan past", 'uz-cyrl': 'Ўтиш балидан паст', ru: 'Ниже порога' },
  'skills.state.expired': { uz: 'Muddati tugagan', 'uz-cyrl': 'Муддати тугаган', ru: 'Срок истёк' },
  'skills.state.untested': { uz: 'Test topshirmagan', 'uz-cyrl': 'Тест топширмаган', ru: 'Не проверен' },
  'skills.points': { uz: '{total} balldan {earned}', 'uz-cyrl': '{total} баллдан {earned}', ru: '{earned} из {total} баллов' },
  'skills.until': { uz: '{date} gacha', 'uz-cyrl': '{date} гача', ru: 'До {date}' },
  'skills.ranOut': { uz: '{date} da tugagan', 'uz-cyrl': '{date} да тугаган', ru: 'Истёк {date}' },

  // ---- The map ----
  'skills.title': { uz: "Ko'nikmalar xaritasi", 'uz-cyrl': 'Кўникмалар харитаси', ru: 'Карта навыков' },
  'skills.lead': {
    uz: "Har bir ko'nikmani test bilan tasdiqlagan xodimlar ulushi. Faqat saytda akkaunti bor xodimlar hisobga olinadi.",
    'uz-cyrl': 'Ҳар бир кўникмани тест билан тасдиқлаган ходимлар улуши. Фақат сайтда аккаунти бор ходимлар ҳисобга олинади.',
    ru: 'Доля сотрудников, подтвердивших каждый навык тестом. Учитываются только те, у кого есть учётная запись на сайте.',
  },
  'skills.download': { uz: 'Excelga yuklash', 'uz-cyrl': 'Excelга юклаш', ru: 'Скачать Excel' },
  'skills.downloadFailed': { uz: "Fayl yuklanmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Файл юкланмади. Қайта уриниб кўринг.', ru: 'Файл не скачался. Попробуйте ещё раз.' },
  'skills.haveIt': { uz: '{people} xodimdan {n}', 'uz-cyrl': '{people} ходимдан {n}', ru: '{n} из {people} сотрудников' },
  'skills.byGroup': { uz: "Bo'linish", 'uz-cyrl': 'Бўлиниш', ru: 'Разбивка' },
  'skills.branches': { uz: "Filiallar bo'yicha", 'uz-cyrl': 'Филиаллар бўйича', ru: 'По филиалам' },
  'skills.positions': { uz: "Lavozimlar bo'yicha", 'uz-cyrl': 'Лавозимлар бўйича', ru: 'По должностям' },
  'skills.branch': { uz: 'Filial', 'uz-cyrl': 'Филиал', ru: 'Филиал' },
  'skills.position': { uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность' },
  'skills.people': { uz: 'Xodimlar', 'uz-cyrl': 'Ходимлар', ru: 'Сотрудники' },
  'skills.branchUnknown': { uz: "Filial ko'rsatilmagan", 'uz-cyrl': 'Филиал кўрсатилмаган', ru: 'Филиал не указан' },
  'skills.positionUnknown': { uz: "Lavozim ko'rsatilmagan", 'uz-cyrl': 'Лавозим кўрсатилмаган', ru: 'Должность не указана' },
  'skills.showPeople': { uz: "{skill}, {group}: xodimlarni ko'rsatish", 'uz-cyrl': '{skill}, {group}: ходимларни кўрсатиш', ru: '{skill}, {group}: показать сотрудников' },
  'skills.showAllRows': { uz: "Hammasini ko'rsatish: {n}", 'uz-cyrl': 'Ҳаммасини кўрсатиш: {n}', ru: 'Показать все: {n}' },
  'skills.empty': { uz: "Hozircha xodimlar yo'q", 'uz-cyrl': 'Ҳозирча ходимлар йўқ', ru: 'Сотрудников пока нет' },

  // ---- What runs out ----
  'skills.soonTitle': { uz: '60 kun ichida muddati tugaydi', 'uz-cyrl': '60 кун ичида муддати тугайди', ru: 'Истекает в ближайшие 60 дней' },
  'skills.soonNone': { uz: "60 kun ichida hech kimda muddat tugamaydi.", 'uz-cyrl': '60 кун ичида ҳеч кимда муддат тугамайди.', ru: 'В ближайшие 60 дней ни у кого ничего не истекает.' },

  // ---- The people behind a number ----
  'skills.everybody': { uz: 'Hamma xodimlar', 'uz-cyrl': 'Ҳамма ходимлар', ru: 'Все сотрудники' },
  'skills.all': { uz: 'Hammasi', 'uz-cyrl': 'Ҳаммаси', ru: 'Все' },
  'skills.filterLabel': { uz: "Holati bo'yicha", 'uz-cyrl': 'Ҳолати бўйича', ru: 'По состоянию' },
  'skills.searchName': { uz: "Ism bo'yicha qidirish", 'uz-cyrl': 'Исм бўйича қидириш', ru: 'Поиск по имени' },
  'skills.nobody': { uz: "Bunday xodim yo'q", 'uz-cyrl': 'Бундай ходим йўқ', ru: 'Таких сотрудников нет' },
  'skills.more': { uz: "Yana ko'rsatish", 'uz-cyrl': 'Яна кўрсатиш', ru: 'Показать ещё' },

  // ---- For the employee ----
  'skills.mine': { uz: "Ko'nikmalarim", 'uz-cyrl': 'Кўникмаларим', ru: 'Мои навыки' },
  'skills.take': { uz: '«{test}» testini topshirish', 'uz-cyrl': '«{test}» тестини топшириш', ru: 'Пройти тест «{test}»' },
  'skills.noTest': { uz: "Hozircha bunday test yo'q", 'uz-cyrl': 'Ҳозирча бундай тест йўқ', ru: 'Такого теста пока нет' },

  // ---- On the certificate page ----
  'certificate.validUntil': { uz: 'Amal qilish muddati: {date} gacha', 'uz-cyrl': 'Амал қилиш муддати: {date} гача', ru: 'Действителен до {date}' },
  'certificate.ranOut': {
    uz: 'Sertifikat muddati tugagan. U {date} gacha amal qilgan.',
    'uz-cyrl': 'Сертификат муддати тугаган. У {date} гача амал қилган.',
    ru: 'Срок действия сертификата истёк. Он действовал до {date}',
  },
};

export default strings;

// Interface strings of the page "Candidates from a file" (CandidateImportPage).
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'nav.candidateImport': { uz: 'Kandidatlar fayldan', 'uz-cyrl': 'Кандидатлар файлдан', ru: 'Кандидаты из файла' },
  'mod.candidate.fromFile': {
    uz: "Kandidatlar ko'pmi? Ularni Excel faylidan import qiling.",
    'uz-cyrl': 'Кандидатлар кўпми? Уларни Excel файлидан импорт қилинг.',
    ru: 'Кандидатов много? Импортируйте их из файла Excel.',
  },

  'imp.title': { uz: 'Kandidatlar Excel faylidan', 'uz-cyrl': 'Кандидатлар Excel файлидан', ru: 'Кандидаты из файла Excel' },
  'imp.subtitle': {
    uz: "Ko'p kandidatning kirishini birdaniga oching yoki yoping: bitta faylda {limit} tagacha qator.",
    'uz-cyrl': 'Кўп кандидатнинг киришини бирданига очинг ёки ёпинг: битта файлда {limit} тагача қатор.',
    ru: 'Откройте или закройте доступ многим кандидатам сразу: до {limit} строк в одном файле.',
  },
  'imp.kindLabel': { uz: 'Fayl nima uchun', 'uz-cyrl': 'Файл нима учун', ru: 'Для чего файл' },
  'imp.kind.open': { uz: 'Kirishni ochish', 'uz-cyrl': 'Киришни очиш', ru: 'Открыть доступ' },
  'imp.kind.end': { uz: 'Kirishni yopish', 'uz-cyrl': 'Киришни ёпиш', ru: 'Закрыть доступ' },
  'imp.sample': { uz: 'Namuna fayl', 'uz-cyrl': 'Намуна файл', ru: 'Образец файла' },
  'imp.sampleFailed': {
    uz: "Namunani yuklab bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Намунани юклаб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось скачать образец. Попробуйте ещё раз.',
  },

  // ---- The form ----
  'imp.file': { uz: 'Excel fayli (.xlsx)', 'uz-cyrl': 'Excel файли (.xlsx)', ru: 'Файл Excel (.xlsx)' },
  'imp.fileChoose': { uz: 'Faylni tanlang', 'uz-cyrl': 'Файлни танланг', ru: 'Выберите файл' },
  'imp.fileChange': { uz: 'Boshqa fayl tanlash uchun bosing', 'uz-cyrl': 'Бошқа файл танлаш учун босинг', ru: 'Нажмите, чтобы выбрать другой' },
  'imp.fileColumns': { uz: 'Birinchi qatorda ustunlar: {columns}', 'uz-cyrl': 'Биринчи қаторда устунлар: {columns}', ru: 'В первой строке столбцы: {columns}' },
  'imp.fileRequired': { uz: 'Faylni tanlang.', 'uz-cyrl': 'Файлни танланг.', ru: 'Выберите файл.' },
  'imp.fileHintOpen': {
    uz: "Har bir odam uchun bitta qator, {limit} tagacha. Xato qatorlar tashlab ketiladi, qolganlari import qilinadi; oxirida ularning ro'yxati ko'rsatiladi.",
    'uz-cyrl': 'Ҳар бир одам учун битта қатор, {limit} тагача. Хато қаторлар ташлаб кетилади, қолганлари импорт қилинади; охирида уларнинг рўйхати кўрсатилади.',
    ru: 'По строке на человека, до {limit}. Строки с ошибками пропускаются, остальные импортируются; в конце будет их список.',
  },
  'imp.fileHintEnd': {
    uz: "Faqat pinfl ustuni kerak, {limit} tagacha qator. Topilmagan PINFLlar oxirida ko'rsatiladi.",
    'uz-cyrl': 'Фақат pinfl устуни керак, {limit} тагача қатор. Топилмаган ПИНФЛлар охирида кўрсатилади.',
    ru: 'Нужен только столбец pinfl, до {limit} строк. Ненайденные ПИНФЛ будут показаны в конце.',
  },
  'imp.accessHint': {
    uz: 'Hammaga bir xil. Import hozir boshlansa, kirish {date} da tugaydi.',
    'uz-cyrl': 'Ҳаммага бир хил. Импорт ҳозир бошланса, кириш {date} да тугайди.',
    ru: 'Для всех одинаково. Если импорт начнётся сейчас, доступ закончится {date}.',
  },
  'imp.password': { uz: 'Parol', 'uz-cyrl': 'Парол', ru: 'Пароль' },
  'imp.passwordHint': {
    uz: "Fayldagi hammaga bitta parol. Istalgan parol bo'ladi, hatto qisqasi ham. U boshqa ko'rsatilmaydi: kandidatlarga o'zingiz yetkazasiz.",
    'uz-cyrl': 'Файлдаги ҳаммага битта парол. Исталган парол бўлади, ҳатто қисқаси ҳам. У бошқа кўрсатилмайди: кандидатларга ўзингиз етказасиз.',
    ru: 'Один пароль для всех в файле. Подойдёт любой, даже короткий. Он больше нигде не показывается: передайте его кандидатам сами.',
  },
  'imp.noteOpen': {
    uz: "Yangi PINFL uchun kandidat hisobi yaratiladi. Hisobi bor kandidatning hisobi fayldagi ism va shu parol bilan qayta ochiladi. Xodimning PINFL raqami tashlab ketiladi. Har bir kandidat bitta test topshiradi.",
    'uz-cyrl': 'Янги ПИНФЛ учун кандидат ҳисоби яратилади. Ҳисоби бор кандидатнинг ҳисоби файлдаги исм ва шу парол билан қайта очилади. Ходимнинг ПИНФЛ рақами ташлаб кетилади. Ҳар бир кандидат битта тест топширади.',
    ru: 'Для нового ПИНФЛ создаётся учётная запись кандидата. Учётная запись кандидата, который уже есть, открывается снова, с именем из файла и этим паролем. ПИНФЛ сотрудника пропускается. Каждый кандидат проходит один тест.',
  },
  'imp.noteEnd': {
    uz: "Fayldagi kandidatlar darhol tizimdan chiqariladi va qayta kira olmaydi. Davom etayotgan test berilgan javoblar bilan tugaydi.",
    'uz-cyrl': 'Файлдаги кандидатлар дарҳол тизимдан чиқарилади ва қайта кира олмайди. Давом этаётган тест берилган жавоблар билан тугайди.',
    ru: 'Кандидаты из файла сразу выходят из системы и больше не могут войти. Идущий тест завершается с уже данными ответами.',
  },
  'imp.submitOpen': { uz: 'Import qilish', 'uz-cyrl': 'Импорт қилиш', ru: 'Импортировать' },
  'imp.submitEnd': { uz: 'Kirishni yopish', 'uz-cyrl': 'Киришни ёпиш', ru: 'Закрыть доступ' },
  'imp.sending': { uz: 'Yuborilmoqda…', 'uz-cyrl': 'Юборилмоқда…', ru: 'Отправка…' },
  'imp.uploading': { uz: 'Fayl yuklanmoqda: {percent}%', 'uz-cyrl': 'Файл юкланмоқда: {percent}%', ru: 'Файл загружается: {percent}%' },
  'imp.reading': { uz: "Server faylni o'qiyapti…", 'uz-cyrl': 'Сервер файлни ўқияпти…', ru: 'Сервер читает файл…' },
  'imp.sendFailed': {
    uz: "Faylni yuborib bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Файлни юбориб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось отправить файл. Попробуйте ещё раз.',
  },
  'imp.confirmEndTitle': {
    uz: 'Fayldagi kandidatlarning kirishini yopasizmi?',
    'uz-cyrl': 'Файлдаги кандидатларнинг киришини ёпасизми?',
    ru: 'Закрыть доступ кандидатам из файла?',
  },
  'imp.confirmEndMessage': {
    uz: "«{file}» faylidagi kandidatlar endi tizimga kira olmaydi. Davom etayotgan testlar hozir tugaydi.",
    'uz-cyrl': '«{file}» файлидаги кандидатлар энди тизимга кира олмайди. Давом этаётган тестлар ҳозир тугайди.',
    ru: 'Кандидаты из файла «{file}» больше не смогут войти. Идущие тесты завершатся сейчас.',
  },

  // ---- How it went ----
  'imp.by': { uz: '{name}, {date}', 'uz-cyrl': '{name}, {date}', ru: '{name}, {date}' },
  'imp.rowsRead': { uz: 'Fayldagi qatorlar: {n}', 'uz-cyrl': 'Файлдаги қаторлар: {n}', ru: 'Строк в файле: {n}' },
  'imp.queued': {
    uz: 'Server importni boshlashi kutilmoqda…',
    'uz-cyrl': 'Сервер импортни бошлаши кутилмоқда…',
    ru: 'Ждём, когда сервер начнёт импорт…',
  },
  'imp.applying': {
    uz: '{total} qatordan {done} tasi bajarildi',
    'uz-cyrl': '{total} қатордан {done} таси бажарилди',
    ru: 'Обработано {done} из {total} строк',
  },
  'imp.progress': { uz: 'Import jarayoni', 'uz-cyrl': 'Импорт жараёни', ru: 'Ход импорта' },
  'imp.canLeave': {
    uz: "Sahifani yopsangiz ham import davom etadi; natijasi quyidagi ro'yxatda qoladi.",
    'uz-cyrl': 'Саҳифани ёпсангиз ҳам импорт давом этади; натижаси қуйидаги рўйхатда қолади.',
    ru: 'Импорт продолжится, даже если закрыть страницу; итог останется в списке ниже.',
  },
  'imp.failed': {
    uz: "Import server xatosi tufayli {total} qatordan {done} tasidan keyin to'xtadi. Bajarilgan qatorlar o'z kuchida qoladi. Faylni qayta yuborish mumkin: qatorlarni yana bir marta bajarish hech narsani buzmaydi.",
    'uz-cyrl': 'Импорт сервер хатоси туфайли {total} қатордан {done} тасидан кейин тўхтади. Бажарилган қаторлар ўз кучида қолади. Файлни қайта юбориш мумкин: қаторларни яна бир марта бажариш ҳеч нарсани бузмайди.',
    ru: 'Импорт остановился из-за ошибки сервера после {done} из {total} строк. Обработанные строки остаются в силе. Файл можно отправить снова: повторная обработка строк ничего не испортит.',
  },
  'imp.created': { uz: 'Yaratildi', 'uz-cyrl': 'Яратилди', ru: 'Создано' },
  'imp.reopened': { uz: 'Qayta ochildi', 'uz-cyrl': 'Қайта очилди', ru: 'Открыто снова' },
  'imp.ended': { uz: 'Kirishi yopildi', 'uz-cyrl': 'Кириши ёпилди', ru: 'Доступ закрыт' },
  'imp.alreadyEnded': { uz: 'Avval yopilgan', 'uz-cyrl': 'Аввал ёпилган', ru: 'Уже был закрыт' },
  'imp.leftOut': { uz: 'Tashlab ketildi', 'uz-cyrl': 'Ташлаб кетилди', ru: 'Пропущено' },
  'imp.accessUntil': { uz: 'Kirish {date} gacha ochiq.', 'uz-cyrl': 'Кириш {date} гача очиқ.', ru: 'Доступ открыт до {date}.' },
  'imp.leftOutTitle': { uz: 'Tashlab ketilgan qatorlar', 'uz-cyrl': 'Ташлаб кетилган қаторлар', ru: 'Пропущенные строки' },
  'imp.leftOutHint': {
    uz: "Excel faylida ham bor: xatolarni tuzatib, shu faylni qayta yuborish mumkin.",
    'uz-cyrl': 'Excel файлида ҳам бор: хатоларни тузатиб, шу файлни қайта юбориш мумкин.',
    ru: 'Они есть и в файле Excel: исправьте ошибки и отправьте этот файл снова.',
  },
  'imp.leftOutDownload': { uz: 'Excelda yuklab olish', 'uz-cyrl': 'Excelда юклаб олиш', ru: 'Скачать в Excel' },
  'imp.leftOutMore': {
    uz: "Birinchi {shown} tasi ko'rsatilgan, jami {total}. Hammasi Excel faylida.",
    'uz-cyrl': 'Биринчи {shown} таси кўрсатилган, жами {total}. Ҳаммаси Excel файлида.',
    ru: 'Показаны первые {shown} из {total}. Все — в файле Excel.',
  },
  'imp.downloadFailed': {
    uz: "Faylni yuklab bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Файлни юклаб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось скачать файл. Попробуйте ещё раз.',
  },
  'imp.col.row': { uz: 'Qator', 'uz-cyrl': 'Қатор', ru: 'Строка' },
  'imp.col.why': { uz: 'Sababi', 'uz-cyrl': 'Сабаби', ru: 'Причина' },
  'imp.another': { uz: 'Yana fayl import qilish', 'uz-cyrl': 'Яна файл импорт қилиш', ru: 'Импортировать ещё файл' },

  // ---- The last imports ----
  'imp.recent': { uz: 'Oxirgi importlar', 'uz-cyrl': 'Охирги импортлар', ru: 'Последние импорты' },
  'imp.recentKept': {
    uz: "Import tugaganidan 10 kun o'tib o'chiriladi",
    'uz-cyrl': 'Импорт тугаганидан 10 кун ўтиб ўчирилади',
    ru: 'Импорт удаляется через 10 дней после окончания',
  },
  'imp.recentEmpty': { uz: 'Hali import qilinmagan.', 'uz-cyrl': 'Ҳали импорт қилинмаган.', ru: 'Импортов ещё не было.' },
  'imp.open': { uz: 'Natija', 'uz-cyrl': 'Натижа', ru: 'Итог' },
  'imp.stopped': { uz: "Xato tufayli to'xtadi", 'uz-cyrl': 'Хато туфайли тўхтади', ru: 'Остановлен из-за ошибки' },
  'imp.sumOpen': {
    uz: 'Yaratildi: {created}, qayta ochildi: {reopened}, tashlab ketildi: {left}',
    'uz-cyrl': 'Яратилди: {created}, қайта очилди: {reopened}, ташлаб кетилди: {left}',
    ru: 'Создано: {created}, открыто снова: {reopened}, пропущено: {left}',
  },
  'imp.sumEnd': {
    uz: 'Yopildi: {ended}, avval yopilgan: {already}, tashlab ketildi: {left}',
    'uz-cyrl': 'Ёпилди: {ended}, аввал ёпилган: {already}, ташлаб кетилди: {left}',
    ru: 'Закрыто: {ended}, уже были закрыты: {already}, пропущено: {left}',
  },
};

export default strings;

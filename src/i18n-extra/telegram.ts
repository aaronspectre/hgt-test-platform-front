// Connecting Telegram, in the profile drawer. What the bot itself says is in the backend
// (apps/telegram/messages.py), and it names the button `telegram.connect`: change both.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  'telegram.about': {
    uz: "Yangi test ochilganda yoki yangi qo'llanma chiqqanda Telegramga xabar keladi.",
    'uz-cyrl': 'Янги тест очилганда ёки янги қўлланма чиққанда Telegramга хабар келади.',
    ru: 'Когда откроется новый тест или появится новый материал, вам придёт сообщение в Telegram.',
  },
  'telegram.connect': { uz: 'Telegramni ulash', 'uz-cyrl': 'Telegramни улаш', ru: 'Подключить Telegram' },
  'telegram.scan': {
    uz: "Telefoningiz kamerasini QR-kodga qarating yoki Telegram shu qurilmada bo'lsa, tugmani bosing. So'ng botda «Start»ni bosing.",
    'uz-cyrl': 'Телефонингиз камерасини QR-кодга қаратинг ёки Telegram шу қурилмада бўлса, тугмани босинг. Сўнг ботда «Start»ни босинг.',
    ru: 'Наведите камеру телефона на QR-код или, если Telegram на этом устройстве, нажмите кнопку. Затем нажмите «Start» в боте.',
  },
  'telegram.open': { uz: 'Telegramni ochish', 'uz-cyrl': 'Telegramни очиш', ru: 'Открыть Telegram' },
  'telegram.qr': { uz: 'Telegram-botning QR-kodi', 'uz-cyrl': 'Telegram-ботнинг QR-коди', ru: 'QR-код бота в Telegram' },
  'telegram.waiting': { uz: '«Start» bosilishi kutilmoqda...', 'uz-cyrl': '«Start» босилиши кутилмоқда...', ru: 'Ждём нажатия «Start»...' },
  'telegram.expired': { uz: 'Havola eskirdi. Yangisini oling.', 'uz-cyrl': 'Ҳавола эскирди. Янгисини олинг.', ru: 'Ссылка устарела. Получите новую.' },
  'telegram.failed': {
    uz: "Telegram javob bermayapti. Birozdan keyin qayta urinib ko'ring.",
    'uz-cyrl': 'Telegram жавоб бермаяпти. Бироздан кейин қайта уриниб кўринг.',
    ru: 'Telegram не отвечает. Попробуйте чуть позже.',
  },
  'telegram.connected': { uz: 'Ulangan', 'uz-cyrl': 'Уланган', ru: 'Подключён' },
  'telegram.disconnect': { uz: 'Uzish', 'uz-cyrl': 'Узиш', ru: 'Отключить' },
  'telegram.disconnectFailed': { uz: "Uzib bo'lmadi. Qayta urinib ko'ring.", 'uz-cyrl': 'Узиб бўлмади. Қайта уриниб кўринг.', ru: 'Не удалось отключить. Попробуйте ещё раз.' },
};

export default strings;

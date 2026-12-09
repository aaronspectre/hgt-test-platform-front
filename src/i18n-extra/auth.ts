// Interface strings of the sign-in, registration and profile forms.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // ---- Registration ----
  'auth.registerLead': {
    uz: "PINFL bo'yicha o'zingizni toping, so'ng parol o'rnating.",
    'uz-cyrl': 'ПИНФЛ бўйича ўзингизни топинг, сўнг парол ўрнатинг.',
    ru: 'Найдите себя по ПИНФЛ, затем задайте пароль.',
  },
  'auth.pinfl': {uz: 'PINFL', 'uz-cyrl': 'ПИНФЛ', ru: 'ПИНФЛ'},
  'auth.pinflHint': {
    uz: '14 ta raqam: pasport yoki ID-kartadagi shaxsiy raqam (JSHSHIR).',
    'uz-cyrl': '14 та рақам: паспорт ёки ID-картадаги шахсий рақам (ЖШШИР).',
    ru: '14 цифр: персональный номер из паспорта или ID-карты.',
  },
  'auth.findEmployee': {uz: 'Topish', 'uz-cyrl': 'Топиш', ru: 'Найти'},
  'auth.employeeSource': {
    uz: "Ma'lumotlar kadrlar bazasidan olindi. Bu yerda ularni o'zgartirib bo'lmaydi.",
    'uz-cyrl': 'Маълумотлар кадрлар базасидан олинди. Бу ерда уларни ўзгартириб бўлмайди.',
    ru: 'Данные из кадровой базы. Здесь их изменить нельзя.',
  },
  'auth.loginHint': {
    uz: "Avtomatik to'ldiriladi. Tizimga shu login bilan kirasiz.",
    'uz-cyrl': 'Автоматик тўлдирилади. Тизимга шу логин билан кирасиз.',
    ru: 'Заполняется автоматически. С этим логином вы будете входить.',
  },
  'auth.generatePasswordLabel': {uz: 'Parol yaratish', 'uz-cyrl': 'Парол яратиш', ru: 'Сгенерировать пароль'},
  'auth.registerSubmit': {uz: "Ro'yxatdan o'tish", 'uz-cyrl': 'Рўйхатдан ўтиш', ru: 'Зарегистрироваться'},

  // ---- Code confirmation ----
  'otp.lead': {
    uz: 'SMS orqali kelgan 6 xonali kodni kiriting.',
    'uz-cyrl': 'SMS орқали келган 6 хонали кодни киритинг.',
    ru: 'Введите 6-значный код из SMS.',
  },
  'otp.leadPhone': {
    uz: '{phone} raqamiga SMS orqali yuborilgan 6 xonali kodni kiriting.',
    'uz-cyrl': '{phone} рақамига SMS орқали юборилган 6 хонали кодни киритинг.',
    ru: 'Введите 6-значный код из SMS, отправленного на номер {phone}.',
  },
  'otp.codeLabel': {uz: 'Tasdiqlash kodi', 'uz-cyrl': 'Тасдиқлаш коди', ru: 'Код подтверждения'},
  'otp.digit': {uz: '{n}-raqam', 'uz-cyrl': '{n}-рақам', ru: 'Цифра {n}'},

  // ---- Profile completion ----
  'profileCompletion.lead': {
    uz: "Davom etish uchun to'liq ismingiz va viloyatingizni kiriting.",
    'uz-cyrl': 'Давом этиш учун тўлиқ исмингиз ва вилоятингизни киритинг.',
    ru: 'Укажите полное имя и область, чтобы продолжить.',
  },
};

export default strings;

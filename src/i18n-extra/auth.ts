// Interface strings of the sign-in, registration and profile forms.
// Merged into the dictionary in src/i18n.tsx; every entry needs all three languages.
type Entry = { uz: string; 'uz-cyrl': string; ru: string };

const strings: Record<string, Entry> = {
  // ---- Sign-in ----
  // {time} is the wait left, as m:ss (the server's limit on wrong passwords)
  'auth.tooManyAttempts': {
    uz: "Juda ko'p noto'g'ri urinish. {time} dan keyin qayta urinib ko'ring.",
    'uz-cyrl': 'Жуда кўп нотўғри уриниш. {time} дан кейин қайта уриниб кўринг.',
    ru: 'Слишком много неверных попыток. Попробуйте снова через {time}.',
  },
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
  'auth.candidateAccessEnded': {
    uz: 'Kandidat uchun kirish yopilgan: test topshirilgan yoki muddat tugagan.',
    'uz-cyrl': 'Кандидат учун кириш ёпилган: тест топширилган ёки муддат тугаган.',
    ru: 'Доступ кандидата закрыт: тест пройден или срок закончился.',
  },
  'auth.phoneHint': {
    uz: 'Ixtiyoriy. Tizimga kirish uchun ishlatilmaydi.',
    'uz-cyrl': 'Ихтиёрий. Тизимга кириш учун ишлатилмайди.',
    ru: 'Необязательно. Для входа не используется.',
  },
  'auth.phoneInvalid': {
    uz: 'Telefon raqamini kiriting, masalan +998 90 123 45 67',
    'uz-cyrl': 'Телефон рақамини киритинг, масалан +998 90 123 45 67',
    ru: 'Введите номер телефона, например +998 90 123 45 67',
  },
  'auth.loginHint': {
    uz: "Avtomatik to'ldiriladi. Tizimga shu login bilan kirasiz.",
    'uz-cyrl': 'Автоматик тўлдирилади. Тизимга шу логин билан кирасиз.',
    ru: 'Заполняется автоматически. С этим логином вы будете входить.',
  },
  'auth.generatePasswordLabel': {uz: 'Parol yaratish', 'uz-cyrl': 'Парол яратиш', ru: 'Сгенерировать пароль'},
  'auth.registerSubmit': {uz: "Ro'yxatdan o'tish", 'uz-cyrl': 'Рўйхатдан ўтиш', ru: 'Зарегистрироваться'},
};

export default strings;

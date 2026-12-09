/* eslint-disable react-refresh/only-export-components */
import { createContext, type FC, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import authStrings from './i18n-extra/auth';
import moderatorStrings from './i18n-extra/moderator';
import resultsStrings from './i18n-extra/results';

export type LanguageCode = 'uz' | 'uz-cyrl' | 'ru';

type DictionaryEntry = Record<LanguageCode, string> & {
  [extra: string]: string;
};

type Dictionary = Record<string, DictionaryEntry>;

const dictionary: Dictionary = {
  'language.uz': {uz: "O'zbek", 'uz-cyrl': "Ўзбек", ru: "Узбекский"},
  'language.uz-cyrl': {uz: "Ўзбек", 'uz-cyrl': "Ўзбек", ru: "Узбекский"},
  'language.ru': {uz: 'Rus', 'uz-cyrl': 'Рус', ru: 'Русский'},
  'role.worker': {uz: 'Ishchi', 'uz-cyrl': 'Ишчи', ru: 'Работник'},
  'header.profile': {uz: 'Profil', 'uz-cyrl': 'Профил', ru: 'Профиль'},
  'header.test': {uz: 'Test', 'uz-cyrl': 'Тест', ru: 'Тест'},
  'profile.title': {uz: 'Mening profilim', 'uz-cyrl': 'Менинг профилим', ru: 'Мой профиль'},
  'profile.subtitle': {
    uz: "Keyingi testlarga yaxshiroq tayyorgarlik ko'rish uchun oxirgi natijalaringizni ko'ring.",
    'uz-cyrl': "Кейинги тестларга яхшироқ тайёргарлик кўриш учун охирги натижаларинингизни кўринг.",
    ru: 'Посмотрите свои последние результаты, чтобы лучше подготовиться к следующим тестам.'
  },
  'profile.myDetails': {uz: 'Mening maʼlumotlarim', 'uz-cyrl': 'Менинг маълумотларим', ru: 'Мои данные'},
  'profile.fio': {uz: 'FISH', 'uz-cyrl': 'ФИШ', ru: 'ФИО'},
  'profile.branch': {uz: 'GTF', 'uz-cyrl': 'ГТФ', ru: 'ГТФ'},
  'profile.position': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'profile.results': {
    uz: 'Mening natijalarim',
    'uz-cyrl': 'Менинг натижаларим',
    ru: 'Мои результаты'
  },
  'profile.newTest': {uz: 'Yangi test', 'uz-cyrl': 'Янги тест', ru: 'Новый тест'},
  'profile.scoreDetails': {uz: 'Test tafsilotlari', 'uz-cyrl': 'Тест тафсилотлари', ru: 'Детали теста'},

  // Face Verification
  'faceVerification.title': {uz: 'Yuz tekshiruvi', 'uz-cyrl': 'Юз текшируви', ru: 'Проверка лица'},
  'faceVerification.loading': {
    uz: 'Yuz aniqlash modellari yuklanmoqda...',
    'uz-cyrl': 'Юз аниқлаш моделлари юкланмоқда...',
    ru: 'Загрузка моделей распознавания лиц...'
  },
  'faceVerification.instructions': {
    uz: 'Iltimos, yuzingizni kameraga qarating. Tizim testni boshlashdan oldin sizning shaxsingizni tekshiradi.',
    'uz-cyrl': 'Илтимос, юзингизни камерага қаратинг. Тизим тестни бошлашдан олдин сизнинг шахсингизни текширади.',
    ru: 'Пожалуйста, поверните лицо к камере. Система проверит вашу личность перед началом теста.'
  },
  'faceVerification.detecting': {uz: 'Yuz aniqlanmoqda...', 'uz-cyrl': 'Юз аниқланмоқда...', ru: 'Обнаружение лица...'},
  'faceVerification.faceDetected': {
    uz: 'Yuz aniqlandi! Iltimos, harakatsiz turing...',
    'uz-cyrl': 'Юз аниқланди! Илтимос, ҳаракатсиз туринг...',
    ru: 'Лицо обнаружено! Пожалуйста, не двигайтесь...'
  },
  'faceVerification.lookCenter': {
    uz: 'Iltimos, yuzingizni markazga qarating.',
    'uz-cyrl': 'Илтимос, юзингизни марказга қаратинг.',
    ru: 'Пожалуйста, смотрите прямо.'
  },
  'faceVerification.turnLeft': {
    uz: 'Iltimos, yuzingizni chap tomonga buring.',
    'uz-cyrl': 'Илтимос, юзингизни чап томонга буринг.',
    ru: 'Пожалуйста, поверните лицо влево.'
  },
  'faceVerification.turnRight': {
    uz: 'Iltimos, yuzingizni o\'ng tomonga buring.',
    'uz-cyrl': 'Илтимос, юзингизни ўнг томонга буринг.',
    ru: 'Пожалуйста, поверните лицо вправо.'
  },
  'faceVerification.verificationComplete': {
    uz: 'Yuz tekshiruvi yakunlandi!',
    'uz-cyrl': 'Юз текшируви якунланди!',
    ru: 'Проверка лица завершена!'
  },
  'faceVerification.noFaceDetected': {
    uz: 'Yuz aniqlanmadi. Iltimos, kameraga qarating.',
    'uz-cyrl': 'Юз аниқланмади. Илтимос, камерага қаратинг.',
    ru: 'Лицо не обнаружено. Пожалуйста, смотрите в камеру.'
  },
  'faceVerification.multipleFacesDetected': {
    uz: 'Bir nechta yuz aniqlandi. Iltimos, faqat siz kameraga qarating.',
    'uz-cyrl': 'Бир нечта юз аниқланди. Илтимос, фақат сиз камерага қаратинг.',
    ru: 'Обнаружено несколько лиц. Пожалуйста, только вы должны быть в кадре.'
  },
  'faceVerification.detectionProgress': {
    uz: 'Aniqlash jarayoni: {count}/{required}',
    'uz-cyrl': 'Аниқлаш жараёни: {count}/{required}',
    ru: 'Прогресс обнаружения: {count}/{required}'
  },
  'faceVerification.cancel': {uz: 'Bekor qilish', 'uz-cyrl': 'Бекор қилиш', ru: 'Отмена'},
  'faceVerification.cameraAccessDenied': {
    uz: 'Kamera ruxsati rad etildi. Davom etish uchun kameraga ruxsat bering.',
    'uz-cyrl': 'Камера рухсати рад этилди. Давом этиш учун камерага рухсат беринг.',
    ru: 'Доступ к камере запрещен. Пожалуйста, разрешите доступ к камере для продолжения.'
  },
  'faceVerification.multiStepIntro': {
    uz: 'Testni boshlash uchun yuzingizni uch bosqichda tekshirish kerak: to\'g\'ri, chap va o\'ng.',
    'uz-cyrl': 'Тестни бошлаш учун юзингизни уч босқичда текшириш керак: тўғри, чап ва ўнг.',
    ru: 'Для начала теста необходимо проверить ваше лицо в трех позициях: прямо, влево и вправо.'
  },
  'faceVerification.stepProgress': {
    uz: 'Bosqich {current}/{total}',
    'uz-cyrl': 'Босқич {current}/{total}',
    ru: 'Шаг {current}/{total}'
  },
  'faceVerification.step.center': {
    uz: 'Yuzingizni to\'g\'ri qarating',
    'uz-cyrl': 'Юзингизни тўғри қаратинг',
    ru: 'Смотрите прямо'
  },
  'faceVerification.step.left': {
    uz: 'Yuzingizni chap tomonga buring',
    'uz-cyrl': 'Юзингизни чап томонга буринг',
    ru: 'Поверните лицо влево'
  },
  'faceVerification.step.right': {
    uz: 'Yuzingizni o\'ng tomonga buring',
    'uz-cyrl': 'Юзингизни ўнг томонга буринг',
    ru: 'Поверните лицо вправо'
  },
  'faceVerification.stepLabel.center': {
    uz: 'To\'g\'ri',
    'uz-cyrl': 'Тўғри',
    ru: 'Прямо'
  },
  'faceVerification.stepLabel.left': {
    uz: 'Chap',
    'uz-cyrl': 'Чап',
    ru: 'Влево'
  },
  'faceVerification.stepLabel.right': {
    uz: 'O\'ng',
    'uz-cyrl': 'Ўнг',
    ru: 'Вправо'
  },
  'faceVerification.noFaceFront': {
    uz: 'Yuzingiz aniqlanmadi. Iltimos, kameraga to\'g\'ri qarating.',
    'uz-cyrl': 'Юзингиз аниқланмади. Илтимос, камерага тўғри қаратинг.',
    ru: 'Ваше лицо не обнаружено. Пожалуйста, смотрите прямо в камеру.'
  },
  'faceVerification.multipleFaces': {
    uz: 'Bir nechta yuz aniqlandi. Iltimos, faqat siz kameraga qarating.',
    'uz-cyrl': 'Бир нечта юз аниқланди. Илтимос, фақат сиз камерага қаратинг.',
    ru: 'Обнаружено несколько лиц. Пожалуйста, только вы должны быть в кадре.'
  },
  'faceVerification.detectionError': {
    uz: 'Yuz aniqlashda xatolik yuz berdi. Iltimos, qayta urinib ko\'ring.',
    'uz-cyrl': 'Юз аниқлашда хатолик юз берди. Илтимос, қайта уриниб кўринг.',
    ru: 'Произошла ошибка при обнаружении лица. Пожалуйста, попробуйте снова.'
  },
  'faceVerification.captureError': {
    uz: 'Yuz suratini olishda xatolik yuz berdi. Iltimos, qayta urinib ko\'ring.',
    'uz-cyrl': 'Юз суратини олишда хатолик юз берди. Илтимос, қайта уриниб кўринг.',
    ru: 'Произошла ошибка при захвате изображения лица. Пожалуйста, попробуйте снова.'
  },
  'dismiss': {uz: 'Yopish', 'uz-cyrl': 'Ёпиш', ru: 'Закрыть'},

  // Face Monitoring
  'faceMonitoring.noFaceDetected': {
    uz: 'Yuzingiz aniqlanmadi. Iltimos, kameraga qarating.',
    'uz-cyrl': 'Юзингиз аниқланмади. Илтимос, камерага қаратинг.',
    ru: 'Ваше лицо не обнаружено. Пожалуйста, повернитесь к камере.'
  },
  'faceMonitoring.multipleFacesDetected': {
    uz: 'Bir nechta yuz aniqlandi. Iltimos, faqat siz kameraga qarating.',
    'uz-cyrl': 'Бир нечта юз аниқланди. Илтимос, фақат сиз камерага қаратинг.',
    ru: 'Обнаружено несколько лиц. Пожалуйста, только вы должны быть в кадре.'
  },
  'faceMonitoring.faceLost': {
    uz: 'Yuzingiz yo\'qoldi. Iltimos, kameraga qaytib qarating.',
    'uz-cyrl': 'Юзингиз йўқолди. Илтимос, камерага қайтиб қаратинг.',
    ru: 'Ваше лицо потеряно. Пожалуйста, вернитесь к камере.'
  },
  'faceMonitoring.tabSwitched': {
    uz: 'Boshqa tab yoki oynaga o\'tish aniqlandi. Iltimos, test sahifasida qoling.',
    'uz-cyrl': 'Бошқа таб ёки ойнага ўтиш аниқланди. Илтимос, тест саҳифасида қолинг.',
    ru: 'Обнаружено переключение на другую вкладку или окно. Пожалуйста, оставайтесь на странице теста.'
  },
  'faceMonitoring.faceMismatch': {
    uz: 'Yuz mos kelmadi. Iltimos, tasdiqlangan foydalanuvchi testni davom ettirsin.',
    'uz-cyrl': 'Юз мос келмади. Илтимос, тасдиқланган фойдаланувчи тестни давом эттирсин.',
    ru: 'Обнаружено другое лицо. Пожалуйста, верните подтверждённого пользователя.',
    en: 'Face mismatch detected. Please continue the test with the verified user.'
  },
  'faceMonitoring.violationDetected': {
    uz: 'Qoidabuzarlik aniqlandi.',
    'uz-cyrl': 'Қоидабузарлик аниқланди.',
    ru: 'Обнаружено нарушение.'
  },
  'faceMonitoring.violationWarning': {
    uz: 'Ogohlantirish',
    'uz-cyrl': 'Огоҳлантириш',
    ru: 'Предупреждение'
  },
  'faceMonitoring.testTerminated': {
    uz: 'Test tugatildi',
    'uz-cyrl': 'Тест тугатилди',
    ru: 'Тест завершен'
  },
  'faceMonitoring.maxAttemptsReached': {
    uz: 'Maksimal urinishlar soniga yetildi. Test avtomatik ravishda tugatildi.',
    'uz-cyrl': 'Максимал уринишлар сонига етилди. Тест автоматик равишда тугатилди.',
    ru: 'Достигнуто максимальное количество попыток. Тест автоматически завершен.'
  },
  'faceMonitoring.attemptsRemaining': {
    uz: 'Qolgan urinishlar',
    'uz-cyrl': 'Қолган уринишлар',
    ru: 'Осталось попыток'
  },
  'faceMonitoring.continue': {
    uz: 'Davom etish',
    'uz-cyrl': 'Давом этиш',
    ru: 'Продолжить'
  },
  'faceMonitoring.close': {
    uz: 'Yopish',
    'uz-cyrl': 'Ёпиш',
    ru: 'Закрыть'
  },
  'faceMonitoring.testTerminatedMessage': {
    uz: 'Test qoidabuzarliklar tufayli tugatildi.',
    'uz-cyrl': 'Тест қоидабузарликлар туфайли тугатилди.',
    ru: 'Тест был завершен из-за нарушений.'
  },
  'faceMonitoring.violationCount': {
    uz: 'Qoidabuzarlik: {count} / {max}',
    'uz-cyrl': 'Қоидабузарлик: {count} / {max}',
    ru: 'Нарушение: {count} из {max}'
  },
  'faceMonitoring.autoCloseCountdown': {
    uz: 'Oyna {seconds} soniyadan keyin yopiladi.',
    'uz-cyrl': 'Ойна {seconds} сониядан кейин ёпилади.',
    ru: 'Окно закроется через {seconds} с.'
  },
  'faceMonitoring.maxWarningsReached': {
    uz: 'Siz 8 ogohlantirishga erishdingiz va shuning uchun testni davom ettira olmaysiz.',
    'uz-cyrl': 'Сиз 8 огоҳлантиришга еришдинг ва шунинг учун тестни давом этира олмайсиз.',
    ru: 'Вы достигли 8 предупреждений, поэтому вы не можете продолжить тест.'
  },
  'faceMonitoring.maxWarningsTitle': {
    uz: 'Maksimal ogohlantirishlar soniga yetildi',
    'uz-cyrl': 'Максимал огоҳлантиришлар сонига етилди',
    ru: 'Достигнуто максимальное количество предупреждений'
  },
  'card.totalAnswers': {uz: "Umumiy to'liq javoblar", 'uz-cyrl': 'Умумий тўлиқ жавоблар', ru: 'Всего верных ответов'},
  'test.finishTest': {uz: "Testni yakunlash", 'uz-cyrl': 'Тестни якунлаш', ru: 'Завершить тест'},

  // Loading and Error States
  'loading.profile': {uz: 'Profil yuklanmoqda', 'uz-cyrl': 'Профил юкланмоқда', ru: 'Загрузка профиля'},
  'loading.profileDesc': {
    uz: 'Test tarixingiz yuklanayotganini kuting...',
    'uz-cyrl': 'Тест тарихингиз юкланаётганини кутинг...',
    ru: 'Пожалуйста, подождите, пока мы загружаем вашу историю тестов...'
  },
  'loading.test': {uz: 'Test yuklanmoqda', 'uz-cyrl': 'Тест юкланмоқда', ru: 'Загрузка теста'},
  'loading.testDesc': {
    uz: 'Testingiz yuklanayotganini kuting...',
    'uz-cyrl': 'Тестингиз юкланаётганини кутинг...',
    ru: 'Пожалуйста, подождите, пока мы загружаем ваш тест...'
  },
  'loading.employees': {uz: 'Xodimlar yuklanmoqda', 'uz-cyrl': 'Ходимлар юкланмоқда', ru: 'Загрузка сотрудников'},
  'loading.employeesDesc': {
    uz: 'Xodimlar ma\'lumotlari yuklanayotganini kuting...',
    'uz-cyrl': 'Ходимлар маълумотлари юкланаётганини кутинг...',
    ru: 'Пожалуйста, подождите, пока мы загружаем данные сотрудников...'
  },

  'error.connection': {uz: 'Ulanish xatosi', 'uz-cyrl': 'Уланиш хатоси', ru: 'Ошибка соединения'},
  'error.connectionDesc': {
    uz: 'Ma\'lumotlarni yuklab bo\'lmadi. Ulanishni tekshirib, qayta urinib ko\'ring.',
    'uz-cyrl': 'Маълумотларни юклаб бўлмади. Уланишни текшириб, қайта уриниб кўринг.',
    ru: 'Не удалось загрузить данные. Проверьте соединение и попробуйте снова.'
  },
  'error.testData': {
    uz: 'Test ma\'lumotlarini yuklab bo\'lmadi. Ulanishni tekshirib, qayta urinib ko\'ring.',
    'uz-cyrl': 'Тест маълумотларини юклаб бўлмади. Уланишни текшириб, қайта уриниб кўринг.',
    ru: 'Не удалось загрузить данные теста. Проверьте соединение и попробуйте снова.'
  },
  'error.employeeData': {
    uz: 'Xodimlar ma\'lumotlarini yuklab bo\'lmadi. Ulanishni tekshirib, qayta urinib ko\'ring.',
    'uz-cyrl': 'Ходимлар маълумотларини юклаб бўлмади. Уланишни текшириб, қайта уриниб кўринг.',
    ru: 'Не удалось загрузить данные сотрудников. Проверьте соединение и попробуйте снова.'
  },
  'retry': {uz: 'Qayta urinish', 'uz-cyrl': 'Қайта уриниш', ru: 'Повторить'},

  // Empty States
  'empty.noTestHistory': {
    uz: 'Hali natijalar yo\'q',
    'uz-cyrl': 'Ҳали натижалар йўқ',
    ru: 'История пуста'
  },
  'empty.noTestHistoryDesc': {
    uz: 'Natijalaringizni ko\'rish uchun birinchi testni boshlang.',
    'uz-cyrl': 'Натижаларингизни кўриш учун биринчи тестни бошланг.',
    ru: 'Начните свой первый тест, чтобы увидеть результаты здесь.'
  },
  'empty.startFirstTest': {
    uz: 'Testni boshlash',
    'uz-cyrl': 'Тестни бошлаш',
    ru: 'Начать тест'
  },

  // OTP Form
  'otp.confirm': {uz: 'Tasdiqlash', 'uz-cyrl': 'Тасдиқлаш', ru: 'Подтвердить'},
  'otp.codeNotReceived': {uz: 'Kod kelmadi?', 'uz-cyrl': 'Код келмади?', ru: 'Код не пришел?'},
  'otp.resend': {uz: 'Qayta yuborish', 'uz-cyrl': 'Қайта юбориш', ru: 'Отправить заново'},
  'otp.back': {uz: 'Orqaga', 'uz-cyrl': 'Орқага', ru: 'Назад'},
  'otp.enterAllDigits': {
    uz: 'Barcha 6 raqamni kiriting',
    'uz-cyrl': 'Барча 6 рақамни киритинг',
    ru: 'Введите все 6 цифр кода'
  },
  'otp.onlyDigits': {
    uz: 'Kod faqat raqamlardan iborat bo\'lishi kerak',
    'uz-cyrl': 'Код фақат рақамлардан иборат бўлиши керак',
    ru: 'Код должен содержать только цифры'
  },
  'otp.codeRequired': {uz: 'Kod majburiy', 'uz-cyrl': 'Код мажбурий', ru: 'Код обязателен'},
  'otp.onlyNumbers': {uz: 'Faqat raqamlar', 'uz-cyrl': 'Фақат рақамлар', ru: 'Только цифры'},
  'otp.invalidCode': {
    uz: 'Noto\'g\'ri tasdiqlash kodi',
    'uz-cyrl': 'Нотўғри тасдиқлаш коди',
    ru: 'Неверный код подтверждения'
  },
  'otp.codeError': {uz: 'Kod bilan xatolik', 'uz-cyrl': 'Код билан хато', ru: 'Ошибка с кодом'},
  'otp.loginError': {
    uz: 'Kirishda xatolik yuz berdi',
    'uz-cyrl': 'Киришда хато юз берди',
    ru: 'Произошла ошибка при входе'
  },

  // Test Page
  'test.loadingQuestion': {uz: 'Savol yuklanmoqda...', 'uz-cyrl': 'Савол юкланмоқда...', ru: 'Загрузка вопроса...'},
  'test.questionOf': {
    uz: '{current}-savol / {total}',
    'uz-cyrl': '{current}-савол / {total}',
    ru: 'Вопрос {current} из {total}'
  },
  'test.next': {uz: 'Keyingi', 'uz-cyrl': 'Кейинги', ru: 'Далее'},
  'test.start': {uz: 'Testni boshlash', 'uz-cyrl': 'Тестни бошлаш', ru: 'Запуск теста'},
  'test.finish': {uz: 'Yakunlash', 'uz-cyrl': 'Якунлаш', ru: 'Завершить'},
  'test.previous': {uz: 'Oldingi', 'uz-cyrl': 'Олдинги', ru: 'Назад'},
  'test.answered': {uz: 'Javob berilgan', 'uz-cyrl': 'Жавоб берилган', ru: 'Отвечено'},
  'test.notAnswered': {uz: 'Javob berilmagan', 'uz-cyrl': 'Жавоб берилмаган', ru: 'Не отвечено'},
  'test.current': {uz: 'Joriy', 'uz-cyrl': 'Жорий', ru: 'Текущий'},

  // Admin Employees Page
  'admin.employees': {uz: 'Barcha xodimlar', 'uz-cyrl': 'Барча ходимлар', ru: 'Все сотрудники'},
  'admin.exportToExcel': {uz: 'Excelga eksport qilish', 'uz-cyrl': 'Excelга экспорт қилиш', ru: 'Экспорт в Excel'},
  'admin.exportOrganizations': {
    uz: 'Tashkilotlar hisoboti',
    'uz-cyrl': 'Ташкилотлар ҳисоботи',
    ru: 'Отчет по организациям'
  },
  'admin.exporting': {uz: 'Eksport qilinmoqda...', 'uz-cyrl': 'Экспорт қилинмоқда...', ru: 'Экспортируется...'},
  'admin.exportError': {
    uz: 'Eksport qilishda xatolik yuz berdi',
    'uz-cyrl': 'Экспорт қилишда хатолик юз берди',
    ru: 'Ошибка при экспорте'
  },
  'admin.createCandidate': {uz: 'Kandidat yaratish', 'uz-cyrl': 'Кандидат яратиш', ru: 'Создать кандидата'},
  'admin.create': {uz: 'Yaratish', 'uz-cyrl': 'Яратиш', ru: 'Создать'},
  'admin.creating': {uz: 'Yaratilmoqda...', 'uz-cyrl': 'Яратилмоқда...', ru: 'Создается...'},
  'admin.candidateCreatedSuccess': {
    uz: 'Kandidat muvaffaqiyatli yaratildi',
    'uz-cyrl': 'Кандидат муваффақиятли яратилди',
    ru: 'Кандидат успешно создан'
  },
  'admin.candidateCreateError': {
    uz: 'Kandidat yaratishda xatolik yuz berdi',
    'uz-cyrl': 'Кандидат яратишда хатолик юз берди',
    ru: 'Ошибка при создании кандидата'
  },
  'admin.candidateExpirationWarning': {
    uz: 'Eslatma: Yaratilgan kandidat 1 soatdan keyin avtomatik ravishda deaktivatsiya qilinadi va tizimga kirish imkoniyati yo\'qoladi.',
    'uz-cyrl': 'Эслатма: Яратилган кандидат 1 соатдан кейин автомат равишда деактиватсия қилинади ва тизимга кириш имконияти йўқолади.',
    ru: 'Примечание: Созданный кандидат будет автоматически деактивирован через 1 час и потеряет возможность входа в систему.'
  },
  'admin.searchPlaceholder': {
    uz: 'Login, PINFL yoki ism bo\'yicha qidirish...',
    'uz-cyrl': 'Логин, ПИНФЛ ёки исм бўйича қидириш...',
    ru: 'Поиск по логину, ПИНФЛ или имени...'
  },
  'admin.allBranches': {uz: 'Barcha GTFlar', 'uz-cyrl': 'Барча ГТФлар', ru: 'Все ГТФ'},
  'admin.allPositions': {uz: 'Barcha lavozimlar', 'uz-cyrl': 'Барча лавозимлар', ru: 'Все должности'},
  'admin.allStatuses': {uz: 'Barcha holatlar', 'uz-cyrl': 'Барча ҳолатлар', ru: 'Все статусы'},
  'admin.allSurveys': {uz: 'Barcha testlar', 'uz-cyrl': 'Барча тестлар', ru: 'Все тесты'},
  'admin.previous': {uz: 'Oldingi', 'uz-cyrl': 'Олдинги', ru: 'Предыдущий'},
  'admin.next': {uz: 'Keyingi', 'uz-cyrl': 'Кейинги', ru: 'Следующий'},
  'admin.showingResults': {
    uz: '{start}-{end} natija {total} dan ko\'rsatilmoqda',
    'uz-cyrl': '{start}-{end} натижа {total} дан кўрсатилмоқда',
    ru: 'Показано {start}-{end} из {total} результатов'
  },

  // Certificate Modal
  'certificate.downloadTitle': {
    uz: 'Sertifikatni yuklab olish',
    'uz-cyrl': 'Сертификатни юклаб олиш',
    ru: 'Скачать сертификат'
  },
  'certificate.downloadMessage': {
    uz: '{userName} uchun sertifikatni yuklab olishni xohlaysizmi?',
    'uz-cyrl': '{userName} учун сертификатни юклаб олишни хоҳлайсизми?',
    ru: 'Хотите скачать сертификат для {userName}?'
  },
  'certificate.download': {uz: 'Yuklab olish', 'uz-cyrl': 'Юклаб олиш', ru: 'Скачать'},
  'certificate.cancel': {uz: 'Bekor qilish', 'uz-cyrl': 'Бекор қилиш', ru: 'Отмена'},
  'certificate.loading': {uz: 'Yuklanmoqda...', 'uz-cyrl': 'Юкланмоқда...', ru: 'Загрузка...'},
  'certificate.notFound': {uz: 'Sertifikat topilmadi', 'uz-cyrl': 'Сертификат топилмади', ru: 'Сертификат не найден'},
  'certificate.notFoundMessage': {
    uz: 'Ushbu foydalanuvchi uchun sertifikat maʼlumotlari mavjud emas.',
    'uz-cyrl': 'Ушбу фойдаланувчи учун сертификат маълумотлари мавжуд эмас.',
    ru: 'Данные сертификата для этого пользователя недоступны.'
  },
  'certificate.retry': {uz: 'Qayta urinish', 'uz-cyrl': 'Қайта уриниш', ru: 'Повторить попытку'},
  'certificate.downloading': {uz: 'Yuklab olinmoqda...', 'uz-cyrl': 'Юклаб олинмоқда...', ru: 'Загрузка...'},
  'certificate.downloadButton': {
    uz: 'Sertifikatni yuklab olish',
    'uz-cyrl': 'Сертификатни юклаб олиш',
    ru: 'Скачать сертификат'
  },
  'certificate.order': {uz: 'tartib', 'uz-cyrl': 'тартиб', ru: 'порядок'},
  'certificate.number': {uz: 'raqam', 'uz-cyrl': 'рақам', ru: 'номер'},
  'certificate.title': {uz: 'SERTIFIKAT', 'uz-cyrl': 'СЕРТИФИКАТ', ru: 'СЕРТИФИКАТ'},
  'certificate.awarded': {uz: 'bilan taqdirlanadi', 'uz-cyrl': 'билан тақдирланади', ru: 'награждается'},
  'certificate.qrCode': {uz: 'QR-kod', 'uz-cyrl': 'QR-код', ru: 'QR-код'},
  'certificate.successMessage': {
    uz: '"LPG Trade" MChJ ning "LPG Trade-Malaka" tizimida test-sinovini muvaffaqiyatli topshirganligi uchun',
    'uz-cyrl': '"LPG Trade" МЧЖ нинг "LPG Trade-Малака" тизимида тест-синовини муваффақиятли топширганлиги учун',
    ru: 'За успешное прохождение теста в системе "LPG Trade-Malaka" ООО "LPG Trade"'
  },
  'certificate.branchLabel': {
    uz: 'gaz ta\'minoti filiali',
    'uz-cyrl': 'газ таъминоти филиали',
    ru: 'филиал газоснабжения'
  },
  'certificate.noCompletedSessions': {
    uz: 'Bu foydalanuvchi uchun tugallangan sessiyalar topilmadi',
    'uz-cyrl': 'Бу фойдаланувчи учун тугалланган сессиялар топилмади',
    ru: 'Для этого пользователя не найдено завершенных сессий'
  },
  'certificate.noSurveyHistory': {
    uz: 'Bu foydalanuvchi uchun so\'rov tarixi topilmadi',
    'uz-cyrl': 'Бу фойдаланувчи учун сўров тарихи топилмади',
    ru: 'Для этого пользователя не найдена история опросов'
  },
  'admin.aboutEmployee': {uz: 'Xodim haqida', 'uz-cyrl': 'Ходим ҳақида', ru: 'О сотруднике'},
  'admin.noEmployees': {uz: 'Xodimlar topilmadi', 'uz-cyrl': 'Ходимлар топилмади', ru: 'Сотрудники не найдены'},
  'admin.errorLoadingDetails': {
    uz: 'Xodim tafsilotlarini yuklashda xatolik',
    'uz-cyrl': 'Ходим тафсилотларини юклашда хато',
    ru: 'Ошибка загрузки деталей сотрудника'
  },
  'admin.noDetailsAvailable': {
    uz: 'Xodim tafsilotlari mavjud emas',
    'uz-cyrl': 'Ходим тафсилотлари мавжуд эмас',
    ru: 'Детали сотрудника недоступны'
  },
  'admin.totalAttempts': {uz: 'Jami urinishlar', 'uz-cyrl': 'Жами уринишлар', ru: 'Всего попыток'},
  'admin.bestScore': {uz: 'Eng yaxshi ball', 'uz-cyrl': 'Энг яхши балл', ru: 'Лучший балл'},
  'admin.completedTests': {uz: 'O\'tilgan testlar', 'uz-cyrl': 'Ўтилган тестлар', ru: 'Пройдено тестов'},
  'admin.averageScore': {uz: 'O\'rtacha ball', 'uz-cyrl': 'Ўртача балл', ru: 'Средний балл'},
  'admin.testHistory': {uz: 'Test tarixi', 'uz-cyrl': 'Тест тарихи', ru: 'История тестов'},
  'admin.score': {uz: 'Ball', 'uz-cyrl': 'Балл', ru: 'Балл'},
  'admin.of': {uz: 'dan', 'uz-cyrl': 'дан', ru: 'из'},
  'admin.passed': {uz: 'O\'tdi', 'uz-cyrl': 'Ўтди', ru: 'Прошел'},
  'admin.failed': {uz: 'O\'tmadi', 'uz-cyrl': 'Ўтмади', ru: 'Не прошел'},
  'admin.unknown': {uz: 'Noma\'lum', 'uz-cyrl': 'Номаълум', ru: 'Неизвестно'},
  'admin.na': {uz: 'N/A', 'uz-cyrl': 'Н/Д', ru: 'Н/Д'},
  'na': {uz: 'N/A', 'uz-cyrl': 'Н/Д', ru: 'Н/Д'},
  'admin.totalStatistics': {uz: 'Umumiy statistika', 'uz-cyrl': 'Умумий статистика', ru: 'Общая статистика'},

  // Table Headers
  'table.name': {uz: 'F.I.Sh.', 'uz-cyrl': 'Ф.И.Ш.', ru: 'Ф.И.О.'},
  'table.branch': {uz: 'GTF', 'uz-cyrl': 'ГТФ', ru: 'ГТФ'},
  'table.position': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'table.lastScore': {uz: 'Oxirgi ball', 'uz-cyrl': 'Охирги балл', ru: 'Последний балл'},
  'table.attempts': {uz: 'Urinishlar soni', 'uz-cyrl': 'Уринишлар сони', ru: 'Количество попыток'},
  'table.status': {uz: 'Holat', 'uz-cyrl': 'Ҳолат', ru: 'Статус'},
  'table.totalQuestions': {
    uz: 'Jami urinishlar soni',
    'uz-cyrl': 'Жами уринишлар сони',
    ru: 'Общее количество попыток'
  },
  'table.totalQuestions30': {
    uz: 'Jami savollar soni',
    'uz-cyrl': 'Жами саволлар сони',
    ru: 'Общее количество вопросов'
  },
  'table.totalCorrectQuestions': {
    uz: 'Tog\'ri javoblar soni',
    'uz-cyrl': 'Тўғри жавоблар сони',
    ru: 'Количество правильных ответов'
  },
  'table.finalScore': {uz: 'Yakuniy ball', 'uz-cyrl': 'Якуний балл', ru: 'Финальный балл'},
  'table.phone': {uz: 'Telefon', 'uz-cyrl': 'Телефон', ru: 'Телефон'},
  'table.dateJoined': {uz: 'Ro\'yxatdan o\'tgan sana', 'uz-cyrl': 'Рўйхатдан ўтган сана', ru: 'Дата регистрации'},
  'table.lastLogin': {uz: 'Oxirgi kirish', 'uz-cyrl': 'Охирги кириш', ru: 'Последний вход'},

  // Test Rules Page
  'rules.title': {uz: 'Test qoidalari', 'uz-cyrl': 'Тест қоидалари', ru: 'Правила теста'},
  'rules.timing': {uz: 'Vaqt', 'uz-cyrl': 'Вақт', ru: 'Время'},
  'rules.timingDesc': {
    uz: 'Mashq testlari vaqt bilan cheklangan, lekin siz ularni pauza qilishingiz mumkin. Boshqa qurilmada davom ettirish uchun qaytadan boshlashingiz kerak. Biz to\'liq bo\'lmagan mashq testlarini 90 kundan keyin o\'chiramiz.',
    'uz-cyrl': 'Машқ тестлари вақт билан чекланган, лекин сиз уларни пауза қилишингиз мумкин. Бошқа қурилмада давом этириш учун қайтадан бошлашингиз керак. Биз тўлиқ бўлмаган машқ тестларини 90 кундан кейин ўчирамиз.',
    ru: 'Практические тесты ограничены по времени, но вы можете их приостанавливать. Чтобы продолжить на другом устройстве, вам нужно начать заново. Мы удаляем незавершенные практические тесты через 90 дней.'
  },
  'rules.scores': {uz: 'Ballar', 'uz-cyrl': 'Баллар', ru: 'Баллы'},
  'rules.scoresDesc': {
    uz: 'Mashq testini tugatganda, ballaringizni ko\'rish va shaxsiylashtirilgan o\'quv maslahatlarini olish uchun "Mening mashqlarim"ga o\'ting. Biz to\'liq bo\'lmagan mashq testlarini 90 kundan keyin o\'chiramiz.',
    'uz-cyrl': 'Машқ тестини тугатганда, балларингизни кўриш ва шахсийлаштирилган ўқув маслаҳатларини олиш учун "Менинг машқларим"га ўтинг. Биз тўлиқ бўлмаган машқ тестларини 90 кундан кейин ўчирамиз.',
    ru: 'Когда вы завершите практический тест, перейдите в "Мои практики", чтобы увидеть свои баллы и получить персонализированные советы по обучению. Мы удаляем незавершенные практические тесты через 90 дней.'
  },
  'rules.assistiveTech': {
    uz: 'Yordamchi texnologiya (YT)',
    'uz-cyrl': 'Ёрдамчи технология (ЁТ)',
    ru: 'Вспомогательные технологии (ВТ)'
  },
  'rules.assistiveTechDesc': {
    uz: 'Test uchun foydalanadigan har qanday YT bilan mashq qilishni unutmang. Agar siz bu yerda YT sozlamalarini sozlasangiz, test kunida bu qadamni takrorlashingiz kerak bo\'lishi mumkin.',
    'uz-cyrl': 'Тест учун фойдаланадиган ҳар қандай ЁТ билан машқ қилишни унутманг. Агар сиз бу ерда ЁТ созламаларини созласангиз, тест кунида бу қадамни такрорлашингиз керак бўлиши мумкин.',
    ru: 'Обязательно практикуйтесь с любыми ВТ, которые вы используете для тестирования. Если вы настроите параметры ВТ здесь, вам может потребоваться повторить этот шаг в день теста.'
  },
  'rules.noDeviceLock': {
    uz: 'Qurilma qulfi yo\'q',
    'uz-cyrl': 'Қурилма қулфи йўқ',
    ru: 'Блокировка устройства отсутствует'
  },
  'rules.noDeviceLockDesc': {
    uz: 'Biz mashq paytida qurilmangizni qulflamaymiz. Test kunida siz boshqa dasturlar yoki ilovalardan foydalanishdan cheklanadi.',
    'uz-cyrl': 'Биз машқ пайтида қурилманингизни қулфламаймиз. Тест кунида сиз бошқа дастурлар ёки иловалардан фойдаланишдан чекланади.',
    ru: 'Мы не блокируем ваше устройство во время практики. В день теста вам будет запрещено использовать другие программы или приложения.'
  },
  'rules.previous': {uz: 'Oldingi', 'uz-cyrl': 'Олдинги', ru: 'Предыдущий'},
  'rules.next': {uz: 'Keyingi', 'uz-cyrl': 'Кейинги', ru: 'Следующий'},

  // Header Dropdown
  'header.myProfile': {uz: 'Mening profilim', 'uz-cyrl': 'Менинг профилим', ru: 'Мой профиль'},
  'header.adminEmployees': {uz: 'Xodimlar boshqaruvi', 'uz-cyrl': 'Ходимлар бошқаруви', ru: 'Управление сотрудниками'},
  'header.createCandidate': {uz: 'Kandidat yaratish', 'uz-cyrl': 'Кандидат яратиш', ru: 'Создать кандидата'},

  // Profile Form
  'profile.save': {uz: 'Saqlash', 'uz-cyrl': 'Сақлаш', ru: 'Сохранить'},
  'profile.saveSuccess': {
    uz: 'Ma\'lumotlar muvaffaqiyatli saqlandi',
    'uz-cyrl': 'Маълумотлар муваффақиятли сақланди',
    ru: 'Данные успешно сохранены'
  },
  'profile.saveError': {
    uz: 'Ma\'lumotlarni saqlashda xatolik',
    'uz-cyrl': 'Маълумотларни сақлашда хато',
    ru: 'Ошибка при сохранении данных'
  },

  // Session Details Page
  'session.scoreDetails': {uz: 'BAHOLASH TAFSILOTLARI', 'uz-cyrl': 'БАҲОЛАШ ТАФСИЛОТЛАРИ', ru: 'ДЕТАЛИ ОЦЕНКИ'},
  'session.scoreDetailsDesc': {
    uz: 'Amaliy test natijalaringizni ko\'rib chiqing, ishlash darajangizni chuqurroq o\'rganing va test kunidan oldin kuchli tomonlaringizni biling.',
    'uz-cyrl': 'Амалий тест натижаларингизни кўриб чиқинг, ишлаш даражаингизни чуқуррок ўрганинг ва тест кунидан олдин кучли томонларингизни билинг.',
    ru: 'Просмотрите результаты практического теста, углубитесь в свою производительность и изучите свои сильные стороны перед днем теста.'
  },
  'session.personalizedGreeting': {
    uz: 'Hurmatli {name}, oxirgi topshirgan testdan siz {score} ball to\'pladingiz.',
    'uz-cyrl': 'Ҳурматли {name}, охирги топширган тестдан сиз {score} балл тўпладингиз.',
    ru: 'Уважаемый {name}, за последний сданный тест вы набрали {score} баллов.'
  },
  'session.scoreStatus.failed': {
    uz: 'Test sinovidan o‘tmadingiz',
    'uz-cyrl': 'Тест синовидан ўтмадингиз',
    ru: 'Вы не прошли тест'
  },
  'session.scoreStatus.conditional': {
    uz: 'Test sinovidan shartli o‘tdingiz',
    'uz-cyrl': 'Тест синовидан шартли ўтдингиз',
    ru: 'Вы условно прошли тест'
  },
  'session.scoreStatus.passed': {
    uz: 'Test sinovidan muvaffaqiyatli o‘tdingiz',
    'uz-cyrl': 'Тест синовидан муваффақиятли ўтдингиз',
    ru: 'Вы успешно прошли тест'
  },
  'session.scoreStatusGreeting': {
    uz: 'Hurmatli {name}, {status}.',
    'uz-cyrl': 'Ҳурматли {name}, {status}.',
    ru: 'Уважаемый {name}, {status}.'
  },
  'session.testNumber': {uz: 'Test #{number}', 'uz-cyrl': 'Тест #{number}', ru: 'Тест #{number}'},
  'session.testDesc': {
    uz: 'Bu yerda siz test natijalaringizni bilib olishingiz mumkin.',
    'uz-cyrl': 'Бу ерда сиз тест натижаларингизни билиб олишингиз мумкин.',
    ru: 'Здесь вы можете узнать результаты вашего теста.'
  },
  'session.totalQuestions': {uz: 'Jami savollar', 'uz-cyrl': 'Жами саволлар', ru: 'Всего вопросов'},
  'session.correctAnswers': {uz: 'To\'g\'ri javoblar', 'uz-cyrl': 'Тўғри жавоблар', ru: 'Правильные ответы'},
  'session.incorrectAnswers': {uz: 'Noto\'g\'ri javoblar', 'uz-cyrl': 'Нотўғри жавоблар', ru: 'Неправильные ответы'},
  'session.unansweredQuestions': {uz: 'Javob berilmagan', 'uz-cyrl': 'Жавоб берилмаган', ru: 'Без ответа'},
  'session.scorePoints': {uz: 'Ball', 'uz-cyrl': 'Балл', ru: 'Балл'},
  'session.questions': {uz: 'SAVOLLAR', 'uz-cyrl': 'САВОЛЛАР', ru: 'ВОПРОСЫ'},
  'session.questionTitle': {uz: 'SAVOL MATNI', 'uz-cyrl': 'САВОЛ МАТНИ', ru: 'ТЕКСТ ВОПРОСА'},
  'session.correctAnswer': {uz: 'TO\'G\'RI JAVOB', 'uz-cyrl': 'ТЎҒРИ ЖАВОБ', ru: 'ПРАВИЛЬНЫЙ ОТВЕТ'},
  'session.yourAnswer': {uz: 'SIZNING JAVOBINGIZ', 'uz-cyrl': 'СИЗНИНГ ЖАВОБИНГИЗ', ru: 'ВАШ ОТВЕТ'},
  'session.status': {uz: 'HOLAT', 'uz-cyrl': 'ҲОЛАТ', ru: 'СТАТУС'},
  'session.correct': {uz: 'To\'g\'ri', 'uz-cyrl': 'Тўғри', ru: 'Правильно'},
  'session.incorrect': {uz: 'Noto\'g\'ri', 'uz-cyrl': 'Нотўғри', ru: 'Неправильно'},
  'session.viewDetails': {uz: 'Tafsilotlarni ko\'rish', 'uz-cyrl': 'Тафсилотларни кўриш', ru: 'Просмотр деталей'},
  'session.pageNumber': {uz: 'Sahifa raqami', 'uz-cyrl': 'Саҳифа рақами', ru: 'Номер страницы'},
  'session.previous': {uz: 'Avvalgi', 'uz-cyrl': 'Аввалги', ru: 'Предыдущий'},
  'session.next': {uz: 'Keyingi', 'uz-cyrl': 'Кейинги', ru: 'Следующий'},
  'session.results': {
    uz: 'Natijalar: {showing} ta {total} tadan',
    'uz-cyrl': 'Натижалар: {showing} та {total} тадан',
    ru: 'Результаты: {showing} из {total}'
  },

  // Loading states for session details
  'loading.sessionDetails': {
    uz: 'Session tafsilotlari yuklanmoqda',
    'uz-cyrl': 'Сессия тафсилотлари юкланмоқда',
    ru: 'Загрузка деталей сессии'
  },
  'loading.sessionDetailsDesc': {
    uz: 'Session ma\'lumotlari yuklanmoqda, iltimos kuting...',
    'uz-cyrl': 'Сессия маълумотлари юкланмоқда, илтимос кутинг...',
    ru: 'Загружаются данные сессии, пожалуйста подождите...'
  },
  'session.noQuestions': {uz: 'Savollar topilmadi', 'uz-cyrl': 'Саволлар топилмади', ru: 'Вопросы не найдены'},
  'session.testResults': {uz: 'Test natijalari', 'uz-cyrl': 'Тест натижалари', ru: 'Результаты теста'},
  'session.violationCases': {uz: 'Qoidabuzarliklar', 'uz-cyrl': 'Қоидабузарликлар', ru: 'Нарушения'},
  'session.recordingTitle': {uz: 'Video yozuv', 'uz-cyrl': 'Видео ёзув', ru: 'Видеозапись'},
  'session.recordingProcessing': {
    uz: 'Video yozuv hali tayyor emas. Iltimos, keyinroq qaytib keling.',
    'uz-cyrl': 'Видео ёзув ҳали тайёр эмас. Илтимос, кейинроқ қайта келинг.',
    ru: 'Видеозапись ещё обрабатывается. Пожалуйста, попробуйте позже.'
  },
  'session.recordingUnavailable': {
    uz: 'Video havolasi mavjud emas.',
    'uz-cyrl': 'Видео ҳаволаси мавжуд эмас.',
    ru: 'Ссылка на видео отсутствует.'
  },
  'session.duration': {uz: 'Davomiylik', 'uz-cyrl': 'Давомийлик', ru: 'Длительность'},
  'session.fileSize': {uz: 'Fayl hajmi', 'uz-cyrl': 'Файл ҳажми', ru: 'Размер файла'},
  'session.videoChunks': {uz: 'Video bo\'laklari', 'uz-cyrl': 'Видео бўлаклари', ru: 'Видео-фрагменты'},
  'session.chunkNumber': {uz: 'Bo\'lak raqami', 'uz-cyrl': 'Бўлак рақами', ru: 'Номер фрагмента'},
  'session.violationsTitle': {
    uz: 'Qoidabuzarliklar ro\'yxati',
    'uz-cyrl': 'Қоидабузарликлар рўйхати',
    ru: 'Список нарушений'
  },
  'session.faceCount': {uz: 'Yuzlar soni', 'uz-cyrl': 'Юзлар сони', ru: 'Количество лиц'},
  'session.violationId': {uz: 'Qoidabuzarlik ID', 'uz-cyrl': 'Қоидабузарлик ID', ru: 'ID нарушения'},
  'session.noViolations': {
    uz: 'Qoidabuzarliklar topilmadi',
    'uz-cyrl': 'Қоидабузарликлар топилмади',
    ru: 'Нарушения не найдены'
  },
  'session.noViolationsDesc': {
    uz: 'Monitoring davomida hech qanday qoidabuzarlik qayd etilmadi.',
    'uz-cyrl': 'Мониторинг давомида ҳеч қандай қоидабузарлик қайд этилмади.',
    ru: 'Во время мониторинга нарушений не обнаружено.'
  },
  'session.violationType.no_face': {
    uz: 'Yuz aniqlanmadi',
    'uz-cyrl': 'Юз аниқланмади',
    ru: 'Лицо не обнаружено'
  },
  'session.violationType.multiple_faces': {
    uz: 'Bir nechta yuz',
    'uz-cyrl': 'Бир нечта юз',
    ru: 'Несколько лиц'
  },
  'session.violationType.multiple_face': {
    uz: 'Bir nechta yuz',
    'uz-cyrl': 'Бир нечта юз',
    ru: 'Несколько лиц'
  },
  'session.violationType.one_face': {
    uz: 'Tasdiqlanmagan yuz',
    'uz-cyrl': 'Тасдиқланмаган юз',
    ru: 'Стороннее лицо',
    en: 'Face mismatch'
  },
  'session.violationType.face_lost': {
    uz: 'Yuz yo\'qotildi',
    'uz-cyrl': 'Юз йўқолди',
    ru: 'Лицо потеряно'
  },
  'session.violationType.tab_switched': {
    uz: 'Tab almashtirildi',
    'uz-cyrl': 'Таб алмаштирилди',
    ru: 'Переключение вкладки'
  },
  'session.violationType.switch_tab': {
    uz: 'Tab almashtirildi',
    'uz-cyrl': 'Таб алмаштирилди',
    ru: 'Переключение вкладки'
  },

  // Status translations
  'status.completed': {uz: 'Tugallangan', 'uz-cyrl': 'Тугалланган', ru: 'Завершено'},
  'status.passed': {uz: 'O\'tilgan', 'uz-cyrl': 'Ўтилган', ru: 'Пройдено'},
  'status.never_started': {uz: 'Boshlanmagan', 'uz-cyrl': 'Бошланмаган', ru: 'Не начато'},
  'status.active': {uz: 'Faol', 'uz-cyrl': 'Фаол', ru: 'Активный'},
  'status.started': {uz: 'Boshlangan', 'uz-cyrl': 'Бошланган', ru: 'Начато'},
  'status.in_progress': {uz: 'Jarayonda', 'uz-cyrl': 'Жараёнда', ru: 'В процессе'},
  'status.failed': {uz: 'Muvaffaqiyatsiz', 'uz-cyrl': 'Муваффақиятсиз', ru: 'Неудачно'},
  'status.expired': {uz: 'Muddati tugagan', 'uz-cyrl': 'Муддати тугаган', ru: 'Истек срок'},
  'status.cancelled': {uz: 'Bekor qilingan', 'uz-cyrl': 'Бекор қилинган', ru: 'Отменено'},
  'status.refunded': {uz: 'Qaytarilgan', 'uz-cyrl': 'Қайтарилган', ru: 'Возвращено'},
  'status.correct': {uz: 'To\'g\'ri', 'uz-cyrl': 'Тўғри', ru: 'Правильно'},
  'status.incorrect': {uz: 'Noto\'g\'ri', 'uz-cyrl': 'Нотўғри', ru: 'Неправильно'},
  'status.unanswered': {uz: 'Javob berilmagan', 'uz-cyrl': 'Жавоб берилмаган', ru: 'Нет ответа'},
  'status.unknown': {uz: 'Noma\'lum', 'uz-cyrl': 'Номаълум', ru: 'Неизвестно'},

  // Common UI elements
  'close': {uz: 'Yopish', 'uz-cyrl': 'Ёпиш', ru: 'Закрыть'},
  'cancel': {uz: 'Bekor qilish', 'uz-cyrl': 'Бекор қилиш', ru: 'Отменить'},
  'save': {uz: 'Saqlash', 'uz-cyrl': 'Сақлаш', ru: 'Сохранить'},
  'edit': {uz: 'Tahrirlash', 'uz-cyrl': 'Таҳрирлаш', ru: 'Редактировать'},
  'delete': {uz: 'O\'chirish', 'uz-cyrl': 'Ўчириш', ru: 'Удалить'},
  'confirm': {uz: 'Tasdiqlash', 'uz-cyrl': 'Тасдиқлаш', ru: 'Подтвердить'},
  'yes': {uz: 'Ha', 'uz-cyrl': 'Ҳа', ru: 'Да'},
  'no': {uz: 'Yo\'q', 'uz-cyrl': 'Йўқ', ru: 'Нет'},
  'ok': {uz: 'OK', 'uz-cyrl': 'ОК', ru: 'ОК'},
  'loading': {uz: 'Yuklanmoqda...', 'uz-cyrl': 'Юкланмоқда...', ru: 'Загрузка...'},
  'error': {uz: 'Xatolik', 'uz-cyrl': 'Хато', ru: 'Ошибка'},
  'success': {uz: 'Muvaffaqiyatli', 'uz-cyrl': 'Муваффақиятли', ru: 'Успешно'},
  'warning': {uz: 'Ogohlantirish', 'uz-cyrl': 'Огоҳлантириш', ru: 'Предупреждение'},
  'info': {uz: 'Ma\'lumot', 'uz-cyrl': 'Маълумот', ru: 'Информация'},

  // Categories Page
  'categories.title': {uz: 'Kategoriyalar', 'uz-cyrl': 'Категориялар', ru: 'Категории'},
  'categories.iqQuestions': {uz: 'Umumiy Kompetensiya', 'uz-cyrl': 'Умумий Компетенция', ru: 'Общая компетенция'},
  'categories.iqQuestionsDesc': {
    uz: 'Psixologiya, IQ va Xavfsizlik qoidalari bo\'yicha savollarni o\'z ichiga oladi. Fikr yuritish, xulq-atvor va asosiy xavfsizlik bilimlarini baholash uchun mo\'ljallangan. 5 ta savol asosiy ko\'nikmalarni tezkor tekshiradi.',
    'uz-cyrl': 'Психология, IQ ва Хавфсизлик қоидалари бўйича саволларни ўз ичига олади. Фикр юритиш, хулқ-атвор ва асосий хавфсизлик билимларини баҳолаш учун мўлжалланган. 5 та савол асосий кўникмаларни тезкор текширади.',
    ru: 'Включает вопросы по психологии, IQ и правилам безопасности. Предназначена для оценки мышления, поведения и знаний по базовой безопасности. Содержит 5 вопросов для быстрой проверки ключевых навыков.'
  },
  'categories.mainQuestions': {uz: 'Kasbiy Yo\'nalish', 'uz-cyrl': 'Касбий Йўналиш', ru: 'Профессиональная область'},
  'categories.mainQuestionsDesc': {
    uz: 'Mazmun tanlangan yo\'nalishga qarab belgilanadi: Suyultirilgan gaz yoki Tabiiy gaz. Maxsus bilimlar, amaliy ko\'nikmalar va soha standartlariga yo\'naltirilgan. 25 ta savol kasbiy kompetensiyani batafsil tekshiradi.',
    'uz-cyrl': 'Мазмун танланган йўналишга қараб белгиланади: Суюлтирилган газ ёки Табиий газ. Махсус билимлар, амалий кўникмалар ва соҳа стандартларига йўналтирилган. 25 та савол касбий компетенцияни батафсил текширади.',
    ru: 'Содержание зависит от выбранного направления: Сжиженный газ или Природный газ. Ориентирована на специализированные знания, практические навыки и отраслевые стандарты. Содержит 25 вопросов для детальной проверки профессиональной компетенции.'
  },
  'categories.additionalQuestions': {
    uz: 'Qo\'shimcha savollar',
    'uz-cyrl': 'Қўшимча саволлар',
    ru: 'Дополнительные вопросы'
  },
  'categories.additionalQuestionsDesc': {
    uz: 'Test uchun foydalanadigan har qanday YT bilan mashq qilishni unutmang. Agar siz bu yerda YT sozlamalarini sozlasangiz, test kunida bu qadamni takrorlashingiz kerak bo\'lishi mumkin.',
    'uz-cyrl': 'Тест учун фойдаланадиган ҳар қандай ЁТ билан машқ қилишни унутманг. Агар сиз бу ерда ЁТ созламаларини созласангиз, тест кунида бу қадамни такрорлашингиз керак бўлиши мумкин.',
    ru: 'Обязательно практикуйтесь с любыми ВТ, которые вы используете для тестирования. Если вы настроите параметры ВТ здесь, вам может потребоваться повторить этот шаг в день теста.'
  },
  'categories.regionalGasSupply': {
    uz: 'Hududiy Gaz Ta\'minotiga aloqadar',
    'uz-cyrl': 'Ҳудудий Газ Таъминотига алоқадар',
    ru: 'Связано с региональным газоснабжением'
  },
  'categories.regionalGasSupplyDesc': {
    uz: 'Biz mashq paytida qurilmangizni qulflamaymiz. Test kunida siz boshqa dasturlar yoki ilovalardan foydalanishdan cheklanadi.',
    'uz-cyrl': 'Биз машқ пайтида қурилманингизни қулфламаймиз. Тест кунида сиз бошқа дастурлар ёки иловалардан фойдаланишдан чекланади.',
    ru: 'Мы не блокируем ваше устройство во время практики. В день теста вам будет запрещено использовать другие программы или приложения.'
  },

  // User Profile Completion
  'profileCompletion.title': {
    uz: "Profilni to'ldiring",
    'uz-cyrl': 'Профилни тўлдиринг',
    ru: 'Заполните профиль',
  },
  'profileCompletion.subtitle': {
    uz: 'Iltimos, o\'z ma\'lumotlaringizni kiriting',
    'uz-cyrl': 'Илтимос, ўз маълумотларингизни киритинг',
    ru: 'Пожалуйста, введите свои данные'
  },
  'profileCompletion.name': {uz: 'To\'liq ism', 'uz-cyrl': 'Тўлиқ исм', ru: 'Полное имя'},
  'profileCompletion.namePlaceholder': {
    uz: 'Ismingizni kiriting',
    'uz-cyrl': 'Исмингизни киритинг',
    ru: 'Введите ваше имя'
  },
  'profileCompletion.branch': {uz: 'GTF', 'uz-cyrl': 'ГТФ', ru: 'ГТФ'},
  'profileCompletion.branchPlaceholder': {
    uz: 'GTF nomini kiriting',
    'uz-cyrl': 'ГТФ номини киритинг',
    ru: 'Введите название ГТФ'
  },
  'profileCompletion.selectBranch': {
    uz: 'GTFni tanlang',
    'uz-cyrl': 'ГТФни танланг',
    ru: 'Выберите ГТФ'
  },
  'profileCompletion.position': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'profileCompletion.positionPlaceholder': {
    uz: 'Lavozimingizni kiriting',
    'uz-cyrl': 'Лавозимингизни киритинг',
    ru: 'Введите вашу должность'
  },
  'profileCompletion.selectPosition': {
    uz: 'Lavozimni tanlang',
    'uz-cyrl': 'Лавозимни танланг',
    ru: 'Выберите должность'
  },
  'profileCompletion.save': {uz: 'Saqlash', 'uz-cyrl': 'Сақлаш', ru: 'Сохранить'},
  'profileCompletion.nameRequired': {
    uz: 'Ism kiritilishi shart',
    'uz-cyrl': 'Исм киритилиши шарт',
    ru: 'Имя обязательно'
  },
  'profileCompletion.branchRequired': {
    uz: 'GTF kiritilishi shart',
    'uz-cyrl': 'ГТФ киритилиши шарт',
    ru: 'ГТФ обязателен'
  },
  'profileCompletion.positionRequired': {
    uz: 'Lavozim kiritilishi shart',
    'uz-cyrl': 'Лавозим киритилиши шарт',
    ru: 'Должность обязательна'
  },
  'profileCompletion.region': {uz: 'Viloyat', 'uz-cyrl': 'Вилоят', ru: 'Область'},
  'profileCompletion.selectRegion': {
    uz: 'Viloyatni tanlang',
    'uz-cyrl': 'Вилоятни танланг',
    ru: 'Выберите область'
  },
  'profileCompletion.regionRequired': {
    uz: 'Viloyat tanlanishi shart',
    'uz-cyrl': 'Вилоят танланиши шарт',
    ru: 'Область обязательна'
  },
  'profileCompletion.saveSuccess': {
    uz: 'Profil muvaffaqiyatli saqlandi',
    'uz-cyrl': 'Профил муваффақиятли сақланди',
    ru: 'Профиль успешно сохранен'
  },
  'profileCompletion.saveError': {
    uz: 'Profilni saqlashda xatolik',
    'uz-cyrl': 'Профилни сақлашда хато',
    ru: 'Ошибка при сохранении профиля'
  },
  'profileCompletion.employeeLevelRequired': {
    uz: 'Ishchi darajasi tanlanishi shart',
    'uz-cyrl': 'Ишчи даражаси танланиши шарт',
    ru: 'Уровень сотрудника обязателен'
  },
  'profileCompletion.workDomainRequired': {
    uz: 'Gaz turi tanlanishi shart',
    'uz-cyrl': 'Газ тури танланиши шарт',
    ru: 'Тип газа обязателен'
  },

  // Logout
  'logout': {uz: 'Chiqish', 'uz-cyrl': 'Чиқиш', ru: 'Выйти'},

  // Auth Pages
  'auth.login': {uz: 'Login', 'uz-cyrl': 'Логин', ru: 'Логин'},
  'auth.phone': {uz: 'Telefon raqami', 'uz-cyrl': 'Телефон рақами', ru: 'Номер телефона'},
  'auth.phoneNumber': {uz: 'Telefon raqami', 'uz-cyrl': 'Телефон рақами', ru: 'Номер телефона'},
  'auth.phoneRequired': {
    uz: 'Telefon raqami kiritilishi shart',
    'uz-cyrl': 'Телефон рақами киритилиши шарт',
    ru: 'Номер телефона обязателен'
  },
  'auth.name': {uz: 'Ism', 'uz-cyrl': 'Исм', ru: 'Имя'},
  'auth.nameRequired': {uz: 'Ism kiritilishi shart', 'uz-cyrl': 'Исм киритилиши шарт', ru: 'Имя обязательно'},
  'auth.getCode': {uz: 'Kod olish', 'uz-cyrl': 'Код олиш', ru: 'Получить код'},
  'auth.fieldRequired': {uz: 'Maydon majburiy', 'uz-cyrl': 'Майдон мажбурий', ru: 'Поле обязательно'},
  'auth.invalidPhone': {uz: 'Noto\'g\'ri raqam', 'uz-cyrl': 'Нотўғри рақам', ru: 'Неверный номер'},
  'auth.phonePlaceholder': {uz: '+998', 'uz-cyrl': '+998', ru: '+998'},
  'auth.confirmLogin': {uz: 'Kirishni tasdiqlash', 'uz-cyrl': 'Киришни тасдиқлаш', ru: 'Подтверждение входа'},

  // New password-based auth
  'auth.loginPlaceholder': {uz: 'Loginni kiriting', 'uz-cyrl': 'Логинни киритинг', ru: 'Введите логин'},
  'auth.loginMinLength': {
    uz: 'Login kamida 1 belgidan iborat bo\'lishi kerak',
    'uz-cyrl': 'Логин камида 1 белгидан иборат бўлиши керак',
    ru: 'Логин должен содержать минимум 1 символ'
  },
  'auth.password': {uz: 'Parol', 'uz-cyrl': 'Парол', ru: 'Пароль'},
  'auth.passwordRequired': {uz: 'Parol kiritilishi shart', 'uz-cyrl': 'Парол киритилиши шарт', ru: 'Пароль обязателен'},
  'auth.passwordPlaceholder': {uz: 'Parolingizni kiriting', 'uz-cyrl': 'Паролингизни киритинг', ru: 'Введите пароль'},
  'auth.passwordMinLength': {
    uz: 'Parol kamida 6 belgidan iborat bo\'lishi kerak',
    'uz-cyrl': 'Парол камида 6 белгидан иборат бўлиши керак',
    ru: 'Пароль должен содержать минимум 6 символов'
  },
  'auth.passwordsDoNotMatch': {
    uz: 'Parollar mos kelmaydi',
    'uz-cyrl': 'Пароллар мос келмайди',
    ru: 'Пароли не совпадают'
  },
  'auth.confirmPassword': {uz: 'Parolni tasdiqlash', 'uz-cyrl': 'Паролни тасдиқлаш', ru: 'Подтверждение пароля'},
  'auth.confirmPasswordRequired': {
    uz: 'Parolni tasdiqlash majburiy',
    'uz-cyrl': 'Паролни тасдиқлаш мажбурий',
    ru: 'Подтверждение пароля обязательно'
  },
  'auth.confirmPasswordPlaceholder': {
    uz: 'Parolni qayta kiriting',
    'uz-cyrl': 'Паролни қайта киритинг',
    ru: 'Повторите пароль'
  },
  'auth.loginError': {
    uz: 'Kirishda xatolik yuz berdi. Texnik yordamga murojaat qiling yoki keyinroq urinib ko\'ring.',
    'uz-cyrl': 'Киришда хатолик юз берди. Техник ёрдамга муроожаат қилинг ёки кейинроқ уриниб кўринг.',
    ru: 'Ошибка при входе. Обратитесь в тех. поддержку или повторите позже.'
  },
  'auth.registerError': {
    uz: 'Ro\'yxatdan o\'tishda xatolik yuz berdi. Texnik yordamga murojaat qiling yoki keyinroq urinib ko\'ring.',
    'uz-cyrl': 'Рўйхатдан ўтишда хатолик юз берди. Техник ёрдамга муроожаат қилинг ёки кейинроқ уриниб кўринг.',
    ru: 'Ошибка при регистрации. Обратитесь в тех. поддержку или повторите позже.'
  },
  'auth.register': {uz: 'Ro\'yxatdan o\'tish', 'uz-cyrl': 'Рўйхатдан ўтиш', ru: 'Регистрация'},
  'auth.fullName': {uz: 'To\'liq ism', 'uz-cyrl': 'Тўлиқ исм', ru: 'Полное имя'},
  'auth.fullNamePlaceholder': {
    uz: 'To\'liq ismingizni kiriting',
    'uz-cyrl': 'Тўлиқ исмингизни киритинг',
    ru: 'Введите полное имя'
  },
  'auth.nameMinLength': {
    uz: 'Ism kamida 2 belgidan iborat bo\'lishi kerak',
    'uz-cyrl': 'Исм камида 2 белгидан иборат бўлиши керак',
    ru: 'Имя должно содержать минимум 2 символа'
  },
  'auth.position': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'auth.selectPosition': {uz: 'Lavozimni tanlang', 'uz-cyrl': 'Лавозимни танланг', ru: 'Выберите должность'},
  'auth.branch': {uz: 'Boshqarma / Bo\'lim', 'uz-cyrl': 'Бошқарма / Бўлим', ru: 'Управление / Отдел'},
  'auth.selectBranch': {
    uz: 'Boshqarma / Bo\'limni  tanlang',
    'uz-cyrl': 'Бошқарма / Бўлимни танланг',
    ru: 'Выберите управление / отдел'
  },
  'auth.gtf': {uz: 'Tashkilot', 'uz-cyrl': 'Ташкилот', ru: 'Организация'},
  'auth.selectGtf': {uz: 'Tashkilotni tanlang', 'uz-cyrl': 'Ташкилотни танланг', ru: 'Выберите организацию'},
  'auth.noAccount': {uz: 'Hisobingiz yo\'qmi?', 'uz-cyrl': 'Ҳисобингиз йўқми?', ru: 'Нет аккаунта?'},
  'auth.haveAccount': {uz: 'Hisobingiz bormi?', 'uz-cyrl': 'Ҳисобингиз борми?', ru: 'Есть аккаунт?'},
  'auth.optional': {uz: 'ixtiyoriy', 'uz-cyrl': 'ихтиёрий', ru: 'необязательно'},
  'auth.fetch': {uz: 'Yuklash', 'uz-cyrl': 'Юклаш', ru: 'Загрузить'},
  'auth.generatePassword': {uz: 'Yaratish', 'uz-cyrl': 'Яратиш', ru: 'Сгенерировать'},
  'auth.pinflEmpty': {uz: 'PINFL raqamini kiriting', 'uz-cyrl': 'ПИНФЛ рақамини киритинг', ru: 'Введите ПИНФЛ'},
  'auth.pinflNotFound': {
    uz: "Bu PINFL bo'yicha xodim topilmadi. Raqamni tekshiring.",
    'uz-cyrl': 'Бу ПИНФЛ бўйича ходим топилмади. Рақамни текширинг.',
    ru: 'Сотрудник с таким ПИНФЛ не найден. Проверьте номер.',
  },
  'auth.orgName': {uz: 'Tashkilot nomi', 'uz-cyrl': 'Ташкилот номи', ru: 'Название организации'},
  'auth.department': {uz: 'Bo\'lim', 'uz-cyrl': 'Бўлим', ru: 'Отдел'},

  // Additional Information Form
  'additionalInfo.title': {uz: 'Qo\'shimcha ma\'lumot', 'uz-cyrl': 'Қўшимча маълумот', ru: 'Дополнительная информация'},
  'additionalInfo.name': {uz: 'Ism', 'uz-cyrl': 'Исм', ru: 'Имя'},
  'additionalInfo.position': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'additionalInfo.gasType': {uz: 'Gaz turi', 'uz-cyrl': 'Газ тури', ru: 'Gaz turi'},
  'additionalInfo.region': {uz: 'Qaysi viloyat', 'uz-cyrl': 'Қайси вилоят', ru: 'Какой регион'},
  'additionalInfo.namePlaceholder': {uz: 'Mardon', 'uz-cyrl': 'Мардон', ru: 'Mardon'},
  'additionalInfo.positionPlaceholder': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'additionalInfo.naturalGas': {uz: 'Tabiiy gaz', 'uz-cyrl': 'Табиий газ', ru: 'Tabiy gaz'},
  'additionalInfo.tashkent': {uz: 'Toshkent', 'uz-cyrl': 'Тошкент', ru: 'Ташкент'},
  'additionalInfo.enter': {uz: 'Kirish', 'uz-cyrl': 'Кириш', ru: 'Войти'},
  'additionalInfo.nameRequired': {uz: 'Ism kiritilishi shart', 'uz-cyrl': 'Исм киритилиши шарт', ru: 'Имя обязательно'},
  'additionalInfo.positionRequired': {
    uz: 'Lavozim tanlanishi shart',
    'uz-cyrl': 'Лавозим танланиши шарт',
    ru: 'Должность обязательна'
  },
  'additionalInfo.gasTypeRequired': {
    uz: 'Gaz turi tanlanishi shart',
    'uz-cyrl': 'Газ тури танланиши шарт',
    ru: 'Тип газа обязателен'
  },
  'additionalInfo.regionRequired': {
    uz: 'Viloyat tanlanishi shart',
    'uz-cyrl': 'Вилоят танланиши шарт',
    ru: 'Регион обязателен'
  },

  // Settings Modal
  'settings.title': {uz: 'Sozlamalar', 'uz-cyrl': 'Созламалар', ru: 'Настройки'},
  'settings.fullName': {uz: 'To\'liq ism', 'uz-cyrl': 'Тўлиқ исм', ru: 'ФИО'},
  'settings.branch': {uz: 'GTF', 'uz-cyrl': 'ГТФ', ru: 'ГТФ'},
  'settings.position': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'settings.fullNamePlaceholder': {uz: 'To\'liq ism', 'uz-cyrl': 'Тўлиқ исм', ru: 'ФИО'},
  'settings.branchPlaceholder': {uz: 'GTF', 'uz-cyrl': 'ГТФ', ru: 'ГТФ'},
  'settings.positionPlaceholder': {uz: 'Lavozim', 'uz-cyrl': 'Лавозим', ru: 'Должность'},
  'settings.save': {uz: 'Saqlash', 'uz-cyrl': 'Сақлаш', ru: 'Сохранить'},
  'settings.logout': {uz: 'Hisobdan chiqish', 'uz-cyrl': 'Ҳисобдан чиқиш', ru: 'Выйти'},
  'settings.fullNameRequired': {
    uz: 'To\'liq ism kiritilishi shart',
    'uz-cyrl': 'Тўлиқ исм киритилиши шарт',
    ru: 'ФИО обязательно'
  },
  'settings.branchRequired': {
    uz: 'GTF tanlanishi shart',
    'uz-cyrl': 'ГТФ танланиши шарт',
    ru: 'ГТФ обязателен'
  },
  'settings.positionRequired': {
    uz: 'Lavozim tanlanishi shart',
    'uz-cyrl': 'Лавозим танланиши шарт',
    ru: 'Должность обязательна'
  },
  'settings.saveSuccess': {
    uz: 'Ma\'lumotlar muvaffaqiyatli saqlandi',
    'uz-cyrl': 'Маълумотлар муваффақиятли сақланди',
    ru: 'Данные успешно сохранены'
  },
  'settings.saveError': {
    uz: 'Ma\'lumotlarni saqlashda xatolik',
    'uz-cyrl': 'Маълумотларни сақлашда хато',
    ru: 'Ошибка при сохранении данных'
  },
  'settings.employeeLevelRequired': {
    uz: 'Ishchi darajasi tanlanishi shart',
    'uz-cyrl': 'Ишчи даражаси танланиши шарт',
    ru: 'Уровень сотрудника обязателен'
  },
  'settings.workDomainRequired': {
    uz: 'Gaz turi tanlanishi shart',
    'uz-cyrl': 'Газ тури танланиши шарт',
    ru: 'Тип газа обязателен'
  },
  'settings.employeeLevel': {
    uz: 'Ishchi darajasi',
    'uz-cyrl': 'Ишчи даражаси',
    ru: 'Уровень сотрудника'
  },
  'settings.workDomain': {
    uz: 'Gaz turi',
    'uz-cyrl': 'Газ тури',
    ru: 'Тип газа'
  },
  'settings.selectPosition': {
    uz: 'Lavozimni tanlang',
    'uz-cyrl': 'Лавозимни танланг',
    ru: 'Выберите должность'
  },
  'settings.selectAdministration': {
    uz: 'GTFni tanlang',
    'uz-cyrl': 'ГТФни танланг',
    ru: 'Выберите ГТФ'
  },
  'settings.usefulGuides': {
    uz: 'Foydali qollanmalar royxati',
    'uz-cyrl': 'Фойдали қолланмалар рўйхати',
    ru: 'Список полезных руководств'
  },

  // Administration Options
  'admin.administration1': {
    uz: 'GTF',
    'uz-cyrl': 'ГТФ',
    ru: 'ГТФ'
  },
  'admin.administration2': {
    uz: 'GTF 2',
    'uz-cyrl': 'ГТФ 2',
    ru: 'ГТФ 2'
  },
  'admin.administration3': {
    uz: 'GTF 3',
    'uz-cyrl': 'ГТФ 3',
    ru: 'ГТФ 3'
  },

  // Position Options
  'position.position1': {
    uz: 'Lavozim 1',
    'uz-cyrl': 'Лавозим 1',
    ru: 'Должность 1'
  },
  'position.position2': {
    uz: 'Lavozim 2',
    'uz-cyrl': 'Лавозим 2',
    ru: 'Должность 2'
  },
  'position.position3': {
    uz: 'Lavozim 3',
    'uz-cyrl': 'Лавозим 3',
    ru: 'Должность 3'
  },

  // Auth Layout
  'auth.contactSpecialist': {
    uz: 'Mutaxassis bilan bog\'lanish',
    'uz-cyrl': 'Мутахассис билан боғланиш',
    ru: 'Связь со специалистом'
  },
  'auth.offer': {
    uz: 'Taklif',
    'uz-cyrl': 'Таклиф',
    ru: 'Оферта'
  },

  // DataTable
  'table.results': {
    uz: 'Natijalar',
    'uz-cyrl': 'Натижалар',
    ru: 'Результаты'
  },

  // Timer
  'timer.minutes': {uz: 'daq', 'uz-cyrl': 'дақ', ru: 'мин'},
  'timer.noTime': {uz: '--:--', 'uz-cyrl': '--:--', ru: '--:--'},
  'timer.expired': {uz: '00:00', 'uz-cyrl': '00:00', ru: '00:00'},

  // Question Card
  'question.number': {uz: 'Savol', 'uz-cyrl': 'Савол', ru: 'Вопрос'},
  'question.typeAnswer': {uz: 'Javobingizni yozing...', 'uz-cyrl': 'Жавобингизни ёзинг...', ru: 'Введите ваш ответ...'},

  // Job Positions
  'position.manager': {uz: 'Menejer', 'uz-cyrl': 'Менежер', ru: 'Менеджер'},
  'position.engineer': {uz: 'Muhandis', 'uz-cyrl': 'Муҳандис', ru: 'Инженер'},
  'position.technician': {uz: 'Texnik', 'uz-cyrl': 'Техник', ru: 'Техник'},
  'position.supervisor': {uz: 'Nazoratchi', 'uz-cyrl': 'Назоратчи', ru: 'Супервайзер'},
  'position.operator': {uz: 'Operator', 'uz-cyrl': 'Оператор', ru: 'Оператор'},
  'position.specialist': {uz: 'Mutaxassis', 'uz-cyrl': 'Мутахассис', ru: 'Специалист'},
  'position.analyst': {uz: 'Tahlilchi', 'uz-cyrl': 'Таҳлилчи', ru: 'Аналитик'},

  // Regions
  'region.navoi': {uz: 'Navoiy', 'uz-cyrl': 'Навоий', ru: 'Навои'},
  'region.tashkent': {uz: 'Toshkent', 'uz-cyrl': 'Тошкент', ru: 'Ташкент'},
  'region.samarkand': {uz: 'Samarqand', 'uz-cyrl': 'Самарқанд', ru: 'Самарканд'},
  'region.bukhara': {uz: 'Buxoro', 'uz-cyrl': 'Бухоро', ru: 'Бухара'},
  'region.namangan': {uz: 'Namangan', 'uz-cyrl': 'Наманган', ru: 'Наманган'},
  'region.andijan': {uz: 'Andijon', 'uz-cyrl': 'Андижон', ru: 'Андижан'},
  'region.fergana': {uz: 'Farg\'ona', 'uz-cyrl': 'Фарғона', ru: 'Фергана'},
  'region.kashkadarya': {uz: 'Qashqadaryo', 'uz-cyrl': 'Қашқадарё', ru: 'Кашкадарья'},
  'region.surkhandarya': {uz: 'Surxondaryo', 'uz-cyrl': 'Сурхондарё', ru: 'Сурхандарья'},
  'region.khorezm': {uz: 'Xorazm', 'uz-cyrl': 'Хоразм', ru: 'Хорезм'},
  'region.karakalpakstan': {uz: 'Qoraqalpog\'iston', 'uz-cyrl': 'Қорақалпоғистон', ru: 'Каракалпакстан'},
  'region.jizzakh': {uz: 'Jizzax', 'uz-cyrl': 'Жиззах', ru: 'Джизак'},
  'region.sirdarya': {uz: 'Sirdaryo', 'uz-cyrl': 'Сирдарё', ru: 'Сырдарья'},
  'region.tashkentRegion': {uz: 'Toshkent viloyati', 'uz-cyrl': 'Тошкент вилояти', ru: 'Ташкентская область'},

  // Progress Bar
  'progress.iqQuestions': {uz: 'IQ savollari', 'uz-cyrl': 'IQ саволлари', ru: 'IQ вопросы'},
  'progress.mainQuestions': {uz: 'Asosiy savollar', 'uz-cyrl': 'Асосий саволлар', ru: 'Основные вопросы'},
  'progress.additionalQuestions': {
    uz: 'Qo\'shimcha savollar',
    'uz-cyrl': 'Қўшимча саволлар',
    ru: 'Дополнительные вопросы'
  },
  'progress.regionalGasSupply': {
    uz: 'Hududiy Gaz Ta\'minotiga aloqadar',
    'uz-cyrl': 'Ҳудудий Газ Таъминотига алоқадар',
    ru: 'Связано с региональным газоснабжением'
  },

  // Survey Selection Page
  'surveySelection.title': {
    uz: 'Testni tanlang',
    'uz-cyrl': 'Тестни танланг',
    ru: 'Выберите тест'
  },
  'surveySelection.description': {
    uz: "Ro'yxatdan topshirmoqchi bo'lgan testni tanlang.",
    'uz-cyrl': 'Рўйхатдан топширмоқчи бўлган тестни танланг.',
    ru: 'Выберите из списка тест, который хотите пройти.'
  },
  'surveySelection.noSurveySelected': {
    uz: 'Iltimos, testni tanlang',
    'uz-cyrl': 'Илтимос, тестни танланг',
    ru: 'Пожалуйста, выберите тест'
  },
  'surveySelection.selectedCount': {
    uz: '{count} ta so\'rov tanlandi',
    'uz-cyrl': '{count} та сўров танланди',
    ru: 'Выбрано опросов: {count}'
  },
  'surveySelection.noSurveys': {
    uz: "Hozircha mavjud testlar yo'q",
    'uz-cyrl': 'Ҳозирча мавжуд тестлар йўқ',
    ru: 'Сейчас нет доступных тестов'
  },
  'surveySelection.timeLimit': {
    uz: 'Vaqt cheklovi',
    'uz-cyrl': 'Вақт чеклови',
    ru: 'Ограничение времени'
  },
  'surveySelection.questions': {
    uz: 'Savollar',
    'uz-cyrl': 'Саволлар',
    ru: 'Вопросы'
  },
  'surveySelection.totalQuestions': {
    uz: 'Jami',
    'uz-cyrl': 'Жами',
    ru: 'Всего'
  },
  'surveySelection.startTest': {
    uz: 'Testni boshlash',
    'uz-cyrl': 'Тестни бошлаш',
    ru: 'Начать тест'
  },
  'surveySelection.startError': {
    uz: "Testni boshlab bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Тестни бошлаб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось начать тест. Попробуйте ещё раз.'
  },
  'loading.surveys': {
    uz: 'Testlar yuklanmoqda',
    'uz-cyrl': 'Тестлар юкланмоқда',
    ru: 'Загрузка тестов'
  },

  // Common UI elements
  'common.back': {
    uz: 'Orqaga',
    'uz-cyrl': 'Орқага',
    ru: 'Назад'
  },
  'common.cancel': {
    uz: 'Bekor qilish',
    'uz-cyrl': 'Бекор қилиш',
    ru: 'Отмена'
  },
  'common.minutes': {
    uz: 'daqiqa',
    'uz-cyrl': 'дақиқа',
    ru: 'мин'
  },

  // Guides Page
  'guides.title': {
    uz: 'Foydali qo\'llanmalar',
    'uz-cyrl': 'Фойдали қўлланмалар',
    ru: 'Полезные руководства'
  },
  'guides.subtitle': {
    uz: 'Kerakli bo\'limni tanlang',
    'uz-cyrl': 'Керакли бўлимни танланг',
    ru: 'Выберите нужный раздел'
  },
  'guides.back': {
    uz: 'Orqaga',
    'uz-cyrl': 'Орқага',
    ru: 'Назад'
  },
  'guides.home': {
    uz: 'Bosh sahifa',
    'uz-cyrl': 'Бош саҳифа',
    ru: 'Главная'
  },
  'guides.placeholder': {
    uz: 'Havolalar tez orada beriladi',
    'uz-cyrl': 'Ҳаволалар тез орада берилади',
    ru: 'Ссылки будут добавлены в ближайшее время'
  },
  'guides.download': {
    uz: 'Yuklab olish',
    'uz-cyrl': 'Юклаб олиш',
    ru: 'Скачать'
  },
  'guides.error': {
    uz: 'Ma\'lumotlarni yuklashda xatolik yuz berdi',
    'uz-cyrl': 'Маълумотларни юклашда хатолик юз берди',
    ru: 'Произошла ошибка при загрузке данных'
  },
  'guides.retry': {
    uz: 'Qayta urinish',
    'uz-cyrl': 'Қайта уриниш',
    ru: 'Повторить'
  },
  'guides.view': {
    uz: 'Ko\'rish',
    'uz-cyrl': 'Кўриш',
    ru: 'Просмотр'
  },
  'guides.close': {
    uz: 'Yopish',
    'uz-cyrl': 'Ёпиш',
    ru: 'Закрыть'
  },
  // ---- Redesigned interface (navigation, theme, shared labels) ----
  'nav.main': {uz: 'Asosiy menyu', 'uz-cyrl': 'Асосий меню', ru: 'Основное меню'},
  'nav.results': {uz: 'Natijalarim', 'uz-cyrl': 'Натижаларим', ru: 'Мои результаты'},
  'nav.tests': {uz: 'Testlar', 'uz-cyrl': 'Тестлар', ru: 'Тесты'},
  'nav.guides': {uz: "Qo'llanmalar", 'uz-cyrl': 'Қўлланмалар', ru: 'Материалы'},
  'nav.rules': {uz: 'Qoidalar', 'uz-cyrl': 'Қоидалар', ru: 'Правила'},
  'nav.employees': {uz: 'Xodimlar', 'uz-cyrl': 'Ходимлар', ru: 'Сотрудники'},
  'nav.newCandidate': {uz: 'Yangi kandidat', 'uz-cyrl': 'Янги кандидат', ru: 'Новый кандидат'},
  'theme.toDark': {uz: "Tungi rejimga o'tish", 'uz-cyrl': 'Тунги режимга ўтиш', ru: 'Включить тёмную тему'},
  'theme.toLight': {uz: "Kunduzgi rejimga o'tish", 'uz-cyrl': 'Кундузги режимга ўтиш', ru: 'Включить светлую тему'},
  'language.label': {uz: 'Til', 'uz-cyrl': 'Тил', ru: 'Язык'},
  'header.account': {uz: 'Hisob menyusi', 'uz-cyrl': 'Ҳисоб менюси', ru: 'Меню аккаунта'},
  'settings.organization': {uz: 'Tashkilot', 'uz-cyrl': 'Ташкилот', ru: 'Организация'},
  'settings.department': {uz: "Bo'lim", 'uz-cyrl': 'Бўлим', ru: 'Подразделение'},

  'auth.signIn': {uz: 'Kirish', 'uz-cyrl': 'Кириш', ru: 'Войти'},
  'auth.signInTitle': {uz: 'Tizimga kirish', 'uz-cyrl': 'Тизимга кириш', ru: 'Вход в систему'},
  'auth.signInLead': {uz: 'Login va parolingizni kiriting.', 'uz-cyrl': 'Логин ва паролингизни киритинг.', ru: 'Введите логин и пароль.'},
  'auth.showPassword': {uz: "Parolni ko'rsatish", 'uz-cyrl': 'Паролни кўрсатиш', ru: 'Показать пароль'},
  'auth.hidePassword': {uz: 'Parolni yashirish', 'uz-cyrl': 'Паролни яшириш', ru: 'Скрыть пароль'},
  'auth.sideTitle': {
    uz: 'Xodimlar bilimini tekshirish platformasi',
    'uz-cyrl': 'Ходимлар билимини текшириш платформаси',
    ru: 'Платформа проверки знаний сотрудников'
  },
  'auth.sideFactCamera': {
    uz: "Test veb-kamera nazorati ostida o'tadi.",
    'uz-cyrl': 'Тест веб-камера назорати остида ўтади.',
    ru: 'Тест проходит под контролем веб-камеры.'
  },
  'auth.sideFactFace': {
    uz: 'Boshlashdan oldin yuzingiz tekshiriladi.',
    'uz-cyrl': 'Бошлашдан олдин юзингиз текширилади.',
    ru: 'Перед началом система проверит ваше лицо.'
  },
  'auth.sideFactResults': {
    uz: 'Natijalar shaxsiy kabinetingizda saqlanadi.',
    'uz-cyrl': 'Натижалар шахсий кабинетингизда сақланади.',
    ru: 'Результаты сохраняются в личном кабинете.'
  },

  'history.test': {uz: 'Test', 'uz-cyrl': 'Тест', ru: 'Тест'},
  'history.date': {uz: 'Sana', 'uz-cyrl': 'Сана', ru: 'Дата'},
  'history.attempt': {uz: 'Urinish', 'uz-cyrl': 'Уриниш', ru: 'Попытка'},
  'history.status': {uz: 'Holat', 'uz-cyrl': 'Ҳолат', ru: 'Статус'},
  'profile.details': {uz: 'Batafsil', 'uz-cyrl': 'Батафсил', ru: 'Подробнее'},
  'profile.lastResult': {uz: 'Oxirgi natija', 'uz-cyrl': 'Охирги натижа', ru: 'Последний результат'},
  'verdict.failed': {uz: "O'tmadi", 'uz-cyrl': 'Ўтмади', ru: 'Не сдан'},
  'verdict.conditional': {uz: "Shartli o'tdi", 'uz-cyrl': 'Шартли ўтди', ru: 'Сдан условно'},
  'verdict.passed': {uz: "O'tdi", 'uz-cyrl': 'Ўтди', ru: 'Сдан'},
  'surveySelection.passingScore': {uz: "O'tish bali", 'uz-cyrl': 'Ўтиш бали', ru: 'Проходной балл'},
  'surveySelection.faceVerifyError': {
    uz: "Yuzni tekshirib bo'lmadi. Qayta urinib ko'ring.",
    'uz-cyrl': 'Юзни текшириб бўлмади. Қайта уриниб кўринг.',
    ru: 'Не удалось проверить лицо. Попробуйте ещё раз.'
  },
  'surveySelection.faceRequired': {
    uz: "Testni boshlash uchun yuz tekshiruvidan o'tish kerak.",
    'uz-cyrl': 'Тестни бошлаш учун юз текширувидан ўтиш керак.',
    ru: 'Чтобы начать тест, нужно пройти проверку лица.'
  },
  'prestart.title': {uz: 'Boshlashdan oldin', 'uz-cyrl': 'Бошлашдан олдин', ru: 'Перед началом'},
  'prestart.chooseTest': {uz: "Avval ro'yxatdan testni tanlang.", 'uz-cyrl': 'Аввал рўйхатдан тестни танланг.', ru: 'Сначала выберите тест из списка.'},
  'prestart.camera': {
    uz: "Test boshlanishidan oldin kamera orqali yuzingiz tekshiriladi. Brauzer so'raganda kameraga ruxsat bering.",
    'uz-cyrl': 'Тест бошланишидан олдин камера орқали юзингиз текширилади. Браузер сўраганда камерага рухсат беринг.',
    ru: 'Перед началом теста система проверит ваше лицо через камеру. Разрешите доступ к камере, когда браузер спросит.'
  },
  'prestart.monitoring': {uz: 'Test davomida nazorat', 'uz-cyrl': 'Тест давомида назорат', ru: 'Контроль во время теста'},
  'prestart.rule.no_face': {uz: "Yuz kadrda ko'rinmasa", 'uz-cyrl': 'Юз кадрда кўринмаса', ru: 'Лицо не видно в кадре'},
  'prestart.rule.multiple_face': {uz: "Kadrda bir nechta odam bo'lsa", 'uz-cyrl': 'Кадрда бир нечта одам бўлса', ru: 'В кадре несколько человек'},
  'prestart.rule.one_face': {uz: "Kadrda boshqa odam bo'lsa", 'uz-cyrl': 'Кадрда бошқа одам бўлса', ru: 'В кадре другой человек'},
  'prestart.rule.switch_tab': {uz: "Boshqa oyna yoki varaqqa o'tilsa", 'uz-cyrl': 'Бошқа ойна ёки вараққа ўтилса', ru: 'Переход в другое окно или вкладку'},
  'prestart.limit': {uz: '{count}-martada test tugatiladi', 'uz-cyrl': '{count}-мартада тест тугатилади', ru: 'на {count}-й раз тест завершается'},
  'prestart.recorded': {uz: 'qayd etiladi', 'uz-cyrl': 'қайд этилади', ru: 'фиксируется'},
  'routeError.title': {uz: "Sahifani ochib bo'lmadi", 'uz-cyrl': 'Саҳифани очиб бўлмади', ru: 'Не удалось открыть страницу'},
  'routeError.text': {
    uz: "Sayt yangilangan yoki internet aloqasi uzilgan bo'lishi mumkin. Sahifani qayta yuklang.",
    'uz-cyrl': 'Сайт янгиланган ёки интернет алоқаси узилган бўлиши мумкин. Саҳифани қайта юкланг.',
    ru: 'Возможно, сайт обновился или пропал интернет. Обновите страницу.'
  },
  'routeError.notFoundTitle': {uz: 'Sahifa topilmadi', 'uz-cyrl': 'Саҳифа топилмади', ru: 'Страница не найдена'},
  'routeError.notFoundText': {
    uz: "Bunday manzil yo'q. Havola noto'g'ri yozilgan bo'lishi mumkin.",
    'uz-cyrl': 'Бундай манзил йўқ. Ҳавола нотўғри ёзилган бўлиши мумкин.',
    ru: 'Такого адреса нет. Возможно, ссылка набрана с ошибкой.'
  },
  'routeError.reload': {uz: 'Qayta yuklash', 'uz-cyrl': 'Қайта юклаш', ru: 'Обновить страницу'},
  'routeError.home': {uz: 'Bosh sahifa', 'uz-cyrl': 'Бош саҳифа', ru: 'На главную'},
  'exam.timeLeft': {uz: 'Qolgan vaqt', 'uz-cyrl': 'Қолган вақт', ru: 'Осталось времени'},
  'exam.camera': {uz: 'Kamera', 'uz-cyrl': 'Камера', ru: 'Камера'},
  'exam.cameraOn': {uz: 'Yozilmoqda', 'uz-cyrl': 'Ёзилмоқда', ru: 'Идёт запись'},
  'exam.cameraWaiting': {uz: 'Ulanmoqda…', 'uz-cyrl': 'Уланмоқда…', ru: 'Подключение…'},
  'exam.cameraHint': {
    uz: "Yuzingiz kadrda to'liq ko'rinib tursin.",
    'uz-cyrl': 'Юзингиз кадрда тўлиқ кўриниб турсин.',
    ru: 'Держите лицо полностью в кадре.'
  },
  'question.multipleHint': {
    uz: 'Bir nechta javobni belgilash mumkin.',
    'uz-cyrl': 'Бир нечта жавобни белгилаш мумкин.',
    ru: 'Можно выбрать несколько ответов.'
  },
  'test.continue': {uz: 'Testni davom ettirish', 'uz-cyrl': 'Тестни давом эттириш', ru: 'Продолжить тест'},
  'test.finishConfirmTitle': {uz: 'Testni yakunlaysizmi?', 'uz-cyrl': 'Тестни якунлайсизми?', ru: 'Завершить тест?'},
  'test.finishConfirmAll': {
    uz: "Yakunlagandan keyin javoblarni o'zgartirib bo'lmaydi.",
    'uz-cyrl': 'Якунлагандан кейин жавобларни ўзгартириб бўлмайди.',
    ru: 'После завершения изменить ответы будет нельзя.'
  },
  'test.finishConfirmUnanswered': {
    uz: "Javob berilmagan savollar: {count} ta. Yakunlagandan keyin ularga qaytib bo'lmaydi.",
    'uz-cyrl': 'Жавоб берилмаган саволлар: {count} та. Якунлагандан кейин уларга қайтиб бўлмайди.',
    ru: 'Вопросов без ответа: {count}. После завершения вернуться к ним будет нельзя.'
  },
  'test.goToUnanswered': {
    uz: "Javob berilmagan savolga o'tish",
    'uz-cyrl': 'Жавоб берилмаган саволга ўтиш',
    ru: 'Перейти к вопросу без ответа'
  },
  'test.lastAnswerTitle': {uz: 'Oxirgi javob', 'uz-cyrl': 'Охирги жавоб', ru: 'Последний ответ'},
  'test.lastAnswerText': {
    uz: "Bu javobsiz qolgan oxirgi savol. Javob yuborilgach test yakunlanadi va javoblarni o'zgartirib bo'lmaydi.",
    'uz-cyrl': 'Бу жавобсиз қолган охирги савол. Жавоб юборилгач тест якунланади ва жавобларни ўзгартириб бўлмайди.',
    ru: 'Это последний вопрос без ответа. После отправки тест завершится, и изменить ответы будет нельзя.'
  },
  'test.submitAndFinish': {uz: 'Javob berish va yakunlash', 'uz-cyrl': 'Жавоб бериш ва якунлаш', ru: 'Ответить и завершить'},
  'test.saveError': {
    uz: "Javob saqlanmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.",
    'uz-cyrl': 'Жавоб сақланмади. Интернет алоқасини текшириб, қайта уриниб кўринг.',
    ru: 'Ответ не сохранён. Проверьте интернет и попробуйте ещё раз.'
  },

};

Object.assign(dictionary, authStrings, moderatorStrings, resultsStrings);

type I18nContextValue = {
  lang: LanguageCode;
  setLang: (l: LanguageCode) => void;
  t: (key: keyof typeof dictionary | string, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export const I18nProvider: FC<{ children: ReactNode; }> = ({children}) => {
  // Read the saved language at once, so the first paint is already in it
  const [lang, setLangState] = useState<LanguageCode>(() => {
    const stored = localStorage.getItem('lang');
    return stored === 'uz' || stored === 'uz-cyrl' || stored === 'ru' ? stored : 'uz';
  });

  // Tell the browser and screen readers which language the page is in
  useEffect(() => {
    document.documentElement.lang = lang === 'ru' ? 'ru' : lang === 'uz-cyrl' ? 'uz-Cyrl' : 'uz';
  }, [lang]);

  const setLang = (l: LanguageCode) => {
    setLangState(l);
    localStorage.setItem('lang', l);
  };

  const value = useMemo<I18nContextValue>(() => ({
    lang,
    setLang,
    t: (key, params) => {
      const dictionaryEntry = dictionary?.[key as keyof typeof dictionary];
      let text = dictionaryEntry?.[lang] ?? (typeof key === 'string' ? key : '');
      if (params) {
        Object.entries(params).forEach(([paramKey, paramValue]) => {
          text = text.replace(`{${paramKey}}`, String(paramValue));
        });
      }
      return text;
    },
  }), [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}



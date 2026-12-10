import type { User } from '../api/generated/models/user';

/** Position of the signed-in person in the current language, from the employee record first. */
export const positionOf = (user: User | undefined, lang: string): string => {
  if (!user) return '';
  const employeePosition = (user as any).employee_data?.position;
  if (employeePosition) return employeePosition;

  const localized =
    lang === 'uz'
      ? (user.position_name_uz || user.position_name_uz_cyrl || user.position_name_ru || user.position_name)
      : lang === 'uz-cyrl'
        ? (user.position_name_uz_cyrl || user.position_name_uz || user.position_name_ru || user.position_name)
        : (user.position_name_ru || user.position_name_uz || user.position_name_uz_cyrl || user.position_name);
  if (localized) return localized;

  return (user as any).position ? String((user as any).position) : '';
};

/** What the backend accepts as a phone number (User.phone): digits, spaces, brackets and dashes. */
export const isPhoneNumber = (value: string): boolean => /^\+?[0-9(][0-9 ()-]{5,30}$/.test(value.trim());

import type { FC } from 'react';
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useUpdateUserProfile } from "../../api/auth.ts";
import { useUsersMeRetrieve } from "../../api/generated/respondentWebAPI";
import { FormButton } from "./FormButton.tsx";
import { useI18n } from "../../i18n";
import { Notice } from "../ui";

interface Props {
  className?: string;
}

type ProfileFormValues = {
  name: string;
  region: string;
  employee_level: 'junior' | 'engineer';
  work_domain: 'natural_gas' | 'lpg_gas';
};

// Profile fields the generated User type leaves out (region) or describes more loosely
type ProfileFields = Partial<Pick<ProfileFormValues, 'region' | 'employee_level' | 'work_domain'>>;

// What the backend may send back when the profile is refused
type ProfileErrorData = {
  name?: string[];
  region?: string[];
  employee_level?: string[];
  work_domain?: string[];
};

// Value sent to the backend and the name shown for it
const REGIONS: ReadonlyArray<readonly [value: string, labelKey: string]> = [
  ['toshkent', 'region.tashkent'],
  ['toshkent_viloyati', 'region.tashkentRegion'],
  ['andijon', 'region.andijan'],
  ['buxoro', 'region.bukhara'],
  ['fargona', 'region.fergana'],
  ['jizzax', 'region.jizzakh'],
  ['xorazm', 'region.khorezm'],
  ['namangan', 'region.namangan'],
  ['navoiy', 'region.navoi'],
  ['qashqadaryo', 'region.kashkadarya'],
  ['qoraqalpogiston', 'region.karakalpakstan'],
  ['samarqand', 'region.samarkand'],
  ['sirdaryo', 'region.sirdarya'],
  ['surxondaryo', 'region.surkhandarya'],
];

export const authInputStyle = 'input';

export const ProfileCompletionForm: FC<Props> = () => {
  const navigate = useNavigate();
  const updateProfile = useUpdateUserProfile();
  const { t, lang } = useI18n();
  const { data: user } = useUsersMeRetrieve();
  const profile = user as ProfileFields | undefined;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    trigger,
    reset
  } = useForm<ProfileFormValues>({
    defaultValues: {
      name: user?.name || '',
      region: profile?.region || '',
      employee_level: profile?.employee_level || 'junior',
      work_domain: profile?.work_domain || 'natural_gas'
    },
    mode: 'onSubmit'
  });

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        region: profile?.region || '',
        employee_level: profile?.employee_level || 'junior',
        work_domain: profile?.work_domain || 'natural_gas'
      });
    }
  }, [user, profile, reset]);

  const prevLangRef = useRef(lang);

  // Update validation messages when language changes
  useEffect(() => {
    const hasErrors = Object.keys(errors).length > 0;
    if (prevLangRef.current !== lang && hasErrors) {
      // Clear existing errors and re-trigger validation with new language
      clearErrors();
      trigger();
      prevLangRef.current = lang;
    }
  }, [lang, clearErrors, trigger, errors]);

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      // Clear any previous errors
      clearErrors();

      // `region` is not in the generated request type; it is sent as before
      const payload = {
        name: values.name.trim(),
        region: values.region.trim(),
        employee_level: values.employee_level,
        work_domain: values.work_domain
      };
      await updateProfile.mutateAsync(payload);

      // Redirect to main page on success
      navigate('/', { replace: true });
    } catch (error: unknown) {
      // Handle API errors
      const errorData = (error as { response?: { data?: ProfileErrorData } } | undefined)?.response?.data;
      if (errorData?.name) {
        setError('name', {
          type: 'manual',
          message: errorData.name[0] || t('profileCompletion.nameRequired')
        });
      }
      if (errorData?.region) {
        setError('region', {
          type: 'manual',
          message: errorData.region[0] || t('profileCompletion.regionRequired')
        });
      }
      if (errorData?.employee_level) {
        setError('employee_level', {
          type: 'manual',
          message: errorData.employee_level[0] || t('profileCompletion.employeeLevelRequired')
        });
      }
      if (errorData?.work_domain) {
        setError('work_domain', {
          type: 'manual',
          message: errorData.work_domain[0] || t('profileCompletion.workDomainRequired')
        });
      }

      // General error if no specific field errors
      if (!errorData?.name && !errorData?.region && !errorData?.employee_level && !errorData?.work_domain) {
        setError('root', {
          type: 'manual',
          message: t('profileCompletion.saveError')
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {errors.root && <Notice tone="bad">{errors.root.message}</Notice>}

      <div>
        <label htmlFor="profile-name" className="field-label">{t('profileCompletion.name')}</label>
        <Controller
          name="name"
          control={control}
          rules={{
            required: t('profileCompletion.nameRequired'),
            minLength: {
              value: 2,
              message: t('profileCompletion.nameRequired')
            }
          }}
          render={({ field }) => (
            <input
              {...field}
              id="profile-name"
              type="text"
              aria-required="true"
              aria-invalid={!!errors.name}
              placeholder={t('profileCompletion.namePlaceholder')}
              className={authInputStyle}
            />
          )}
        />
        {errors.name && <p className="field-error">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="profile-region" className="field-label">{t('profileCompletion.region')}</label>
        <Controller
          name="region"
          control={control}
          rules={{ required: t('profileCompletion.regionRequired') }}
          render={({ field }) => (
            <select
              {...field}
              id="profile-region"
              aria-required="true"
              aria-invalid={!!errors.region}
              className={authInputStyle}
            >
              <option value="">{t('profileCompletion.selectRegion')}</option>
              {REGIONS.map(([value, labelKey]) => (
                <option key={value} value={value}>{t(labelKey)}</option>
              ))}
            </select>
          )}
        />
        {errors.region && <p className="field-error">{errors.region.message}</p>}
      </div>

      {/*
        employee_level and work_domain have no field on this screen: they are
        sent with the values the profile already has (or the defaults above).
      */}

      <FormButton
        isLoading={isSubmitting}
        title={t('profileCompletion.save')}
      />
    </form>
  );
};

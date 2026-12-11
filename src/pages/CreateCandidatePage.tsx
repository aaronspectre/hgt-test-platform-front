import type { FC } from 'react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ArrowPathIcon } from '@heroicons/react/20/solid';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n';
import { customInstance } from '../api/mutator/custom-instance';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { Notice, Page, Spinner } from '../components/ui';
import { formatDateTime } from '../utils/format';

type AccessUnit = 'hours' | 'days';

type CreateCandidateFormValues = {
  pinfl: string;
  accessAmount: string;
  accessUnit: AccessUnit;
  name: string;
  password: string;
  confirmPassword: string;
};

type ServerErrors = {
  error?: string;
  detail?: string;
  pinfl?: string[];
  access_hours?: string[];
  name?: string[];
  password?: string[];
};

// The backend's limits for a candidate's access: an hour to a month (30 days)
const ACCESS_HOURS_MAX = 24 * 30;

/** The access time in whole hours, or null when it is not a whole number in the allowed range. */
const accessHours = (amount: string, unit: AccessUnit): number | null => {
  if (!/^\d+$/.test(amount.trim())) return null;
  const hours = Number(amount) * (unit === 'days' ? 24 : 1);
  return hours >= 1 && hours <= ACCESS_HOURS_MAX ? hours : null;
};

const CreateCandidatePage: FC = () => {
  const {t} = useI18n();
  const navigate = useNavigate();
  const { data: me } = useUsersMeRetrieve();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: {errors},
    setError,
    setValue,
    getValues,
    clearErrors,
    trigger,
    watch
  } = useForm<CreateCandidateFormValues>({
    defaultValues: {
      pinfl: '',
      accessAmount: '1',
      accessUnit: 'days',
      name: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Generate secure password
  const generatePassword = () => {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let generatedPassword = '';

    // Ensure at least one of each type
    generatedPassword += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // lowercase
    generatedPassword += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // uppercase
    generatedPassword += '0123456789'[Math.floor(Math.random() * 10)]; // number
    generatedPassword += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // special

    // Fill the rest
    for (let i = generatedPassword.length; i < length; i++) {
      generatedPassword += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle
    generatedPassword = generatedPassword.split('').sort(() => Math.random() - 0.5).join('');

    setValue('password', generatedPassword, {shouldDirty: true});
    setValue('confirmPassword', generatedPassword, {shouldDirty: true});
    clearErrors('password');
    clearErrors('confirmPassword');
    trigger('password');
    trigger('confirmPassword');
  };

  const passwordValidationRules = {
    required: t('auth.passwordRequired'),
    minLength: {
      value: 8,
      message: t('mod.candidate.passwordMin')
    }
  };

  const confirmPasswordValidationRules = {
    required: t('auth.confirmPasswordRequired'),
    validate: (value: string) => {
      const passwordValue = getValues('password');
      if (value !== passwordValue) {
        return t('auth.passwordsDoNotMatch');
      }
      return true;
    }
  };

  // When the access would end if the candidate were created now
  const hours = accessHours(watch('accessAmount'), watch('accessUnit'));
  const accessEnd = hours ? formatDateTime(new Date(Date.now() + hours * 3600_000).toISOString()) : null;

  const onSubmit = async (values: CreateCandidateFormValues) => {
    try {
      setIsSubmitting(true);

      // A PINFL that already belongs to a candidate reopens that account (reactivated: true)
      const result = await customInstance<{ reactivated?: boolean }>({
        method: 'POST',
        url: '/api/moderator/users/create-candidate/',
        data: {
          pinfl: values.pinfl.trim(),
          access_hours: accessHours(values.accessAmount, values.accessUnit),
          name: values.name,
          password: values.password,
        },
      });

      // Show success message and navigate back
      alert(t(result?.reactivated ? 'mod.candidate.reactivated' : 'admin.candidateCreatedSuccess'));
      navigate('/admin/employees');
    } catch (error) {
      const errorData = (error as { response?: { data?: ServerErrors } })?.response?.data;
      if (errorData) {
        if (errorData.error) {
          setError('root', {type: 'server', message: errorData.error});
        } else if (errorData.pinfl || errorData.access_hours) {
          if (errorData.pinfl) setError('pinfl', {type: 'server', message: errorData.pinfl[0]});
          if (errorData.access_hours) setError('accessAmount', {type: 'server', message: errorData.access_hours[0]});
        } else if (errorData.name) {
          setError('name', {type: 'server', message: errorData.name[0]});
        } else if (errorData.password) {
          setError('password', {type: 'server', message: errorData.password[0]});
        } else if (errorData.detail) {
          setError('root', {type: 'server', message: errorData.detail});
        }
      } else {
        setError('root', {type: 'server', message: t('admin.candidateCreateError')});
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (me?.is_readonly) {
    return (
      <Page
        title={t('admin.createCandidate')}
        back={{ to: '/admin/employees', label: t('nav.employees') }}
      >
        <Notice tone="info">{t('mod.readOnlyHint')}</Notice>
      </Page>
    );
  }

  return (
    <Page
      title={t('admin.createCandidate')}
      subtitle={t('mod.candidate.subtitle')}
      back={{ to: '/admin/employees', label: t('nav.employees') }}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off" className="panel max-w-[640px]">
        <div className="panel-body space-y-5">
          {errors.root && <Notice tone="bad">{errors.root.message}</Notice>}

          <div>
            <label htmlFor="candidate-pinfl" className="field-label">{t('auth.pinfl')}</label>
            <Controller
              name="pinfl"
              control={control}
              rules={{validate: (value: string) => /^\d{14}$/.test(value.trim()) || t('mod.candidate.pinflInvalid')}}
              render={({field}) => (
                <input
                  {...field}
                  id="candidate-pinfl"
                  type="text"
                  inputMode="numeric"
                  maxLength={14}
                  className="input tabular-nums"
                  autoComplete="off"
                  aria-invalid={!!errors.pinfl}
                  aria-describedby="candidate-pinfl-note"
                />
              )}
            />
            {errors.pinfl
              ? <p id="candidate-pinfl-note" className="field-error">{errors.pinfl.message}</p>
              : <p id="candidate-pinfl-note" className="field-hint">{t('mod.candidate.pinflHint')}</p>}
          </div>

          <div>
            <label htmlFor="candidate-name" className="field-label">{t('auth.fullName')}</label>
            <Controller
              name="name"
              control={control}
              rules={{required: t('auth.nameRequired')}}
              render={({field}) => (
                <input
                  {...field}
                  id="candidate-name"
                  type="text"
                  className="input"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'candidate-name-note' : undefined}
                />
              )}
            />
            {errors.name && <p id="candidate-name-note" className="field-error">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="candidate-access" className="field-label">{t('mod.candidate.access')}</label>
            <div className="flex gap-2">
              <Controller
                name="accessAmount"
                control={control}
                rules={{validate: (value: string) => accessHours(value, getValues('accessUnit')) !== null || t('mod.candidate.accessInvalid')}}
                render={({field}) => (
                  <input
                    {...field}
                    id="candidate-access"
                    type="text"
                    inputMode="numeric"
                    className="input w-28 tabular-nums"
                    autoComplete="off"
                    aria-invalid={!!errors.accessAmount}
                    aria-describedby="candidate-access-note"
                  />
                )}
              />
              <Controller
                name="accessUnit"
                control={control}
                render={({field}) => (
                  <select
                    {...field}
                    onChange={(e) => { field.onChange(e); if (errors.accessAmount) trigger('accessAmount'); }}
                    aria-label={t('mod.candidate.access')}
                    className="input w-auto"
                  >
                    <option value="hours">{t('mod.candidate.unitHours')}</option>
                    <option value="days">{t('mod.candidate.unitDays')}</option>
                  </select>
                )}
              />
            </div>
            {errors.accessAmount
              ? <p id="candidate-access-note" className="field-error">{errors.accessAmount.message}</p>
              : <p id="candidate-access-note" className="field-hint">
                  {accessEnd ? t('mod.candidate.accessHint', {date: accessEnd}) : t('mod.candidate.accessInvalid')}
                </p>}
          </div>

          <div>
            <label htmlFor="candidate-password" className="field-label">{t('auth.password')}</label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Controller
                  name="password"
                  control={control}
                  rules={passwordValidationRules}
                  render={({field}) => (
                    <input
                      {...field}
                      id="candidate-password"
                      type={showPassword ? "text" : "password"}
                      className={`input pr-11 ${showPassword ? 'tabular-nums' : ''}`}
                      autoComplete="new-password"
                      aria-invalid={!!errors.password}
                      aria-describedby="candidate-password-note"
                    />
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-3 hover:text-ink"
                >
                  {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={generatePassword}
                className="btn btn-outline h-11 shrink-0"
                title={t('mod.candidate.generate')}
              >
                <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t('mod.candidate.generate')}</span>
                <span className="sr-only sm:hidden">{t('mod.candidate.generate')}</span>
              </button>
            </div>
            {errors.password
              ? <p id="candidate-password-note" className="field-error">{errors.password.message}</p>
              : <p id="candidate-password-note" className="field-hint">{t('mod.candidate.passwordHint')}</p>}
          </div>

          <div>
            <label htmlFor="candidate-confirm" className="field-label">{t('auth.confirmPassword')}</label>
            <div className="relative">
              <Controller
                name="confirmPassword"
                control={control}
                rules={confirmPasswordValidationRules}
                render={({field}) => (
                  <input
                    {...field}
                    id="candidate-confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    className={`input pr-11 ${showConfirmPassword ? 'tabular-nums' : ''}`}
                    autoComplete="new-password"
                    aria-invalid={!!errors.confirmPassword}
                    aria-describedby={errors.confirmPassword ? 'candidate-confirm-note' : undefined}
                  />
                )}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                aria-pressed={showConfirmPassword}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-3 hover:text-ink"
              >
                {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p id="candidate-confirm-note" className="field-error">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Notice tone="warn">{t('admin.candidateExpirationWarning')}</Notice>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3.5">
          <button type="submit" disabled={isSubmitting} className="btn btn-primary min-w-[8.5rem]">
            {isSubmitting && <Spinner className="h-4 w-4" />}
            {isSubmitting ? t('admin.creating') : t('admin.create')}
          </button>
          <button type="button" onClick={() => navigate('/admin/employees')} className="btn btn-outline">
            {t('cancel')}
          </button>
        </div>
      </form>
    </Page>
  );
};

export default CreateCandidatePage;

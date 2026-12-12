import type { FC } from 'react';
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowPathIcon, EyeIcon, EyeSlashIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useRegister } from "../../api/auth.ts";
import { FormButton } from "./FormButton.tsx";
import { useI18n } from "../../i18n";
import { customInstance } from "../../api/mutator/custom-instance";
import { Notice, Spinner } from "../ui";
import { isPhoneNumber } from "../../utils/user";
import { takeReturnTo } from "../../utils/returnTo";

interface Props {
  className?: string;
}

type RegisterFormValues = {
  pinfl: string;
  login: string;
  phone: string;
  password: string;
  confirmPassword: string;
  name: string;
};

const defaultFormValues: RegisterFormValues = {
  pinfl: '',
  login: '',
  phone: '',
  password: '',
  confirmPassword: '',
  name: '',
};


// What the backend may send back when registration is refused
type RegisterErrorData = {
  non_field_errors?: string[];
  error?: string;
  detail?: string;
  login?: string[];
  phone?: string[];
  password?: string[];
  name?: string[];
};

export const authInputStyle = 'input';

export const RegisterForm: FC<Props> = () => {
  const navigate = useNavigate();
  const register = useRegister();
  const { t, lang } = useI18n();

  // PINFL fetch state
  const [isFetchingPinfl, setIsFetchingPinfl] = useState(false);
  const [pinflError, setPinflError] = useState<string | null>(null);

  // Employee data from 1C
  const [employeeData, setEmployeeData] = useState<{
    org_name?: string;
    position?: string;
    branch?: string;
    department?: string;
  } | null>(null);
  
  // Password visibility state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    clearErrors,
    trigger,
    watch,
    setValue,
    getValues,
    setError
  } = useForm<RegisterFormValues>({
    defaultValues: defaultFormValues,
  });

  const prevLangRef = useRef(lang);
  const pinfl = watch('pinfl');

  // Update validation messages when language changes
  useEffect(() => {
    if (prevLangRef.current !== lang && Object.keys(errors).length > 0) {
      // Clear existing errors and re-trigger validation with new language
      clearErrors();
      trigger();
      prevLangRef.current = lang;
    }
  }, [lang, clearErrors, trigger, errors]);

  // Generate secure password
  const generatePassword = () => {
    const length = 12;
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const digits = '0123456789';
    const special = '!@#$%^&*';
    const charset = lower + upper + digits + special;
    // From the browser's cryptographic generator, not Math.random (the slight
    // bias of the modulo does not matter for these small alphabets)
    const randomIndex = (size: number) => crypto.getRandomValues(new Uint32Array(1))[0] % size;
    const pick = (chars: string) => chars[randomIndex(chars.length)];

    // At least one of each kind, the rest from all of them
    const chars = [pick(lower), pick(upper), pick(digits), pick(special)];
    while (chars.length < length) chars.push(pick(charset));

    // Shuffle (Fisher–Yates), so the four fixed kinds are not always in front
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const password = chars.join('');

    // Set both password fields
    setValue('password', password, { shouldDirty: true, shouldValidate: false });
    setValue('confirmPassword', password, { shouldDirty: true, shouldValidate: false });

    // Show what was generated: nobody should register with a password they have not seen
    setShowPassword(true);
    setShowConfirmPassword(true);

    // Clear any existing errors first
    clearErrors(['password', 'confirmPassword']);
    
    // Trigger validation after both fields are set
    // Use Promise to ensure both setValue calls complete
    Promise.resolve().then(() => {
      // Verify both fields have the same value before validating
      const currentPassword = getValues('password');
      const currentConfirmPassword = getValues('confirmPassword');
      if (currentPassword === currentConfirmPassword && currentPassword === password) {
        trigger(['password', 'confirmPassword']);
      }
    });
  };


  // Create reactive validation rules
  const passwordValidationRules = {
    required: t('auth.fieldRequired'),
    minLength: {
      value: 8, // the server's only password rule (PASSWORD_MIN_LENGTH)
      message: t('auth.passwordMinLength')
    }
  };

  const confirmPasswordValidationRules = {
    required: t('auth.fieldRequired'),
    validate: (val: string) => {
      const currentPassword = getValues('password');
      return val === currentPassword || t('auth.passwordsDoNotMatch');
    }
  };

  // Fetch user data by PINFL
  const handleFetchByPinfl = async () => {
    if (!pinfl || pinfl.trim().length === 0) {
      setPinflError(t('auth.pinflEmpty'));
      return;
    }

    setIsFetchingPinfl(true);
    setPinflError(null);
    setEmployeeData(null); // Clear previous data

    try {
      // Call API to fetch employee data from 1C by PINFL
      const response = await customInstance({
        method: 'POST',
        url: `/api/1c/get-employee/`,
        data: {
          pinfl: pinfl.trim()
        }
      });

      const employeeData = response as {
        employee_id?: string;
        tin?: string;
        full_name?: string;
        pinfl?: string;
        org_code?: number;
        org_name?: string;
        work_status_date?: string;
        birth_date?: string;
        hired_at?: string;
        fired_at?: string;
        work_status?: string;
        passport_issue_date?: string;
        passport_issued_by?: string;
        passport_series?: string;
        home_address?: string;
        phone?: string;
        photo?: string;
        status?: string;
        fte?: string;
        position?: string;
        position_id?: string;
        position_class?: number;
        branch?: string;
        branch_id?: string;
        department?: string;
        department_id?: string;
        department_class?: number;
      };

      // Check if employee was found
      if (employeeData.status !== 'OK') {
        setPinflError(t('auth.pinflNotFound'));
        setEmployeeData(null); // Clear data on error
        return;
      }

      // The login is the PINFL: 1C knows people only by it, and the backend asks 1C with the login
      const resolvedPinfl = ((employeeData.pinfl ?? pinfl) || '').toString().trim();
      setValue('pinfl', resolvedPinfl, { shouldDirty: true });
      setValue('login', resolvedPinfl, { shouldDirty: true });

      // The HR record's phone number, if any, as a starting point the person can change
      setValue('phone', (employeeData.phone || '').trim(), { shouldDirty: true });

      const fullName = (employeeData.full_name || '').trim();
      if (fullName) {
        setValue('name', fullName, { shouldDirty: true });
      }

      // Save employee data for display
      setEmployeeData({
        org_name: employeeData.org_name || '',
        position: employeeData.position || '',
        branch: employeeData.branch || '',
        department: employeeData.department || '',
      });
    } catch (error) {
      console.log('❌ Failed to fetch employee by PINFL:', error);
      setPinflError(t('auth.pinflNotFound'));
      setEmployeeData(null); // Clear data on error
    } finally {
      setIsFetchingPinfl(false);
    }
  };

  const onSubmit = async (values: RegisterFormValues) => {
    // Clear previous errors
    clearErrors();
    
    try {
      await register.mutateAsync({
        login: values.login,
        password: values.password,
        name: values.name,
        phone: values.phone.trim()
      });
      
      // Wait a bit to ensure tokens and user data are stored
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Signed in now: on to the page they came for, or the start page
      navigate(takeReturnTo(), { replace: true });
    } catch (error: unknown) {
      // Handle registration errors from backend
      const errorData = (error as { response?: { data?: RegisterErrorData } } | undefined)?.response?.data;
      
      if (errorData) {
        // Handle non-field errors (general errors)
        if (errorData.non_field_errors && Array.isArray(errorData.non_field_errors)) {
          setError('root', {
            type: 'server',
            message: errorData.non_field_errors[0]
          });
        } else if (errorData.error) {
          // Handle single error field
          setError('root', {
            type: 'server',
            message: errorData.error
          });
        } else if (errorData.detail) {
          setError('root', {
            type: 'server',
            message: errorData.detail
          });
        } else {
          // Handle field-specific errors
          if (errorData.login && Array.isArray(errorData.login)) {
            setError('login', {
              type: 'server',
              message: errorData.login[0]
            });
          }
          if (errorData.phone && Array.isArray(errorData.phone)) {
            setError('phone', {
              type: 'server',
              message: errorData.phone[0]
            });
          }
          if (errorData.password && Array.isArray(errorData.password)) {
            setError('password', {
              type: 'server',
              message: errorData.password[0]
            });
          }
          if (errorData.name && Array.isArray(errorData.name)) {
            setError('name', {
              type: 'server',
              message: errorData.name[0]
            });
          }
        }
      } else {
        // Fallback error
        setError('root', {
          type: 'server',
          message: t('auth.registerError')
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" autoComplete="off">
      {errors.root && <Notice tone="bad">{errors.root.message}</Notice>}

      {/* Step one: find the employee in the HR records by PINFL */}
      <div>
        <label htmlFor="register-pinfl" className="field-label">{t('auth.pinfl')}</label>
        <div className="flex gap-2">
          <Controller
            name="pinfl"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="register-pinfl"
                type="text"
                inputMode="numeric"
                maxLength={14}
                autoComplete="off"
                aria-invalid={!!pinflError}
                aria-describedby="register-pinfl-note"
                className={authInputStyle + ' min-w-0 flex-1 tabular-nums'}
              />
            )}
          />
          <button
            type="button"
            onClick={handleFetchByPinfl}
            disabled={isFetchingPinfl || !pinfl || pinfl.trim().length === 0}
            aria-busy={isFetchingPinfl}
            className="btn btn-brand h-11 shrink-0"
          >
            {isFetchingPinfl
              ? <Spinner className="h-4 w-4" />
              : <MagnifyingGlassIcon className="h-4 w-4" aria-hidden="true" />}
            {t('auth.findEmployee')}
          </button>
        </div>
        {pinflError
          ? <p id="register-pinfl-note" className="field-error" role="alert">{pinflError}</p>
          : <p id="register-pinfl-note" className="field-hint">{t('auth.pinflHint')}</p>}

        {/*
          What the lookup found, as plain rows: none of it can be edited here.
          The name stays a form field (it is sent on submit, and the backend may
          return an error for it), so its Controller is always mounted.
        */}
        <div aria-live="polite">
          <Controller
            name="name"
            control={control}
            rules={{}}
            render={({ field }) => {
              const found = [
                { label: t('auth.fullName'), value: field.value },
                { label: t('auth.gtf'), value: employeeData?.org_name },
                { label: t('auth.position'), value: employeeData?.position },
                { label: t('auth.branch'), value: employeeData?.branch },
                { label: t('auth.department'), value: employeeData?.department },
              ].filter((row) => row.value);

              if (found.length === 0) return <></>;

              return (
                <div className="mt-4">
                  <dl className="divide-y divide-line rounded-control border border-line bg-sunken">
                    {found.map((row) => (
                      <div key={row.label} className="px-3.5 py-2.5">
                        <dt className="small-label">{row.label}</dt>
                        <dd className="mt-0.5 break-words text-[15px] font-medium leading-snug">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="field-hint">{t('auth.employeeSource')}</p>
                </div>
              );
            }}
          />
        </div>
        {errors.name && <p className="field-error">{t('auth.fullName')}: {errors.name.message}</p>}
      </div>

      {/* A contact number: optional, filled from the HR record when it has one */}
      <div>
        <label htmlFor="register-phone" className="field-label">{t('auth.phone')}</label>
        <Controller
          name="phone"
          control={control}
          rules={{
            validate: (value: string) => !value.trim() || isPhoneNumber(value) || t('auth.phoneInvalid'),
          }}
          render={({ field }) => (
            <input
              {...field}
              id="register-phone"
              type="tel"
              autoComplete="tel"
              placeholder={t('auth.phonePlaceholder')}
              aria-invalid={!!errors.phone}
              aria-describedby="register-phone-note"
              className={authInputStyle + ' tabular-nums'}
            />
          )}
        />
        {errors.phone
          ? <p id="register-phone-note" className="field-error">{errors.phone.message}</p>
          : <p id="register-phone-note" className="field-hint">{t('auth.phoneHint')}</p>}
      </div>

      {/* Step two: the sign-in name (filled by the lookup) and a password */}
      <div>
        <label htmlFor="register-login" className="field-label">{t('auth.login')}</label>
        <Controller
          name="login"
          control={control}
          rules={{}}
          render={({ field }) => (
            <input
              {...field}
              id="register-login"
              type="text"
              autoComplete="username"
              aria-invalid={!!errors.login}
              aria-describedby="register-login-hint"
              className={authInputStyle + ' tabular-nums'}
              disabled
              readOnly
            />
          )}
        />
        {errors.login && <p className="field-error">{errors.login.message}</p>}
        <p id="register-login-hint" className="field-hint">{t('auth.loginHint')}</p>
      </div>

      <div>
        <label htmlFor="register-password" className="field-label">{t('auth.password')}</label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Controller
              name="password"
              control={control}
              rules={passwordValidationRules}
              render={({ field }) => (
                <input
                  {...field}
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  aria-invalid={!!errors.password}
                  placeholder={t('auth.passwordPlaceholder')}
                  className={authInputStyle + ' pr-11'}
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
            title={t('auth.generatePasswordLabel')}
            aria-label={t('auth.generatePasswordLabel')}
            className="btn btn-outline h-11 w-11 shrink-0 px-0 sm:w-auto sm:px-4"
          >
            <ArrowPathIcon className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">{t('auth.generatePassword')}</span>
          </button>
        </div>
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>

      <div>
        <label htmlFor="register-confirm-password" className="field-label">{t('auth.confirmPassword')}</label>
        <div className="relative">
          <Controller
            name="confirmPassword"
            control={control}
            rules={confirmPasswordValidationRules}
            render={({ field }) => (
              <input
                {...field}
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                aria-invalid={!!errors.confirmPassword}
                placeholder={t('auth.confirmPasswordPlaceholder')}
                className={authInputStyle + ' pr-11'}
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
        {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
      </div>

      <FormButton isLoading={isSubmitting} title={t('auth.registerSubmit')} />

      <p className="text-sm text-ink-2">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="link">{t('auth.signIn')}</Link>
      </p>
    </form>
  );
};

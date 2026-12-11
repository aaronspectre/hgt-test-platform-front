import type { FC } from 'react';
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { usePasswordLogin } from "../../api/auth.ts";
import { FormButton } from "./FormButton.tsx";
import { useI18n } from "../../i18n";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { Notice } from "../ui";
import { clearSignOutReason, readSignOutReason } from "../../api/signOutReason";

interface Props {
  className?: string;
}


type LoginFormValues = { login: string; password: string; };


export const authInputStyle = 'input';


export const LoginForm: FC<Props> = () => {
  const navigate = useNavigate();
  const passwordLogin = usePasswordLogin();
  const { t, lang } = useI18n();
  const { control, handleSubmit, formState: { errors, isSubmitting }, clearErrors, trigger, setError } = useForm<LoginFormValues>({
    defaultValues: { login: '', password: '' },
  });

  // Shown once: why the person was signed out (a candidate whose access time is over)
  const [signedOutReason] = useState(readSignOutReason);
  useEffect(() => clearSignOutReason(), []);

  const prevLangRef = useRef(lang);
  const [showPassword, setShowPassword] = useState(false);

  // Update validation messages when language changes
  useEffect(() => {
    if (prevLangRef.current !== lang && (errors.login || errors.password)) {
      // Clear existing errors and re-trigger validation with new language
      clearErrors(['login', 'password']);
      trigger(['login', 'password']);
      prevLangRef.current = lang;
    }
  }, [lang, clearErrors, trigger, errors.login, errors.password]);

  // Create reactive validation rules
  const loginValidationRules = {
    required: t('auth.fieldRequired'),
    minLength: {
      value: 1,
      message: t('auth.loginMinLength')
    }
  };

  const passwordValidationRules = {
    required: t('auth.fieldRequired'),
    // No length rule here: passwords set before the 8-character rule still sign in
    minLength: {
      value: 1,
      message: t('auth.passwordMinLength')
    }
  };

  const onSubmit = async ({ login, password }: LoginFormValues) => {
    // Clear previous errors
    clearErrors();
    
    try {
      await passwordLogin.mutateAsync({ login, password });
      navigate('/', { replace: true });
    } catch (error: any) {
      // Handle login errors from backend
      const errorData = error?.response?.data;
      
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
          if (errorData.password && Array.isArray(errorData.password)) {
            setError('password', {
              type: 'server',
              message: errorData.password[0]
            });
          }
        }
      } else {
        // Fallback error
        setError('root', {
          type: 'server',
          message: t('auth.loginError')
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {errors.root
        ? <Notice tone="bad">{errors.root.message}</Notice>
        : signedOutReason === 'candidate_expired' && <Notice tone="warn">{t('auth.candidateAccessEnded')}</Notice>}

      <div>
        <label htmlFor="login-name" className="field-label">{t('auth.login')}</label>
        <Controller
          name="login"
          control={control}
          rules={loginValidationRules}
          render={({ field }) => (
            <input
              {...field}
              id="login-name"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoFocus
              aria-invalid={!!errors.login}
              placeholder={t('auth.loginPlaceholder')}
              className={authInputStyle}
            />
          )}
        />
        {errors.login && <p className="field-error">{errors.login.message}</p>}
      </div>

      <div>
        <label htmlFor="login-password" className="field-label">{t('auth.password')}</label>
        <div className="relative">
          <Controller
            name="password"
            control={control}
            rules={passwordValidationRules}
            render={({ field }) => (
              <input
                {...field}
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                placeholder={t('auth.passwordPlaceholder')}
                className={authInputStyle + ' pr-11'}
              />
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-3 hover:text-ink"
          >
            {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>

      <FormButton isLoading={isSubmitting} title={t('auth.signIn')} />

      <p className="text-sm text-ink-2">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="link">{t('auth.register')}</Link>
      </p>
    </form>
  );
};

import type { FC } from 'react';
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLogin } from "../../api/auth.ts";
import { useUsersMeRetrieve } from "../../api/generated/respondentWebAPI";
import { FormButton } from "./FormButton.tsx";
import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import { useI18n } from "../../i18n";

interface Props {
  className?: string;
}

type OtpFormValues = { code: string[]; };

// What the backend may send back when the code is refused
type OtpErrorData = { non_field_errors?: string[]; otp_code?: string[]; };

// OTP Input Component
const OtpInput: FC<{
  value: string;
  onChange: (value: string) => void;
  onPaste: (pastedValue: string) => void;
  hasError: boolean;
  index: number;
  onClearError: () => void;
  label: string;
}> = ({ value, onChange, onPaste, hasError, index, onClearError, label }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace(/\D/g, '').slice(0, 1);
    onChange(inputValue);

    // Clear error when user starts typing
    if (hasError) {
      onClearError();
    }

    // Auto-focus next input
    if (inputValue && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`) as HTMLInputElement;
      nextInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '');
    if (pastedData.length >= 6) {
      // Clear error when user pastes
      if (hasError) {
        onClearError();
      }
      onPaste(pastedData.slice(0, 6));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`) as HTMLInputElement;
      prevInput?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`) as HTMLInputElement;
      prevInput?.focus();
    }
    if (e.key === 'ArrowRight' && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`) as HTMLInputElement;
      nextInput?.focus();
    }
  };

  return (
    <input
      id={`otp-${index}`}
      type="text"
      inputMode="numeric"
      maxLength={1}
      value={value}
      onChange={handleChange}
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
      aria-label={label}
      aria-invalid={hasError}
      className="input h-12 px-0 text-center font-mono text-xl font-semibold tabular-nums"
    />
  );
};

export const OtpForm: FC<Props> = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const { t } = useI18n();
  const { refetch: refetchUser } = useUsersMeRetrieve();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    setError,
    clearErrors
  } = useForm<OtpFormValues>({
    defaultValues: { code: ['', '', '', '', '', ''] },
    mode: 'onSubmit' // Only validate on submit, not onChange
  });

  // Watch the code array for form state
  useWatch({ control, name: 'code' });

  // Function to clear errors when user interacts with inputs
  const clearError = () => {
    clearErrors('code');
  };

  const onSubmit = async (values: OtpFormValues) => {
    const codeString = values.code.join('');

    // Validate that all 6 digits are filled
    if (codeString.length !== 6) {
      setError('code', {
        type: 'manual',
        message: t('otp.enterAllDigits')
      });
      return;
    }

    // Validate that all characters are digits
    if (!/^\d{6}$/.test(codeString)) {
      setError('code', {
        type: 'manual',
        message: t('otp.onlyDigits')
      });
      return;
    }

    try {
      const phone: string = location?.state?.phone?.replace(/\s/g, '') || '';

      // Clear any previous errors before API call
      clearErrors('code');

      await login.mutateAsync({ phone, code: codeString });

      // After successful login, check if user has complete profile
      try {
        const userResponse = await refetchUser();
        const user = userResponse.data;

        // Check if user has complete profile (name)
        if (user && user.name) {
          // User has complete profile, redirect to main page
          navigate('/');
        } else {
          // User needs to complete profile, redirect to profile completion page
          navigate('/profile-completion');
        }
      } catch {
        // If we can't fetch user data, redirect to profile completion as fallback
        navigate('/profile-completion');
      }
    } catch (error: unknown) {
      // Handle login errors
      const errorData = (error as { response?: { data?: OtpErrorData } } | undefined)?.response?.data;
      if (errorData?.non_field_errors?.includes('Invalid OTP code')) {
        setError('code', {
          type: 'manual',
          message: t('otp.invalidCode')
        });
      } else if (errorData?.otp_code) {
        setError('code', {
          type: 'manual',
          message: errorData.otp_code[0] || t('otp.codeError')
        });
      } else {
        setError('code', {
          type: 'manual',
          message: t('otp.loginError')
        });
      }
    }
  };

  const handlePaste = (pastedValue: string) => {
    const digits = pastedValue.split('').slice(0, 6);
    const newCode = [...Array(6).fill('')];
    digits.forEach((digit, index) => {
      newCode[index] = digit;
    });
    setValue('code', newCode);

    // Clear error when user pastes
    clearError();

    // Focus the last filled input or the last input
    const lastFilledIndex = Math.min(digits.length - 1, 5);
    const targetInput = document.getElementById(`otp-${lastFilledIndex}`) as HTMLInputElement;
    targetInput?.focus();
  };

  const hasError = !!errors.code;
  // An empty box fails its own "required" rule, which leaves no message on `code`
  // itself: say what is missing instead of only turning the boxes red
  const errorMessage = errors.code?.message ?? (hasError ? t('otp.enterAllDigits') : undefined);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label id="otp-label" htmlFor="otp-0" className="field-label">{t('otp.codeLabel')}</label>
        <div role="group" aria-labelledby="otp-label" className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Controller
              key={idx}
              name={`code.${idx}` as const}
              control={control}
              rules={{
                required: t('otp.codeRequired'),
                pattern: {
                  value: /^\d$/,
                  message: t('otp.onlyNumbers')
                }
              }}
              render={({ field }) => (
                <OtpInput
                  value={field.value || ''}
                  onChange={field.onChange}
                  onPaste={handlePaste}
                  hasError={hasError}
                  index={idx}
                  onClearError={clearError}
                  label={t('otp.digit', { n: idx + 1 })}
                />
              )}
            />
          ))}
        </div>
        {errorMessage && <p className="field-error" role="alert">{errorMessage}</p>}
      </div>

      <FormButton isLoading={login.isPending} title={t('otp.confirm')} />

      <p className="text-sm text-ink-2">
        {t('otp.codeNotReceived')}{' '}
        <button
          type="button"
          className="link"
          onClick={() => {
            setValue('code', ['', '', '', '', '', '']);
            clearError();
            // Focus first input
            const firstInput = document.getElementById('otp-0') as HTMLInputElement;
            firstInput?.focus();
          }}
        >
          {t('otp.resend')}
        </button>
      </p>

      <Link to="/login" className="link inline-flex items-center gap-1.5 text-sm">
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        {t('otp.back')}
      </Link>
    </form>
  );
};

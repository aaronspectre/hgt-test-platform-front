import type { FC } from 'react';
import { useLocation } from "react-router-dom";
import { OtpForm } from "../components/auth/OtpForm.tsx";
import { FormContainer } from "../components/auth/FormContainer.tsx";
import { useI18n } from "../i18n";

const OtpPage: FC = () => {
  const { t } = useI18n();
  const location = useLocation();
  // The phone the code was sent to, when the previous step passed it along
  const phone: string = location?.state?.phone || '';

  return (
    <FormContainer
      title={t('auth.confirmLogin')}
      lead={phone ? t('otp.leadPhone', { phone }) : t('otp.lead')}
    >
      <OtpForm />
    </FormContainer>
  );
};

export default OtpPage

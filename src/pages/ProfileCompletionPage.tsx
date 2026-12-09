import type { FC } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { ProfileCompletionForm } from '../components/auth/ProfileCompletionForm';
import { FormContainer } from '../components/auth/FormContainer';
import { Spinner } from '../components/ui';
import { useI18n } from '../i18n';

const ProfileCompletionPage: FC = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { data: user, isLoading, error } = useUsersMeRetrieve();

  useEffect(() => {
    // If user data is loaded and user has all required fields, redirect to main page
    if (user && user.name && user.employee_level && user.work_domain) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // If loading, show loading state
  if (isLoading) {
    return (
      <FormContainer title={t('profileCompletion.title')}>
        <div className="flex items-center gap-3 text-ink-2" role="status">
          <Spinner />
          <span className="text-sm font-medium">{t('loading')}</span>
        </div>
      </FormContainer>
    );
  }

  // If there's an error, redirect to login
  if (error) {
    navigate('/login', { replace: true });
    return null;
  }

  // If user already has complete profile, redirect to main page
  if (user && user.name && user.employee_level && user.work_domain) {
    navigate('/', { replace: true });
    return null;
  }

  return (
    <FormContainer title={t('profileCompletion.title')} lead={t('profileCompletion.lead')}>
      <ProfileCompletionForm />
    </FormContainer>
  );
};

export default ProfileCompletionPage;

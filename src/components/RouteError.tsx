import type { FC } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { useI18n } from '../i18n';

/**
 * Shown instead of a blank screen when an address does not exist, or when a page fails to load
 * or crashes (for example a new version was published while the tab was open).
 */
export const RouteError: FC = () => {
  const { t } = useI18n();
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center px-6">
      <span className="logo-plate mb-8 px-2 py-1.5">
        <img src="/logo-lpg-trade.png" className="h-9 w-auto" alt="LPG-Trade" />
      </span>
      <h1 className="text-xl font-semibold">{t(isNotFound ? 'routeError.notFoundTitle' : 'routeError.title')}</h1>
      <p className="mt-2 text-sm text-ink-2">{t(isNotFound ? 'routeError.notFoundText' : 'routeError.text')}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {!isNotFound && (
          <button type="button" className="btn btn-brand" onClick={() => window.location.reload()}>
            {t('routeError.reload')}
          </button>
        )}
        <a className={`btn ${isNotFound ? 'btn-brand' : 'btn-outline'}`} href="/">{t('routeError.home')}</a>
      </div>
    </div>
  );
};

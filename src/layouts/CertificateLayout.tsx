import { Suspense, useEffect } from 'react';
import { Outlet } from 'react-router-dom';

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&display=swap';

/**
 * The certificate is a printed document (the server turns this page into a PDF), so it stays
 * exactly as designed: light, in its own typeface, whatever theme the rest of the app is in.
 * A direct visit is prepared by the script in index.html; this covers arriving from inside the app.
 */
export default function CertificateLayout() {
  useEffect(() => {
    const root = document.documentElement;
    const previousTheme = root.getAttribute('data-theme');
    root.setAttribute('data-theme', 'light');
    root.classList.add('certificate-document');

    if (!document.querySelector('link[href*="Nunito+Sans"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = FONT_URL;
      document.head.appendChild(link);
    }

    return () => {
      root.classList.remove('certificate-document');
      if (previousTheme) root.setAttribute('data-theme', previousTheme);
    };
  }, []);

  return (
    <div className="min-h-screen">
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    </div>
  );
}

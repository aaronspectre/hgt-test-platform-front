import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { LanguageSelect } from '../components/LanguageSelect.tsx';
import { Logo, ThemeToggle } from '../components/ui';

/**
 * The public certificate page: anyone with the link (or the QR code on the certificate) opens it,
 * signed in or not. The certificate itself is a picture drawn by the server.
 */
export default function CertificateLayout() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto flex w-full max-w-page items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-10">
        <Link to="/" className="rounded-control">
          <Logo className="h-9 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSelect />
          <ThemeToggle />
        </div>
      </div>
      <main>
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

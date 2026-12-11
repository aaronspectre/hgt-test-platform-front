import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { LanguageSelect } from '../components/LanguageSelect.tsx';
import { Brand, MotionRoot, ThemeToggle } from '../components/ui';

/**
 * The public certificate page: anyone with the link (or the QR code on the certificate) opens it,
 * signed in or not. The certificate itself is a picture drawn by the server.
 */
export default function CertificateLayout() {
  return (
    <MotionRoot>
      <div className="min-h-screen bg-bg">
        <div className="bg-charcoal-deep">
          <div className="mx-auto flex w-full max-w-page items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <Link to="/" className="rounded-control">
              <Brand compact />
            </Link>
            <div className="flex items-center gap-2">
              <LanguageSelect tone="dark" />
              <ThemeToggle className="inline-flex h-8 w-8 items-center justify-center rounded-control text-white/75 hover:bg-white/10 hover:text-white" />
            </div>
          </div>
        </div>
        <main>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </MotionRoot>
  );
}

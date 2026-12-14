import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { LanguageSelect } from '../components/LanguageSelect.tsx';
import { Logo, MotionRoot, ThemeToggle } from '../components/ui';

/**
 * A page without the menu, under a bar with the logo: the public certificate (anyone with the link
 * or the QR code on it opens it, signed in or not), a live quiz on a player's phone and the job
 * application inside Telegram, whose logo leads nowhere: an applicant has no account yet.
 */
export default function PlainLayout({ home = true }: { home?: boolean }) {
  return (
    <MotionRoot>
      {/* No background of its own (the body has the page colour): the certificate puts its photos behind */}
      <div className="min-h-screen">
        <div className="border-b border-line bg-surface">
          <div className="mx-auto flex w-full max-w-page items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
            {home ? (
              <Link to="/" className="rounded-control">
                <Logo className="h-9 w-auto" />
              </Link>
            ) : <Logo className="h-9 w-auto" />}
            <div className="flex items-center gap-2">
              <LanguageSelect />
              <ThemeToggle />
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

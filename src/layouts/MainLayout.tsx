import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { PageBackdrop } from '../components/PageBackdrop';
import { LoadingBlock } from '../components/ui';
import { useCandidateAccessWatch } from '../hooks/useCandidateAccessWatch';

export default function MainLayout() {
  // The test screen has no sidebar, so its content takes the full width
  const isTakingTest = useLocation().pathname === '/test';
  useCandidateAccessWatch();

  return (
    <div className="flex min-h-screen flex-col">
      <PageBackdrop besideSidebar={!isTakingTest} />
      <Header />
      <main className={`flex-1 ${isTakingTest ? '' : 'lg:pl-sidebar'}`}>
        <Suspense fallback={<LoadingBlock />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

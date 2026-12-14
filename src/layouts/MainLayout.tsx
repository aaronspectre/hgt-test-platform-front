import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import Header from '../components/Header';
import { PageBackdrop } from '../components/PageBackdrop';
import { LoadingBlock, MotionRoot } from '../components/ui';
import { useCandidateAccessWatch } from '../hooks/useCandidateAccessWatch';

export default function MainLayout() {
  // The test screen has no sidebar, so its content takes the full width
  const { pathname } = useLocation();
  const isTakingTest = pathname === '/test';
  useCandidateAccessWatch();

  return (
    <MotionRoot>
      <div className="flex min-h-screen flex-col">
        {/* The photos stand still while someone is answering */}
        <PageBackdrop besideSidebar={!isTakingTest} slideshow={!isTakingTest} />
        <Header />
        <main className={`flex-1 ${isTakingTest ? '' : 'lg:pl-sidebar'}`}>
          <Suspense fallback={<LoadingBlock />}>
            {/* Each page fades in as it opens; the pages bring their own entrance on top */}
            <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <Outlet />
            </motion.div>
          </Suspense>
        </main>
      </div>
    </MotionRoot>
  );
}

import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProfilePage from './pages/ProfilePage.tsx';
import { I18nProvider } from './i18n.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import ProtectedRoute from './components/ProtectedRoute.tsx';
import ModeratorRoute from './components/ModeratorRoute.tsx';
import AuthLayout from './layouts/AuthLayout.tsx';
import PlainLayout from './layouts/PlainLayout.tsx';
import { RouteError } from './components/RouteError.tsx';

// Pages that pull in heavy libraries (face recognition, video player, QR code) are loaded
// when they are first opened, so signing in does not wait for them.
const SurveySelectionPage = lazy(() => import('./pages/SurveySelectionPage.tsx'));
const TestInstructionsPage = lazy(() => import('./pages/TestInstructionsPage.tsx'));
const TestPage = lazy(() => import('./pages/TestPage.tsx'));
const SessionDetailsPage = lazy(() => import('./pages/SessionDetailsPage.tsx'));
const GuidesPage = lazy(() => import('./pages/guides/GuidesPage.tsx'));
const PageRules = lazy(() => import('./pages/PageRules.tsx'));
const AdminEmployeesPage = lazy(() => import('./pages/AdminEmployeesPage.tsx'));
const CreateCandidatePage = lazy(() => import('./pages/CreateCandidatePage.tsx'));
const CandidateImportPage = lazy(() => import('./pages/CandidateImportPage.tsx'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage.tsx'));
const AdminFeedbackPage = lazy(() => import('./pages/AdminFeedbackPage.tsx'));
const PollPage = lazy(() => import('./pages/PollPage.tsx'));
const AdminPollsPage = lazy(() => import('./pages/AdminPollsPage.tsx'));
const AdminPollPage = lazy(() => import('./pages/AdminPollPage.tsx'));
const AdminSkillsPage = lazy(() => import('./pages/AdminSkillsPage.tsx'));
const AdminQuizzesPage = lazy(() => import('./pages/AdminQuizzesPage.tsx'));
const QuizHostPage = lazy(() => import('./pages/QuizHostPage.tsx'));
const QuizPage = lazy(() => import('./pages/QuizPage.tsx'));
const AdminApplicationsPage = lazy(() => import('./pages/AdminApplicationsPage.tsx'));
const AdminApplicationPage = lazy(() => import('./pages/AdminApplicationPage.tsx'));
const ApplyPage = lazy(() => import('./pages/ApplyPage.tsx'));
const CertificatePage = lazy(() => import('./pages/CertificatePage.tsx'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <RouteError />,
    children: [
      {
        index: true, element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        )
      },
      {
        path: 'surveys/select', element: (
          <ProtectedRoute>
            <SurveySelectionPage />
          </ProtectedRoute>
        )
      },
      {
        // The instructions of one test, and the button that starts it
        path: 'surveys/:id/start', element: (
          <ProtectedRoute>
            <TestInstructionsPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'test', element: (
          <ProtectedRoute>
            <TestPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/employees', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <AdminEmployeesPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/create-candidate', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <CreateCandidatePage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/candidate-import', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <CandidateImportPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/polls', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <AdminPollsPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/polls/:id', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <AdminPollPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/skills', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <AdminSkillsPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/quiz', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <AdminQuizzesPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/applications', element: (
          <ProtectedRoute>
            <ModeratorRoute recruiter>
              <AdminApplicationsPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/applications/:id', element: (
          <ProtectedRoute>
            <ModeratorRoute recruiter>
              <AdminApplicationPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/feedback', element: (
          <ProtectedRoute>
            <ModeratorRoute>
              <AdminFeedbackPage />
            </ModeratorRoute>
          </ProtectedRoute>
        )
      },
      {
        path: 'feedback', element: (
          <ProtectedRoute>
            <FeedbackPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'polls/:id', element: (
          <ProtectedRoute>
            <PollPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'rules', element: (
          <ProtectedRoute>
            <PageRules />
          </ProtectedRoute>
        )
      },
      {
        path: 'myprofile', element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        )
      },
      {
        path: 'session/:id', element: (
          <ProtectedRoute>
            <SessionDetailsPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'guides', element: (
          <ProtectedRoute>
            <GuidesPage />
          </ProtectedRoute>
        )
      }
    ],
  },
  {
    // A live quiz on a player's phone; the code comes with the address from the QR code
    path: '/quiz',
    element: <PlainLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <ProtectedRoute><QuizPage /></ProtectedRoute> },
      { path: ':code', element: <ProtectedRoute><QuizPage /></ProtectedRoute> },
    ],
  },
  {
    // The projector: the whole screen, no menu
    path: '/admin/quiz/games/:id',
    element: (
      <ProtectedRoute>
        <ModeratorRoute>
          <Suspense fallback={null}>
            <QuizHostPage />
          </Suspense>
        </ModeratorRoute>
      </ProtectedRoute>
    ),
    errorElement: <RouteError />,
  },
  {
    // The job application, opened by the bot inside Telegram; nobody is signed in there
    path: '/apply',
    element: <PlainLayout home={false} />,
    errorElement: <RouteError />,
    children: [{ index: true, element: <ApplyPage /> }],
  },
  {
    path: '/certificate',
    element: <PlainLayout />,
    errorElement: <RouteError />,
    children: [
      {
        path: ':id',
        element: <CertificatePage />
      }
    ]
  },
  {
    path: '/',
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },
]);

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>
  </StrictMode>,
);

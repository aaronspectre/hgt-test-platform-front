import { lazy, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProfilePage from './pages/ProfilePage.tsx';
import { I18nProvider } from './i18n.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import OtpPage from './pages/OtpPage.tsx';
import ProtectedRoute from './components/ProtectedRoute.tsx';
import AuthLayout from './layouts/AuthLayout.tsx';
import CertificateLayout from './layouts/CertificateLayout.tsx';
import ProfileCompletionPage from "./pages/ProfileCompletionPage.tsx";
import { RouteError } from './components/RouteError.tsx';

// Pages that pull in heavy libraries (face recognition, video player, QR code) are loaded
// when they are first opened, so signing in does not wait for them.
const SurveySelectionPage = lazy(() => import('./pages/SurveySelectionPage.tsx'));
const TestPage = lazy(() => import('./pages/TestPage.tsx'));
const SessionDetailsPage = lazy(() => import('./pages/SessionDetailsPage.tsx'));
const GuidesPage = lazy(() => import('./pages/guides/GuidesPage.tsx'));
const PageRules = lazy(() => import('./pages/PageRules.tsx'));
const AdminEmployeesPage = lazy(() => import('./pages/AdminEmployeesPage.tsx'));
const CreateCandidatePage = lazy(() => import('./pages/CreateCandidatePage.tsx'));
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
        path: 'test', element: (
          <ProtectedRoute>
            <TestPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/employees', element: (
          <ProtectedRoute>
            <AdminEmployeesPage />
          </ProtectedRoute>
        )
      },
      {
        path: 'admin/create-candidate', element: (
          <ProtectedRoute>
            <CreateCandidatePage />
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
    path: '/certificate',
    element: <CertificateLayout />,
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
      { path: 'otp', element: <OtpPage /> },
      { path: 'profile-completion', element: <ProfileCompletionPage /> },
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

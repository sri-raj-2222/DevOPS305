import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';
import AppShell from './components/AppShell';
import LandingPage from './pages/LandingPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import SchemesPage from './pages/SchemesPage';
import AdvisorPage from './pages/AdvisorPage';
import SimulatorPage from './pages/SimulatorPage';
import PassportPage from './pages/PassportPage';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Admin Components & Pages
import AdminAuthGuard from './components/admin/AdminAuthGuard';
import AdminShell from './components/admin/AdminShell';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminSchemesPage from './pages/admin/AdminSchemesPage';
import AdminSchemeWizardPage from './pages/admin/AdminSchemeWizardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage';
import AdminDocumentsPage from './pages/admin/AdminDocumentsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

const router = createBrowserRouter([
  // Public User Journey
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/onboarding', element: <OnboardingPage /> },
  {
    element: <AppShell />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/transactions', element: <TransactionsPage /> },
      { path: '/schemes', element: <SchemesPage /> },
      { path: '/advisor', element: <AdvisorPage /> },
      { path: '/simulator', element: <SimulatorPage /> },
      { path: '/passport', element: <PassportPage /> },
    ],
  },

  // Admin Auth Route
  { path: '/admin/login', element: <AdminLoginPage /> },

  // Protected Admin Command Center
  {
    element: <AdminAuthGuard />,
    children: [
      {
        element: <AdminShell />,
        children: [
          { path: '/admin', element: <AdminDashboardPage /> },
          { path: '/admin/schemes', element: <AdminSchemesPage /> },
          { path: '/admin/schemes/new', element: <AdminSchemeWizardPage /> },
          { path: '/admin/users', element: <AdminUsersPage /> },
          { path: '/admin/verifications', element: <AdminVerificationsPage /> },
          { path: '/admin/documents', element: <AdminDocumentsPage /> },
          { path: '/admin/analytics', element: <AdminAnalyticsPage /> },
          { path: '/admin/audit-logs', element: <AdminAuditLogsPage /> },
          { path: '/admin/settings', element: <AdminSettingsPage /> },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

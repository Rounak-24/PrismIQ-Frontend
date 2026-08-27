import React from 'react';
import PropTypes from 'prop-types';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import useAuthStore from '../store/authStore';

// Layouts
import AppLayout from '../components/layout/AppLayout';
import AuthLayout from '../components/layout/AuthLayout';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import JoinWorkspacePage from '../pages/auth/JoinWorkspacePage';

// Main Pages
import DashboardHomePage from '../pages/dashboard/DashboardHomePage';
import DashboardViewPage from '../pages/dashboard/DashboardViewPage';
import ChatPage from '../pages/chat/ChatPage';
import CampaignAnalyticsPage from '../pages/analytics/CampaignAnalyticsPage';
import ChannelAnalyticsPage from '../pages/analytics/ChannelAnalyticsPage';
import CustomerAnalyticsPage from '../pages/analytics/CustomerAnalyticsPage';
import DataUploadPage from '../pages/upload/DataUploadPage';
import WorkspaceSettingsPage from '../pages/workspace/WorkspaceSettingsPage';
import UserManagementPage from '../pages/workspace/UserManagementPage';
import SentInvitesPage from '../pages/workspace/SentInvitesPage';
import NotFoundPage from '../pages/NotFoundPage';

// Route Guard: Authentication check
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return children;
};

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

// Route Guard: Unauthenticated check
const PublicRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD_HOME} replace />;
  }
  return children;
};

PublicRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

// Route Guard: Permissions checking
const RoleGuard = ({ allowedRoles, children }) => {
  const user = useAuthStore((state) => state.user);

  if (!user || !allowedRoles.includes(user.role)) {
    // Redirect unauthorized roles back to general dashboards home
    return <Navigate to={ROUTES.DASHBOARD_HOME} replace />;
  }
  return children;
};

RoleGuard.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string).isRequired,
  children: PropTypes.node.isRequired,
};

export const AppRouter = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <BrowserRouter>
      <Routes>
        {/* Unauthenticated Routes */}
        <Route
          element={
            <PublicRoute>
              <AuthLayout>
                <Outlet />
              </AuthLayout>
            </PublicRoute>
          }
        >
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />
        </Route>

        {/* Join Workspace (Public but can be logged-in) */}
        <Route
          element={
            <AuthLayout>
              <Outlet />
            </AuthLayout>
          }
        >
          <Route path={ROUTES.JOIN_WORKSPACE} element={<JoinWorkspacePage />} />
        </Route>

        {/* Authenticated Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboards (All roles) */}
          <Route path={ROUTES.DASHBOARD_HOME} element={<DashboardHomePage />} />
          <Route path={ROUTES.DASHBOARD_VIEW} element={<DashboardViewPage />} />

          {/* Chat Panel (Admin + Analyst) */}
          <Route
            path={ROUTES.CHAT}
            element={
              <RoleGuard allowedRoles={['Admin', 'Analyst']}>
                <ChatPage />
              </RoleGuard>
            }
          />

          {/* Reporting (Admin + Analyst + Viewer) */}
          <Route
            path={ROUTES.CAMPAIGN_ANALYTICS}
            element={
              <RoleGuard allowedRoles={['Admin', 'Analyst', 'Viewer']}>
                <CampaignAnalyticsPage />
              </RoleGuard>
            }
          />
          <Route
            path={ROUTES.CHANNEL_ANALYTICS}
            element={
              <RoleGuard allowedRoles={['Admin', 'Analyst', 'Viewer']}>
                <ChannelAnalyticsPage />
              </RoleGuard>
            }
          />
          <Route
            path={ROUTES.CUSTOMER_ANALYTICS}
            element={
              <RoleGuard allowedRoles={['Admin', 'Analyst', 'Viewer']}>
                <CustomerAnalyticsPage />
              </RoleGuard>
            }
          />

          {/* Upload datasets (Admin + Analyst) */}
          <Route
            path={ROUTES.DATA_UPLOAD}
            element={
              <RoleGuard allowedRoles={['Admin', 'Analyst']}>
                <DataUploadPage />
              </RoleGuard>
            }
          />

          {/* Settings (Admin only) */}
          <Route
            path={ROUTES.WORKSPACE_SETTINGS}
            element={
              <RoleGuard allowedRoles={['Admin']}>
                <WorkspaceSettingsPage />
              </RoleGuard>
            }
          />
          <Route
            path={ROUTES.USER_MANAGEMENT}
            element={
              <RoleGuard allowedRoles={['Admin']}>
                <UserManagementPage />
              </RoleGuard>
            }
          />
          <Route
            path={ROUTES.SENT_INVITES}
            element={
              <RoleGuard allowedRoles={['Admin']}>
                <SentInvitesPage />
              </RoleGuard>
            }
          />
        </Route>

        {/* Wildcard Fallbacks */}
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? ROUTES.DASHBOARD_HOME : ROUTES.LOGIN} replace />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;

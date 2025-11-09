import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardPage } from '../dashboard/DashboardPage.jsx';
import { EmployeeTasksPage } from '../dashboard/EmployeeTasksPage.jsx';
import { HomePage } from '../marketing/HomePage.jsx';
import { LoginPage } from '../auth/LoginPage.jsx';
import { SignUpPage } from '../auth/SignUpPage.jsx';
import { PublicHeader } from '../../components/PublicHeader.jsx';
import { Footer } from '../../components/Footer.jsx';
import { useAuth } from '../../lib/authStore.js';
import PropTypes from 'prop-types';

const ProtectedRoute = ({ children }) => {
  const { authenticated, loading } = useAuth();
  if (loading) return <div className="p-10 text-center text-slate-500">Loading...</div>;
  if (!authenticated) return <Navigate to="/login" replace />;
  return children;
};
ProtectedRoute.propTypes = { children: PropTypes.node };

export const App = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-slate-900 transition-colors">
      <PublicHeader />
      <main className="flex-1 pt-2 px-0 sm:px-0">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><RoleAwareDashboard /></ProtectedRoute>} />
          <Route path="/my-tasks" element={<ProtectedRoute><EmployeeTasksPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

const RoleAwareDashboard = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-center text-slate-500">Loading...</div>;
  if (user?.role === 'Employee') return <Navigate to="/my-tasks" replace />;
  return <DashboardPage />;
};

/* eslint-disable react/prop-types */

import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useMemo } from 'react';
import HomePage from './pages/HomePage';
import StartQuizPage from './pages/StartQuizPage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminQuestionsPage from './pages/admin/AdminQuestionsPage';
import AdminAttemptsPage from './pages/admin/AdminAttemptsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import { getAdminToken } from './utils/storage';

function AdminRoute({ children }) {
  const token = getAdminToken();
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  const location = useLocation();
  const appClassName = useMemo(() => {
    if (location.pathname.startsWith('/admin')) {
      return 'min-h-screen bg-slateBlue-50';
    }
    return 'min-h-screen bg-gradient-to-b from-slateBlue-50 via-white to-mint-100/30';
  }, [location.pathname]);

  return (
    <div className={appClassName}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/start" element={<StartQuizPage />} />
        <Route path="/quiz/:attemptId" element={<QuizPage />} />
        <Route path="/results/:attemptId" element={<ResultsPage />} />

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/questions"
          element={
            <AdminRoute>
              <AdminQuestionsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/attempts"
          element={
            <AdminRoute>
              <AdminAttemptsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <AdminRoute>
              <AdminSettingsPage />
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

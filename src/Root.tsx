import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AdminRoutes } from './routes/AdminRoutes';
import { AuthRoutes } from './routes/AuthRoutes';

/**
 * RouteSwitcher component:
 * Checks the condition of isAuthenticated (true/false) to route between Admin and Auth pages.
 */
const AppRouteSwitcher: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  // Loading state while checking authentication credentials
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono">
          Verifying authenticated session...
        </p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Root redirect based on isAuthenticated condition */}
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? '/admin/dashboard' : '/auth/login'} replace />
        }
      />

      {/* Admin routes -> contains protected pages accessible when logged in */}
      <Route path="/admin/*" element={<AdminRoutes />} />

      {/* Auth routes -> contains login, register, forgot password, reset password */}
      <Route
        path="/auth/*"
        element={
          isAuthenticated ? <Navigate to="/admin/dashboard" replace /> : <AuthRoutes />
        }
      />

      {/* Fallback route conditional on isAuthenticated */}
      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? '/admin/dashboard' : '/auth/login'} replace />
        }
      />
    </Routes>
  );
};

/**
 * Root component:
 * 1. Wraps the application with all context providers (BrowserRouter, ToastProvider, AuthProvider)
 * 2. Contains Admin and Auth routes conditioned on isAuthenticated (true/false)
 */
export const Root: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRouteSwitcher />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default Root;

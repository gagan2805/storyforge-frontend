import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminLayout } from '../pages/admin/AdminLayout';
import { DashboardPage } from '../pages/admin/DashboardPage';
import { StoriesPage } from '../pages/admin/StoriesPage';
import { PublicFeedPage } from '../pages/admin/PublicFeedPage';
import { AchievementsPage } from '../pages/admin/AchievementsPage';
import { ProfilePage } from '../pages/admin/ProfilePage';
import { SettingsPage } from '../pages/admin/SettingsPage';

/**
 * AdminRoutes: Contains protected StoryForge routes
 */
export const AdminRoutes: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f3f5fd] flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-600 rounded-full animate-spin" />
        <p className="text-xs font-semibold tracking-wider text-purple-700 uppercase font-mono">
          Verifying security session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="stories" element={<StoriesPage />} />
        <Route path="explore" element={<PublicFeedPage />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;


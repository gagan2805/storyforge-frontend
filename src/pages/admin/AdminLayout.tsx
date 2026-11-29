import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Sidebar } from './Sidebar';
import {
  BookOpen,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { info } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    info('Logged out from StoryForge.');
    navigate('/auth/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f3f5fd] text-slate-800 flex flex-col md:flex-row antialiased selection:bg-purple-200 selection:text-purple-900">
      {/* Mobile Topbar */}
      <header className="md:hidden flex items-center justify-between p-4 bg-white/95 backdrop-blur-md border-b border-indigo-100 shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="font-fredoka text-lg font-bold bg-gradient-to-r from-purple-700 via-indigo-700 to-pink-600 bg-clip-text text-transparent">
              StoryForge
            </span>
            <p className="text-[10px] text-purple-600 font-medium tracking-tight -mt-1">
              Create • Explore • Imagine
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <img
            src="/storyforge/avatar_alex.jpg"
            alt="Alex"
            className="w-8 h-8 rounded-full border-2 border-purple-300 object-cover shadow-sm"
          />
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-slate-600 hover:text-purple-700 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors"
            aria-label="Toggle Navigation"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Extracted Modular Sidebar Component */}
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top Navbar (matching screenshot search bar + notifications + profile) */}
        <header className="h-18 px-6 py-3.5 bg-white/70 backdrop-blur-md border-b border-[#e9edf8] flex items-center justify-between sticky top-0 z-30">
          {/* Search Bar + Bell + Profile */}

          {/* Right Action Icons: Search Bar + Bell + Profile */}
          <div className="flex items-center gap-3.5 ml-auto">
            {/* Search Bar matching screenshot */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Ask me anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 sm:w-64 pl-9 pr-4 py-2 bg-slate-50/80 hover:bg-white focus:bg-white text-xs font-medium text-slate-800 placeholder-slate-400 rounded-full border border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all shadow-inner"
              />
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-500 hover:text-purple-700 hover:bg-purple-50 rounded-full transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-purple-600 absolute top-1.5 right-1.5 ring-2 ring-white" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-purple-100 p-3 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-800">Notifications</span>
                    <span className="text-[10px] text-purple-600 font-semibold cursor-pointer">Mark all read</span>
                  </div>
                  <div className="mt-2 space-y-2 text-xs">
                    <div className="p-2 rounded-xl bg-purple-50/70 border border-purple-100/60">
                      <p className="font-semibold text-purple-900">✨ New Story Chapter Unlocked!</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Alex, "The Dragon's Friend" has a new branching choice!</p>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-100/60">
                      <p className="font-semibold text-emerald-900">🏆 Badge Earned: Story Weaver</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Created 5 stories with customized tone and settings.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Button */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-9 h-9 rounded-full ring-2 ring-purple-400/80 ring-offset-2 overflow-hidden hover:opacity-90 transition-opacity"
              >
                <img
                  src="/storyforge/avatar_alex.jpg"
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-purple-100 p-2.5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800">
                      {[user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
                        user?.fullName ||
                        'User'}
                    </p>
                    <p className="text-[11px] text-slate-400">{user?.email || 'StoryForge Member'}</p>
                  </div>
                  <div className="mt-1 space-y-1">
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        navigate('/admin/profile');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-700 rounded-xl transition-colors"
                    >
                      <span>My Profile</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-5 md:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;


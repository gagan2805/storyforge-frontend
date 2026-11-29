import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Home,
  BookOpen,
  Globe,
  Trophy,
  User,
  Settings,
  Sparkles,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export interface NavItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  badge?: string;
  count?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, logout } = useAuth();
  const { info } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    info('Logged out from StoryForge.');
    navigate('/auth/login', { replace: true });
  };

  const navItems: NavItem[] = [
    { name: 'Home', icon: Home, path: '/admin/dashboard' },
    { name: 'My Stories', icon: BookOpen, path: '/admin/stories' },
    { name: 'Public Feed', icon: Globe, path: '/admin/explore' },
    { name: 'My Achievements', icon: Trophy, path: '/admin/achievements' },
    { name: 'Profile', icon: User, path: '/admin/profile' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  return (
    <>
      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* StoryForge Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#f8f9ff] border-r border-[#e6eafb] flex flex-col justify-between transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="p-5 flex-1 overflow-y-auto">
          {/* Brand Logo Header */}
          <div className="flex items-center gap-3 px-2 py-2 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/25 relative group">
              <BookOpen className="w-6 h-6 transform group-hover:rotate-6 transition-transform" />
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <div>
              <h1 className="font-fredoka text-2xl font-bold tracking-tight text-slate-900">
                StoryForge
              </h1>
              <p className="text-[11px] font-semibold text-purple-600/90 tracking-wide">
                Create • Explore • Imagine
              </p>
            </div>
          </div>

          {/* Profile Card */}
          <div
            onClick={() => {
              navigate('/admin/profile');
              setSidebarOpen(false);
            }}
            className="mb-6 px-3 py-3.5 bg-gradient-to-b from-purple-50/70 to-indigo-50/50 rounded-2xl border border-purple-100/80 flex flex-col items-center text-center relative overflow-hidden shadow-sm cursor-pointer hover:border-purple-300 transition-colors"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-purple-500 via-pink-400 to-amber-300 shadow-md">
                <img
                  src="/storyforge/avatar_alex.jpg"
                  alt={user?.last_name || user?.first_name || 'Profile'}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 border-2 border-white rounded-full shadow-sm" />
            </div>
            <div className="mt-2.5">
              <h3 className="font-fredoka text-base font-semibold text-slate-800 flex items-center justify-center gap-1">
                Hi, {user?.last_name || user?.first_name || user?.fullName || 'User'}! <span>☀️</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">Ready for an adventure?</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/admin/dashboard'
                  ? location.pathname === '/admin/dashboard' || location.pathname === '/admin'
                  : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#7047eb] text-white shadow-md shadow-purple-500/25 translate-x-1'
                      : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/25 text-white' : 'bg-pink-100 text-pink-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.count && (
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sign Out Section */}
        <div className="p-4 border-t border-indigo-100/60">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50/70 hover:bg-rose-100/80 rounded-2xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

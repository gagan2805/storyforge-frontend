import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  BookOpen,
  Globe,
  Lock,
  Heart,
  ArrowLeft,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchRequest } from '../../api/fetchRequest';
import { libraryApi } from '../../api/libraryApi';
import type { User as AuthUser } from '../../api/types';

const AGE_GROUP_LABELS: Record<string, { label: string; color: string }> = {
  children: { label: 'Child Explorer (< 13)', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  teen: { label: 'Teen Creator (13–17)', color: 'bg-sky-100 text-sky-800 border-sky-200' },
  young_adult: { label: 'Young Adult (18–24)', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  adult: { label: 'Adult Storyteller (25+)', color: 'bg-purple-100 text-purple-800 border-purple-200' },
};

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] = useState<AuthUser>(user || {});
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0, likes: 0 });

  useEffect(() => {
    let active = true;
    const loadProfileData = async () => {
      setIsLoading(true);
      try {
        const [meData, myStoriesData] = await Promise.allSettled([
          fetchRequest({ method: 'GET', path: '/api/auth/me', requireAuth: true }),
          libraryApi.getMyStories(),
        ]);

        if (!active) return;

        if (meData.status === 'fulfilled' && meData.value) {
          setProfile(meData.value);
        } else if (user) {
          setProfile(user);
        }

        if (myStoriesData.status === 'fulfilled' && myStoriesData.value?.stories) {
          const list = myStoriesData.value.stories;
          setStats({
            total: list.length,
            published: list.filter((s) => s.is_public).length,
            drafts: list.filter((s) => !s.is_public).length,
            likes: list.reduce((sum, s) => sum + (s.like_count || 0), 0),
          });
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadProfileData();
    return () => {
      active = false;
    };
  }, [user]);

  const fullName =
    [profile.first_name, profile.last_name].filter(Boolean).join(' ') ||
    profile.fullName ||
    'StoryForge User';

  const ageBadge = profile.age_group
    ? AGE_GROUP_LABELS[profile.age_group] || {
        label: profile.age_group,
        color: 'bg-purple-100 text-purple-800 border-purple-200',
      }
    : null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Top Bar */}
      <div>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-900 mb-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <h1 className="font-fredoka text-3xl font-bold text-slate-900 flex items-center gap-2">
          <span>My Profile</span>
          <User className="w-7 h-7 text-purple-600" />
        </h1>
        <p className="text-slate-500 text-sm">
          View your StoryForge account details, content filter tier, and library stats.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-purple-200/80 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-amber-300 via-pink-400 to-purple-400 shadow-lg shrink-0">
              <img
                src="/storyforge/avatar_alex.jpg"
                alt={fullName}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-purple-200 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>StoryForge Member</span>
              </div>
              <h2 className="font-fredoka text-2xl sm:text-3xl font-bold mt-0.5">{fullName}</h2>
              <p className="text-xs text-purple-200 font-medium mt-0.5">{profile.email || '—'}</p>
            </div>
          </div>

          {ageBadge && (
            <span
              className={`self-start sm:self-center px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-xs ${ageBadge.color}`}
            >
              🛡️ {ageBadge.label}
            </span>
          )}
        </div>

        {/* Account Details Grid */}
        <div className="p-6 sm:p-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-8 gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
              <span>Loading profile details...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  First Name
                </span>
                <p className="text-sm font-bold text-slate-800">{profile.first_name || '—'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  Last Name
                </span>
                <p className="text-sm font-bold text-slate-800">{profile.last_name || '—'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  Email Address
                </span>
                <p className="text-sm font-bold text-slate-800">{profile.email || '—'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  Phone Number
                </span>
                <p className="text-sm font-bold text-slate-800">{profile.phone || 'Not provided'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Date of Birth
                </span>
                <p className="text-sm font-bold text-slate-800">
                  {profile.dob || '—'}
                  {profile.age != null ? ` (${profile.age} years old)` : ''}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Content Safety Filter
                </span>
                <p className="text-sm font-bold text-slate-800 capitalize">
                  {profile.age_group ? profile.age_group.replace('_', ' ') : 'Automatic'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Story Library Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-purple-600">
            <span className="text-xs font-bold uppercase tracking-wider">Saved Stories</span>
            <BookOpen className="w-4 h-4" />
          </div>
          <p className="font-fredoka text-3xl font-bold text-slate-900">{stats.total}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-bold uppercase tracking-wider">Published</span>
            <Globe className="w-4 h-4" />
          </div>
          <p className="font-fredoka text-3xl font-bold text-slate-900">{stats.published}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs font-bold uppercase tracking-wider">Private Drafts</span>
            <Lock className="w-4 h-4" />
          </div>
          <p className="font-fredoka text-3xl font-bold text-slate-900">{stats.drafts}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-pink-600">
            <span className="text-xs font-bold uppercase tracking-wider">Total Likes</span>
            <Heart className="w-4 h-4" />
          </div>
          <p className="font-fredoka text-3xl font-bold text-slate-900">{stats.likes}</p>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => navigate('/admin/stories')}
          className="px-5 py-2.5 bg-[#7047eb] hover:bg-[#5e38d4] text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
        >
          Go to My Stories
        </button>
        <button
          onClick={() => navigate('/admin/explore')}
          className="px-5 py-2.5 bg-white hover:bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold rounded-xl transition-colors"
        >
          Browse Public Feed
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;

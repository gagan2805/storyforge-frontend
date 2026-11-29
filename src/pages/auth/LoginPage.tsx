import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, flattenApiErrors } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { ApiErrorDetail } from '../../api/types';
import {
  BookOpen,
  Sparkles,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Wand2,
} from 'lucide-react';

// ─── Field-level error map ────────────────────────────────────────────────────

type FieldErrors = Partial<Record<'email' | 'password' | 'non_field_errors', string>>;

function parseFieldErrors(detail: ApiErrorDetail): FieldErrors {
  const out: FieldErrors = {};
  for (const [k, msgs] of Object.entries(detail)) {
    const key = k as keyof FieldErrors;
    out[key] = msgs.join(' ');
  }
  return out;
}

// ─── Shared input class ───────────────────────────────────────────────────────

const inputCls = (hasError?: string) =>
  `block w-full pl-10 pr-3 py-2.5 bg-purple-50/50 border rounded-2xl text-slate-800 text-sm font-medium
   focus:outline-none focus:ring-4 focus:ring-purple-500/15 focus:border-purple-500 focus:bg-white
   transition-all placeholder:text-slate-400
   ${hasError ? 'border-rose-400 bg-rose-50/40' : 'border-purple-200'}`;

// ─── Component ───────────────────────────────────────────────────────────────

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/admin/dashboard';

  // ── Client-side validation ─────────────────────────────────────────────

  const validate = (): boolean => {
    const errs: FieldErrors = {};
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Submit ─────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login({ email, password });
      success('Welcome back to StoryForge! Ready to craft stories.');
      navigate(from, { replace: true });
    } catch (err: any) {
      // Try to parse structured API error
      let parsed: FieldErrors = {};
      let banner = 'Invalid email or password. Please try again.';

      const raw = err?.message;
      if (raw) {
        try {
          const json = JSON.parse(raw);
          if (json?.detail) {
            parsed = parseFieldErrors(json.detail);
            banner = flattenApiErrors(json.detail);
          } else if (json?.error) {
            banner = json.error;
          }
        } catch {
          banner = raw;
        }
      }

      setFieldErrors(parsed);
      toastError(banner);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f5fd] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-purple-200 selection:text-purple-900">
      {/* Decorative orbs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-300/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 bg-pink-300/35 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-1/3 w-[500px] h-[400px] bg-indigo-300/30 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-lg relative z-10 px-4 sm:px-0">
        <div className="bg-white rounded-3xl border-2 border-purple-200 shadow-2xl shadow-purple-900/10 overflow-hidden transition-all duration-200">

          {/* ── Header ── */}
          <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white p-6 sm:p-7 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-36 h-36 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute right-8 bottom-1 text-white/10 pointer-events-none font-bold text-8xl leading-none select-none">✨</div>

            <div className="flex items-start justify-between gap-4 relative z-10">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/25">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-200">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                    <span>StoryForge Portal • Adventure Awaits</span>
                  </div>
                  <h1 className="font-fredoka text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
                    Welcome to StoryForge
                  </h1>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-white/15 relative z-10">
              <span className="px-3 py-1 bg-purple-100/90 text-purple-900 text-xs font-bold rounded-full shadow-sm flex items-center gap-1">Genre: Adventure</span>
              <span className="px-3 py-1 bg-indigo-100/90 text-indigo-900 text-xs font-bold rounded-full shadow-sm">Hero: Alex</span>
              <span className="px-3 py-1 bg-sky-100/90 text-sky-900 text-xs font-bold rounded-full shadow-sm">Place: Enchanted Castle</span>
              <span className="px-3 py-1 bg-amber-100/90 text-amber-950 text-xs font-bold rounded-full shadow-sm">Tone: Heartwarming</span>
              <span className="px-3 py-1 bg-emerald-100/90 text-emerald-950 text-xs font-bold rounded-full shadow-sm">🛡️ Child-Safe AI</span>
            </div>
          </div>

          {/* ── Form Body ── */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-fredoka text-xl font-bold text-slate-800">Sign In to Continue</h2>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">Enter your credentials to craft magical stories</p>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-700 text-xs font-semibold rounded-full border border-purple-200">
                <Wand2 className="w-3.5 h-3.5" />
                <span>Gemini Engine</span>
              </div>
            </div>

            {/* Non-field error banner */}
            {fieldErrors.non_field_errors && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                <span>{fieldErrors.non_field_errors}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit} noValidate>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                  Storyteller Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: undefined })); }}
                    placeholder="alex@storyforge.kids"
                    className={inputCls(fieldErrors.email)}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider">
                    Secret Password
                  </label>
                  <Link to="/auth/forgot-password" className="text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }}
                    placeholder="••••••••"
                    className={`${inputCls(fieldErrors.password)} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-purple-600 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.password}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-fredoka font-bold text-base text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 hover:from-purple-700 hover:via-indigo-700 hover:to-pink-600 focus:outline-none focus:ring-4 focus:ring-purple-500/25 shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-200 disabled:opacity-50 active:scale-[0.99] cursor-pointer"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Enter StoryForge</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            {/* Register link */}
            <div className="pt-2 text-center text-xs text-slate-500 font-medium">
              Don't have a StoryForge account?{' '}
              <Link to="/auth/register" className="font-bold text-purple-700 hover:text-purple-900 underline underline-offset-4">
                Create your storybook account
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Child-Safe AI Storytelling Platform • Create • Explore • Imagine</span>
        </div>
      </div>
    </div>
  );
};

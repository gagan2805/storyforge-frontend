import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, flattenApiErrors } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { ApiErrorDetail } from '../../api/types';
import {
  User,
  Mail,
  Lock,
  Phone,
  Calendar,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Check,
  BookOpen,
  Sparkles,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldKey = 'first_name' | 'last_name' | 'email' | 'password' | 'dob' | 'phone' | 'non_field_errors';
type FieldErrors = Partial<Record<FieldKey, string>>;

function parseFieldErrors(detail: ApiErrorDetail): FieldErrors {
  const out: FieldErrors = {};
  for (const [k, msgs] of Object.entries(detail)) {
    out[k as FieldKey] = msgs.join(' ');
  }
  return out;
}

// ─── Shared input class ───────────────────────────────────────────────────────

const inputCls = (hasError?: string) =>
  `block w-full pl-10 pr-3 py-2.5 bg-purple-50/50 border rounded-2xl text-slate-800 text-sm font-medium
   focus:outline-none focus:ring-4 focus:ring-purple-500/15 focus:border-purple-500 focus:bg-white
   transition-all placeholder:text-slate-400
   ${hasError ? 'border-rose-400 bg-rose-50/40' : 'border-purple-200'}`;

// ─── Component ────────────────────────────────────────────────────────────────

export const RegisterPage: React.FC = () => {
  const [firstName, setFirstName]     = useState('');
  const [lastName, setLastName]       = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone]             = useState('');
  const [dob, setDob]                 = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const { register } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  // ── Password rules ────────────────────────────────────────────────────────

  const pw8 = password.length >= 8;

  // ── Today string for max= on date input ──────────────────────────────────

  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  // ── Clear a single field error on change ─────────────────────────────────

  const clear = useCallback(
    (key: FieldKey) =>
      setFieldErrors((prev) => { const n = { ...prev }; delete n[key]; return n; }),
    []
  );

  // ── Client-side validation ────────────────────────────────────────────────

  const validate = (): boolean => {
    const errs: FieldErrors = {};
    if (!firstName.trim())                                     errs.first_name = 'First name is required.';
    if (!lastName.trim())                                      errs.last_name  = 'Last name is required.';
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))           errs.email      = 'Enter a valid email address.';
    if (password.length < 8)                                   errs.password   = 'Password must be at least 8 characters.';
    if (!dob)                                                  errs.dob        = 'Date of birth is required.';
    else if (dob >= today)                                     errs.dob        = 'Date of birth must be in the past.';
    if (phone && phone.length > 20)                            errs.phone      = 'Phone number is too long (max 20 chars).';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register({
        first_name: firstName.trim(),
        last_name:  lastName.trim(),
        email:      email.trim(),
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        dob,
      });
      success('Account created! Welcome to StoryForge — start your adventure.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err: any) {
      let parsed: FieldErrors = {};
      let banner = 'Registration failed. Please check your information.';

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

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#f3f5fd] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-purple-200 selection:text-purple-900">
      {/* Decorative orbs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-300/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -left-24 w-96 h-96 bg-indigo-300/35 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 w-[500px] h-[400px] bg-pink-300/30 rounded-full blur-3xl pointer-events-none" />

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
                    <span>Join StoryForge • Start Your Journey</span>
                  </div>
                  <h1 className="font-fredoka text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
                    Create Your Account
                  </h1>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-white/15 relative z-10">
              <span className="px-3 py-1 bg-purple-100/90 text-purple-900 text-xs font-bold rounded-full shadow-sm">Unlimited Stories</span>
              <span className="px-3 py-1 bg-indigo-100/90 text-indigo-900 text-xs font-bold rounded-full shadow-sm">AI Interactive Branching</span>
              <span className="px-3 py-1 bg-emerald-100/90 text-emerald-950 text-xs font-bold rounded-full shadow-sm">🛡️ Age-Safe Content</span>
            </div>
          </div>

          {/* ── Form Body ── */}
          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-fredoka text-xl font-bold text-slate-800">Register as Author or Parent</h2>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Set up your personal StoryForge workshop in just a minute
              </p>
            </div>

            {/* Non-field banner */}
            {fieldErrors.non_field_errors && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                <span>{fieldErrors.non_field_errors}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit} noValidate>

              {/* First name + Last name (side-by-side on sm+) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* First Name */}
                <div>
                  <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                    First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={firstName}
                      onChange={(e) => { setFirstName(e.target.value); clear('first_name'); }}
                      placeholder="Alex"
                      className={inputCls(fieldErrors.first_name)}
                    />
                  </div>
                  {fieldErrors.first_name && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.first_name}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                    Last Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={lastName}
                      onChange={(e) => { setLastName(e.target.value); clear('last_name'); }}
                      placeholder="Vance"
                      className={inputCls(fieldErrors.last_name)}
                    />
                  </div>
                  {fieldErrors.last_name && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.last_name}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); clear('email'); }}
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
                <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); clear('password'); }}
                    placeholder="Minimum 8 characters"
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
                {/* Inline password strength hints */}
                <div className="mt-1.5 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Check className={`w-3.5 h-3.5 ${pw8 ? 'text-emerald-500' : 'text-slate-300'}`} />
                    <span className={pw8 ? 'text-emerald-700 font-semibold' : ''}>At least 8 characters</span>
                  </div>
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                  Date of Birth
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <input
                    type="date"
                    required
                    max={today}
                    value={dob}
                    onChange={(e) => { setDob(e.target.value); clear('dob'); }}
                    className={inputCls(fieldErrors.dob)}
                  />
                </div>
                {fieldErrors.dob && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.dob}</p>
                )}
                <p className="mt-1 text-[11px] text-slate-400 font-medium">
                  Used to apply age-appropriate content filters automatically.
                </p>
              </div>

              {/* Phone (optional) */}
              <div>
                <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                  Phone <span className="normal-case font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="tel"
                    maxLength={20}
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); clear('phone'); }}
                    placeholder="555-123-4567"
                    className={inputCls(fieldErrors.phone)}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.phone}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-fredoka font-bold text-base text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 hover:from-purple-700 hover:via-indigo-700 hover:to-pink-600 focus:outline-none focus:ring-4 focus:ring-purple-500/25 shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-200 disabled:opacity-50 active:scale-[0.99] cursor-pointer"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Create StoryForge Account</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 text-center text-xs text-slate-500 font-medium">
              Already have an account?{' '}
              <Link to="/auth/login" className="font-bold text-purple-700 hover:text-purple-900 underline underline-offset-4">
                Sign In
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

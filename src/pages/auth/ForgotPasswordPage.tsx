import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Mail, ArrowLeft, KeyRound, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const { forgotPassword } = useAuth();
  const { success, error } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const msg = await forgotPassword(email);
      setStatusMessage(msg);
      setIsSent(true);
      success('Recovery instructions sent to your email.');
    } catch (err: any) {
      error(err.message || 'Unable to process reset request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f5fd] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-purple-200 selection:text-purple-900">
      {/* Decorative magical background orbs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-300/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 bg-pink-300/35 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-1/3 w-[500px] h-[400px] bg-indigo-300/30 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white rounded-3xl border-2 border-purple-200 shadow-2xl shadow-purple-900/10 overflow-hidden transition-all duration-200">
          
          {/* Header Bar matching StoryForge theme */}
          <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white p-6 sm:p-7 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-36 h-36 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-start justify-between gap-4 relative z-10">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/25">
                  <KeyRound className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-200">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                    <span>StoryForge Security</span>
                  </div>
                  <h1 className="font-fredoka text-2xl font-bold text-white tracking-tight mt-0.5">
                    Reset Your Password
                  </h1>
                </div>
              </div>
            </div>
          </div>

          {/* Form Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {isSent ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-fredoka text-xl font-bold text-slate-800">Check Your Inbox</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  {statusMessage || `We sent password recovery instructions to ${email}`}
                </p>
                <div className="pt-2">
                  <Link
                    to="/auth/login"
                    className="inline-flex items-center gap-2 text-xs font-bold text-purple-700 hover:text-purple-900"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to StoryForge Sign In</span>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <h2 className="font-fredoka text-lg font-bold text-slate-800">
                    Forgot your password?
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    Enter your email address and we'll dispatch a safe recovery link right away.
                  </p>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div>
                    <label className="block text-xs font-bold text-purple-950 uppercase tracking-wider mb-1.5">
                      Registered Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-500">
                        <Mail className="h-4 w-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@storyforge.kids"
                        className="block w-full pl-10 pr-3 py-2.5 bg-purple-50/50 border border-purple-200 rounded-2xl text-slate-800 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-purple-500/15 focus:border-purple-500 focus:bg-white transition-all placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl font-fredoka font-bold text-base text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-500 hover:from-purple-700 hover:via-indigo-700 hover:to-pink-600 focus:outline-none focus:ring-4 focus:ring-purple-500/25 shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-200 disabled:opacity-50 active:scale-[0.99] cursor-pointer"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <span>Send Recovery Link</span>
                    )}
                  </button>
                </form>

                <div className="pt-2 text-center">
                  <Link
                    to="/auth/login"
                    className="inline-flex items-center gap-2 text-xs font-bold text-purple-700 hover:text-purple-900"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to Sign In</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Child-Safe SLM Storytelling Platform • Create • Explore • Imagine</span>
        </div>
      </div>
    </div>
  );
};

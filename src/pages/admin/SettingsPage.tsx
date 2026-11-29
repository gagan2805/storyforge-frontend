import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  ShieldCheck,
  Cpu,
  Volume2,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { success } = useToast();

  const [readingSpeed, setReadingSpeed] = useState('Normal (0.95x)');
  const [safetyLevel, setSafetyLevel] = useState('Ages 6-12 (Wholesome)');
  const [defaultLength, setDefaultLength] = useState('~ 100 words');
  const [edgeInference, setEdgeInference] = useState(true);

  const handleSave = () => {
    success('StoryForge preferences saved successfully!');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-900 mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-fredoka text-3xl font-bold text-slate-900 flex items-center gap-2">
            <span>Settings & Preferences</span>
            <Settings className="w-7 h-7 text-purple-600" />
          </h1>
          <p className="text-slate-500 text-sm">
            Customize your AI story generation, safety guardrails, and audio narrator.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        {/* Child-Safety Filter Level */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Child-Safety Guardrail Level</span>
          </label>
          <p className="text-xs text-slate-500">
            Controls prompt moderation and age-appropriate content guarantees.
          </p>
          <select
            value={safetyLevel}
            onChange={(e) => setSafetyLevel(e.target.value)}
            className="w-full bg-slate-50 py-3 px-4 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="Ages 6-8 (Gentle & Simple)">Ages 6-8 (Gentle & Simple)</option>
            <option value="Ages 6-12 (Wholesome)">Ages 6-12 (Wholesome Default)</option>
            <option value="Ages 10+ (Adventure & Riddles)">Ages 10+ (Adventure & Riddles)</option>
          </select>
        </div>

        {/* Read Aloud Audio Speed */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-purple-600" />
            <span>Narrator Voice Speed</span>
          </label>
          <p className="text-xs text-slate-500">
            Pacing used for Web Speech Read Aloud playback.
          </p>
          <select
            value={readingSpeed}
            onChange={(e) => setReadingSpeed(e.target.value)}
            className="w-full bg-slate-50 py-3 px-4 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="Slow (0.8x)">Slow (0.8x for young readers)</option>
            <option value="Normal (0.95x)">Normal (0.95x clear pacing)</option>
            <option value="Fast (1.1x)">Fast (1.1x)</option>
          </select>
        </div>

        {/* Default Story Length */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-800">Default Story Length</label>
          <select
            value={defaultLength}
            onChange={(e) => setDefaultLength(e.target.value)}
            className="w-full bg-slate-50 py-3 px-4 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            <option value="~ 100 words">~ 100 words (Flash Adventure)</option>
            <option value="~ 200 words">~ 200 words (Standard Tale)</option>
            <option value="~ 300 words">~ 300 words (Medium Chapter)</option>
          </select>
        </div>

        {/* Edge / SLM Optimization Toggle */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-600" />
              <span>Lightweight SLM Local Edge Mode</span>
            </span>
            <p className="text-[11px] text-slate-600">
              Run story synthesis on client-side quantized weights without cloud dependency.
            </p>
          </div>
          <button
            onClick={() => setEdgeInference(!edgeInference)}
            className={`w-12 h-6 rounded-full transition-colors p-1 ${
              edgeInference ? 'bg-[#7047eb]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                edgeInference ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="pt-2">
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-[#7047eb] hover:bg-[#5e38d4] text-white text-xs font-bold rounded-2xl shadow-md transition-all flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

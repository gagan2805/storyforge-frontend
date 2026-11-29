import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const AchievementsPage: React.FC = () => {
  const navigate = useNavigate();

  const achievements = [
    {
      id: 'ach-1',
      title: 'Story Weaver',
      desc: 'Created 5 interactive stories with different tones.',
      icon: '🌟',
      unlocked: true,
      progress: '5 / 5',
    },
    {
      id: 'ach-2',
      title: 'Dragon Whisperer',
      desc: 'Forged a story with Barnaby the friendly dragon.',
      icon: '🐉',
      unlocked: true,
      progress: 'Completed',
    },
    {
      id: 'ach-3',
      title: 'Cosmic Navigator',
      desc: 'Explored an alien world on Planet Zephyra.',
      icon: '🚀',
      unlocked: true,
      progress: 'Completed',
    },
    {
      id: 'ach-4',
      title: 'Deep Sea Explorer',
      desc: 'Discovered the lost mermaid pearl with Finn.',
      icon: '🐬',
      unlocked: true,
      progress: 'Completed',
    },
    {
      id: 'ach-5',
      title: 'Mystery Detective',
      desc: 'Uncovered the secrets of the Talking Library.',
      icon: '🔍',
      unlocked: true,
      progress: 'Completed',
    },
    {
      id: 'ach-6',
      title: 'Epic Novelist',
      desc: 'Create a story with 500+ words across multiple chapters.',
      icon: '👑',
      unlocked: false,
      progress: '2 / 5 chapters',
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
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
            <span>My Achievements</span>
            <Trophy className="w-7 h-7 text-yellow-500 fill-yellow-400" />
          </h1>
          <p className="text-slate-500 text-sm">
            You have unlocked 5 of 6 StoryForge badges! Keep creating to earn them all.
          </p>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {achievements.map((item) => (
          <div
            key={item.id}
            className={`p-6 rounded-3xl border transition-all ${
              item.unlocked
                ? 'bg-white border-purple-200/80 shadow-xs hover:shadow-md'
                : 'bg-slate-50/70 border-slate-200 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between">
              <span className="text-4xl">{item.icon}</span>
              {item.unlocked ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Unlocked</span>
                </span>
              ) : (
                <span className="text-xs font-semibold text-slate-400 bg-slate-200/60 px-2.5 py-1 rounded-full">
                  In Progress
                </span>
              )}
            </div>

            <h3 className="font-fredoka text-lg font-bold text-slate-800 mt-4">
              {item.title}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-700">
              <span>Status:</span>
              <span className="font-mono">{item.progress}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AchievementsPage;

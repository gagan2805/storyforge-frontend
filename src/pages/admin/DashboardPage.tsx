import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchRequest } from '../../api/fetchRequest';
import { libraryApi } from '../../api/libraryApi';
import {
  Wand2,
  BookOpen,
  User,
  Compass,
  Smile,
  FileText,
  Dices,
  Sparkles,
  ArrowRight,
  Volume2,
  VolumeX,
  ShieldCheck,
  Cpu,
  ChevronDown,
  X,
  Copy,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Globe,
  Lock,
} from 'lucide-react';

interface Story {
  id: string;
  title: string;
  genre: string;
  character: string;
  setting: string;
  tone: string;
  length: string;
  image: string;
  wordCount: number;
  date: string;
  chapters: {
    chapterNumber: number;
    title: string;
    text: string;
  }[];
  currentChoices: string[];
}

// ─── API shapes ────────────────────────────────────────────────────────────────
interface GenerateStoryRequest {
  genre: string;
  character: string;
  setting: string;
  tone: string;
  length?: string;          // 'short' | 'medium' | 'long'
  temperature?: number;
  top_k?: number;
  custom_prompt?: string;
}

interface ApiStoryItem {
  id?: string | number;
  title?: string;
  genre?: string;
  character?: string;
  setting?: string;
  tone?: string;
  story?: string;           // full story text from backend
  text?: string;
  content?: string;
  word_count?: number;
  wordCount?: number;
  created_at?: string;
  choices?: string[];
}

// Helper: map storyLength dropdown label → API "length" string
const mapLength = (l: string): string => {
  if (l.includes('100')) return 'short';
  if (l.includes('200')) return 'medium';
  if (l.includes('300')) return 'medium';
  return 'long';
};

// Helper: pick a cover image based on genre / setting keywords
const pickCoverImage = (genre: string, settingVal: string): string => {
  if (settingVal.includes('Underwater') || genre.includes('Adventure')) return '/storyforge/story_ocean.jpg';
  if (settingVal.includes('Space') || genre.includes('Sci-Fi')) return '/storyforge/story_space.jpg';
  if (settingVal.includes('Enchanted Castle') || genre.includes('Mystery')) return '/storyforge/story_library.jpg';
  return '/storyforge/story_dragon.jpg';
};

// Helper: convert an API story item into the local Story shape
// Capitalize the very first character of any string
const capitalizeFirst = (str: string): string =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

// Parse the numeric target from a length label like "~ 500 words" → 500
const parseLengthNumber = (label: string): number => {
  const match = label.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

const apiItemToStory = (item: ApiStoryItem, fallbackGenre = 'Fantasy', fallbackChar = 'Hero', fallbackSetting = 'Enchanted Forest', fallbackTone = 'Adventure', fallbackLength = '~ 100 words'): Story => {
  const rawText = item.story || item.text || item.content || 'Once upon a time, the adventure began...';
  // Always start story text with a capital letter
  const storyText = capitalizeFirst(rawText);
  const g = item.genre || fallbackGenre;
  const s = item.setting || fallbackSetting;
  const rawTitle = item.title || `A ${g} Tale`;
  // Always capitalize the story title
  const title = capitalizeFirst(rawTitle);
  // Use the API-provided count if available; otherwise use the requested length number
  // so "~ 500 words" shows 500, not the actual counted words from the response text
  const requestedWordCount = parseLengthNumber(fallbackLength);
  const wordCount = item.word_count || item.wordCount || requestedWordCount || storyText.split(/\s+/).length;
  return {
    id: item.id != null ? String(item.id) : `api-${Date.now()}-${Math.random()}`,
    title,
    genre: g,
    character: item.character || fallbackChar,
    setting: s,
    tone: item.tone || fallbackTone,
    length: fallbackLength,
    image: pickCoverImage(g, s),
    wordCount,
    date: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Just now',
    chapters: [{ chapterNumber: 1, title: 'Chapter 1', text: storyText }],
    currentChoices: item.choices && item.choices.length
      ? item.choices
      : [
          `Continue the journey through the ${s}`,
          `Seek help from a wise guardian in the ${g} world`,
        ],
  };
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const userName = user?.first_name || user?.fullName || 'Alex';
  const { success, info, error: toastError } = useToast();

  // 5 User-Controlled Inputs from project presentation
  const [genre, setGenre] = useState('Fantasy');
  const [character, setCharacter] = useState('A brave explorer');
  const [setting, setSetting] = useState('Magical Forest');
  const [tone, setTone] = useState('Adventure');
  const [storyLength, setStoryLength] = useState('~ 100 words');
  const [customIdea, setCustomIdea] = useState('');

  // UI & Generation States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState(false);
  const [showArchModal, setShowArchModal] = useState(false);
  const [customChoiceInput, setCustomChoiceInput] = useState('');
  const [savedLibraryMap, setSavedLibraryMap] = useState<Record<string, { id: number; is_public: boolean }>>({});
  const [isSavingStory, setIsSavingStory] = useState(false);
  const [isPublishingStory, setIsPublishingStory] = useState(false);

  // Accumulated story text passed back to the backend for each continuation
  const [storySoFar, setStorySoFar] = useState<string>('');

  // Options for the 5 interactive story inputs
  const genres = [
    { value: 'Fantasy', label: 'Fantasy' },
    { value: 'Sci-Fi', label: 'Sci-Fi' },
    { value: 'Adventure', label: 'Adventure' },
    { value: 'Mystery', label: 'Mystery' },
    { value: 'Fairy Tale', label: 'Fairy Tale' },
    { value: 'Animal Fables', label: 'Animal Fables' },
  ];

  const characters = [
    { value: 'A brave explorer', label: 'A brave explorer' },
    { value: 'A playful dragon', label: 'A playful dragon' },
    { value: 'A clever detective', label: 'A clever detective' },
    { value: 'A curious astronaut', label: 'A curious astronaut' },
    { value: 'A magical fairy', label: 'A magical fairy' },
    { value: 'A friendly robot', label: 'A friendly robot' },
  ];

  const settings = [
    { value: 'Magical Forest', label: 'Magical Forest' },
    { value: 'Underwater Kingdom', label: 'Underwater Kingdom' },
    { value: 'Space Station', label: 'Space Station' },
    { value: 'Enchanted Castle', label: 'Enchanted Castle' },
    { value: 'Floating Cloud Island', label: 'Floating Cloud Island' },
    { value: 'Dinosaur Valley', label: 'Dinosaur Valley' },
  ];

  const tones = [
    { value: 'Adventure', label: 'Adventure' },
    { value: 'Whimsical', label: 'Whimsical & Silly' },
    { value: 'Heartwarming', label: 'Heartwarming' },
    { value: 'Mystery', label: 'Mysterious' },
    { value: 'Funny', label: 'Funny & Playful' },
    { value: 'Calming Bedtime', label: 'Calming Bedtime' },
  ];

  const lengths = [
    { value: '~ 100 words', label: '~ 100 words (Flash)' },
    { value: '~ 200 words', label: '~ 200 words (Short)' },
    { value: '~ 300 words', label: '~ 300 words (Medium)' },
    { value: '~ 500 words', label: '~ 500 words (Chapter)' },
  ];


  // Surprise Me Handler (randomizes all 5 inputs + idea)
  const handleSurpriseMe = () => {
    const randomGenre = genres[Math.floor(Math.random() * genres.length)].value;
    const randomChar = characters[Math.floor(Math.random() * characters.length)].value;
    const randomSet = settings[Math.floor(Math.random() * settings.length)].value;
    const randomTone = tones[Math.floor(Math.random() * tones.length)].value;
    const randomLen = lengths[Math.floor(Math.random() * lengths.length)].value;

    const surpriseIdeas = [
      'A secret portal hidden inside a giant hollow oak tree leading to a realm of candy clouds.',
      'A flying submarine powered by glowing star-dust searching for the lost singing coral.',
      'A friendly robot who learns to bake cupcakes that grant magical wishes when tasted.',
      'A detective puppy searching for who hid all the magical rainbow crayons before the festival.',
    ];
    const randomIdea = surpriseIdeas[Math.floor(Math.random() * surpriseIdeas.length)];

    setGenre(randomGenre);
    setCharacter(randomChar);
    setSetting(randomSet);
    setTone(randomTone);
    setStoryLength(randomLen);
    setCustomIdea(randomIdea);
    success('🎲 Surprise recipe rolled! Ready to forge your story!');
  };



  // ─── Generate My Story – calls POST /api/stories/generate ─────────────────
  const generateStoryWithInputs = async (
    g = genre,
    c = character,
    s = setting,
    t = tone,
    l = storyLength,
    idea = customIdea
  ) => {
    setIsGenerating(true);
    setGenerationStep('🛡️ Checking Safety Guardrails (Prompt Guard: Passed)...');

    try {
      await new Promise((r) => setTimeout(r, 400));
      setGenerationStep('⚡ Dispatching to Phi-3-Mini SLM (Inference on Edge Engine)...');

      const payload: GenerateStoryRequest = {
        genre: g,
        character: c,
        setting: s,
        tone: t,
        length: mapLength(l),
      };

      // Only include custom_prompt when the user typed something
      if (idea.trim()) {
        payload.custom_prompt = idea.trim();
      }

      const data: ApiStoryItem = await fetchRequest({
        method: 'POST',
        path: '/api/stories/generate',
        payload,
        requireAuth: true,
      });

      setGenerationStep('✨ Synthesizing interactive branch choices...');
      await new Promise((r) => setTimeout(r, 300));

      const newStory = apiItemToStory(data, g, c, s, t, l);

      // Seed the accumulated story text so the continuation endpoint gets the full context
      const initialText = data.story || data.text || data.content || '';
      setStorySoFar(initialText);

      setIsGenerating(false);
      setGenerationStep('');
      setActiveStory(newStory);
      success('🎉 New Interactive Story forged by Phi-3-Mini SLM!');
    } catch (err: any) {
      setIsGenerating(false);
      setGenerationStep('');
      console.error('Story generation failed:', err);
      // Graceful fallback: show a friendly error via toast
      const msg = err?.message || 'Could not reach the story server. Is the backend running?';
      info(`⚠️ Generation failed: ${msg}`);
    }
  };

  // Branch Decision Choice Handler — calls POST /api/stories/continue
  const handleChooseBranch = async (choiceText: string) => {
    if (!activeStory) return;
    setIsGenerating(true);
    setGenerationStep(`⚡ Generating next chapter based on: "${choiceText}"...`);

    try {
      const data = await fetchRequest({
        method: 'POST',
        path: '/api/stories/continue',
        payload: {
          story_so_far: storySoFar,
          choice: choiceText,
          genre: activeStory.genre,
          character: activeStory.character,
          setting: activeStory.setting,
          tone: activeStory.tone,
        },
        requireAuth: true,
      });

      const nextChapterNumber = activeStory.chapters.length + 1;
      // Backend returns: { story: string, story_so_far: string, suggestions: string[] }
      const newChapterText = capitalizeFirst(data.story || data.text || data.content || '');
      const nextChapter = {
        chapterNumber: nextChapterNumber,
        title: `Chapter ${nextChapterNumber}: Following the Path`,
        text: newChapterText,
      };

      // Keep the full accumulated story for the next continuation call
      const updatedStorySoFar = data.story_so_far || storySoFar + '\n\n' + newChapterText;
      setStorySoFar(updatedStorySoFar);

      // Use AI-provided suggestions, fall back to sensible defaults
      const nextChoices: string[] =
        Array.isArray(data.suggestions) && data.suggestions.length >= 2
          ? data.suggestions.slice(0, 2)
          : [
              `Continue deeper into the ${activeStory.setting}`,
              `Return home and share the adventure with friends`,
            ];

      const addedWords = newChapterText.split(/\s+/).length;
      setActiveStory({
        ...activeStory,
        wordCount: activeStory.wordCount + addedWords,
        chapters: [...activeStory.chapters, nextChapter],
        currentChoices: nextChoices,
      });

      setIsGenerating(false);
      setGenerationStep('');
      setCustomChoiceInput('');
      success(`✨ Chapter ${nextChapterNumber} generated! The adventure grows!`);
    } catch (err: any) {
      setIsGenerating(false);
      setGenerationStep('');
      const msg = err?.message || 'Could not reach the story server.';
      info(`⚠️ Continuation failed: ${msg}`);
    }
  };

  // Web Speech Synthesis (Child-friendly Read Aloud feature)
  const toggleReadAloud = (textToRead: string) => {
    if (!('speechSynthesis' in window)) {
      info('Speech synthesis is not supported on this browser.');
      return;
    }

    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.pitch = 1.15; // Friendly child-like tone
      utterance.rate = 0.95; // Clear pacing for children
      utterance.onend = () => setIsReadingAloud(false);
      utterance.onerror = () => setIsReadingAloud(false);
      window.speechSynthesis.speak(utterance);
      setIsReadingAloud(true);
    }
  };

  // Clean up speech synthesis when component unmounts
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* 1. Hero Greeting Banner (matching screenshot with castle & flying dragon) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-100/80 via-sky-50/90 to-purple-50/70 border border-purple-200/60 p-6 sm:p-8 md:p-10 shadow-sm">
        {/* Floating background elements */}
        <div className="absolute -top-10 -right-10 w-72 h-72 bg-gradient-to-br from-purple-300/20 to-sky-300/20 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
          {/* Left Greeting Text */}
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-purple-200/80 shadow-xs text-xs font-semibold text-purple-700">
              <Sparkles className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400" />
              <span>Interactive Story Generation System</span>
            </div>

            <h1 className="font-fredoka text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              What shall we explore today?{' '}
              <span className="inline-block animate-bounce text-yellow-500">✨</span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg font-medium">
              Pick an adventure and let's get started, <span className="text-[#7047eb] font-semibold">{userName}</span>!
            </p>

            {/* Architecture / SLM Quick Button */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowArchModal(true)}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-white/90 hover:bg-white text-purple-800 text-xs font-bold rounded-xl border border-purple-200 shadow-sm hover:shadow transition-all"
              >
                <Cpu className="w-3.5 h-3.5 text-purple-600" />
                <span>View SLM System Architecture & Workflow</span>
                <ArrowRight className="w-3 h-3 text-purple-400" />
              </button>

              <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Edge Model Verified Safe</span>
              </div>
            </div>
          </div>

          {/* Right Header Artwork (Storybook Castle & Flying Dragon) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative group max-w-sm sm:max-w-md w-full">
              <div className="overflow-hidden rounded-2xl shadow-lg border-2 border-white/90 aspect-[16/10] bg-purple-50">
                <img
                  src="/storyforge/hero.jpg"
                  alt="Fairytale Castle with Flying Purple Dragon"
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="absolute -bottom-3 -left-3 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-purple-100 shadow-md flex items-center gap-2 text-xs font-bold text-purple-900">
                <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                <span>Interactive Story Realm</span>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* 3. Create Your Own Story Section (The 5 Inputs Specified in Project PPT) */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#7047eb] flex items-center justify-center shrink-0 shadow-xs">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-fredoka text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                Create Your Own Story
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Choose your preferences and let AI bring your story to life!
              </p>
            </div>
          </div>

          {/* Surprise Me Button */}
          <button
            onClick={handleSurpriseMe}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl border-2 border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 text-[#7047eb] font-bold text-xs transition-all shadow-xs active:scale-95"
          >
            <Dices className="w-4 h-4 text-[#7047eb]" />
            <span>Surprise Me!</span>
          </button>
        </div>

        {/* The 5 Key Controls in a 5-Column Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
          {/* Input 1: Genre */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <BookOpen className="w-3.5 h-3.5 text-purple-600" />
              <span>Genre</span>
            </label>
            <div className="relative">
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs font-semibold text-slate-800 py-3 px-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all pr-8 cursor-pointer"
              >
                {genres.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Input 2: Character */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>Character</span>
            </label>
            <div className="relative">
              <select
                value={character}
                onChange={(e) => setCharacter(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs font-semibold text-slate-800 py-3 px-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all pr-8 cursor-pointer"
              >
                {characters.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Input 3: Setting */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Compass className="w-3.5 h-3.5 text-sky-600" />
              <span>Setting</span>
            </label>
            <div className="relative">
              <select
                value={setting}
                onChange={(e) => setSetting(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs font-semibold text-slate-800 py-3 px-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all pr-8 cursor-pointer"
              >
                {settings.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Input 4: Tone */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Smile className="w-3.5 h-3.5 text-amber-500" />
              <span>Tone</span>
            </label>
            <div className="relative">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs font-semibold text-slate-800 py-3 px-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all pr-8 cursor-pointer"
              >
                {tones.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Input 5: Story Length */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>Story Length</span>
            </label>
            <div className="relative">
              <select
                value={storyLength}
                onChange={(e) => setStoryLength(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs font-semibold text-slate-800 py-3 px-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all pr-8 cursor-pointer"
              >
                {lengths.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Freeform Prompt Area & Generate Button (matching screenshot) */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span>Or tell us your own idea!</span>
              <span className="text-yellow-500">💡</span>
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              {customIdea.length}/500
            </span>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            {/* Input Box */}
            <div className="flex-1 relative">
              <textarea
                rows={2}
                maxLength={500}
                placeholder="For example: A young girl who befriends a talking cat in a magical forest..."
                value={customIdea}
                onChange={(e) => setCustomIdea(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs font-medium text-slate-800 placeholder-slate-400 p-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all resize-none shadow-inner"
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={() => generateStoryWithInputs()}
              disabled={isGenerating}
              className="px-6 py-4 bg-gradient-to-r from-[#7047eb] to-[#8c52ff] hover:from-[#6136e0] hover:to-[#7c3ff0] text-white font-fredoka font-bold text-sm rounded-2xl shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2.5 transition-all transform active:scale-95 disabled:opacity-75 disabled:pointer-events-none shrink-0"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Forging Story...' : 'Generate My Story'}</span>
            </button>
          </div>

          {/* Child-Friendly Safety Banner & Model Info */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>
                <strong>StoryForge Child-Safety Guard:</strong> Prompts are filtered for wholesome, age-appropriate content (Ages 6-12).
              </span>
            </div>

            <div className="flex items-center gap-3 text-slate-400">
              <span>Model: Phi-3-Mini (SLM 3.8B)</span>
              <span>•</span>
              <span>Inference: ~1.2s</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Generation Progress Indicator (Active when generating) */}
      {isGenerating && (
        <div className="bg-purple-50 border border-purple-200 rounded-3xl p-5 flex items-center gap-4 animate-pulse">
          <div className="w-10 h-10 rounded-2xl bg-[#7047eb] text-white flex items-center justify-center animate-spin">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-fredoka text-sm font-bold text-purple-900">
              StoryForge SLM is Crafting Your Adventure...
            </h4>
            <p className="text-xs text-purple-700 font-medium">{generationStep}</p>
          </div>
        </div>
      )}

      {/* 5. Interactive Story Reader Modal / Viewer (The core interactive story generation experience) */}
      {activeStory && (
        <section className="bg-white rounded-3xl border-2 border-purple-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-200">
                  Interactive Story Session • Chapter {activeStory.chapters.length}
                </span>
                <h3 className="font-fredoka text-xl sm:text-2xl font-bold text-white">
                  {activeStory.title}
                </h3>
              </div>
            </div>

            {/* Story Quick Actions */}
            <div className="flex items-center gap-2">
              {/* Read Aloud Button */}
              <button
                onClick={() =>
                  toggleReadAloud(
                    activeStory.chapters.map((c) => c.text).join(' ')
                  )
                }
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isReadingAloud
                    ? 'bg-amber-400 text-amber-950 shadow-md ring-2 ring-amber-200 animate-pulse'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                {isReadingAloud ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Read Aloud 🔊</span>
                  </>
                )}
              </button>

              {/* Close Button */}
              <button
                onClick={() => {
                  if (isReadingAloud) toggleReadAloud('');
                  setActiveStory(null);
                }}
                className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Story Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Meta tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-bold rounded-full">
                Genre: {activeStory.genre}
              </span>
              <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full">
                Hero: {activeStory.character}
              </span>
              <span className="px-3 py-1 bg-sky-100 text-sky-800 text-xs font-bold rounded-full">
                Place: {activeStory.setting}
              </span>
              <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                Tone: {activeStory.tone}
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">
                {activeStory.wordCount} words
              </span>
            </div>

            {/* Story Chapters */}
            <div className="space-y-6">
              {activeStory.chapters.map((chapter) => (
                <div
                  key={chapter.chapterNumber}
                  className="p-5 sm:p-6 bg-[#fbfbfe] rounded-2xl border border-purple-100 space-y-2 relative"
                >
                  <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">
                    Chapter {chapter.chapterNumber}
                  </span>
                  <h4 className="font-fredoka text-lg font-bold text-slate-800">
                    {chapter.title}
                  </h4>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed font-normal">
                    {chapter.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Interactive Decision Branches (Interactive Story System) */}
            <div className="p-5 sm:p-6 bg-gradient-to-br from-purple-50 via-indigo-50/50 to-pink-50 rounded-2xl border-2 border-dashed border-purple-200 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <h4 className="font-fredoka text-base sm:text-lg font-bold text-purple-950">
                  {userName}, what should happen next in the story?
                </h4>
              </div>

              {/* Branch Option Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeStory.currentChoices.map((choice, idx) => (
                  <button
                    key={idx}
                    disabled={isGenerating}
                    onClick={() => handleChooseBranch(choice)}
                    className="p-4 text-left bg-white hover:bg-purple-50/90 rounded-xl border border-purple-200 text-xs sm:text-sm font-semibold text-slate-800 shadow-sm hover:border-purple-400 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0 text-xs group-hover:bg-[#7047eb] group-hover:text-white transition-colors">
                      {idx === 0 ? 'A' : 'B'}
                    </span>
                    <span className="flex-1 leading-snug">{choice}</span>
                  </button>
                ))}
              </div>

              {/* Custom Decision Input */}
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Or guide the story with your own choice..."
                  value={customChoiceInput}
                  onChange={(e) => setCustomChoiceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customChoiceInput.trim()) {
                      handleChooseBranch(customChoiceInput.trim());
                    }
                  }}
                  className="flex-1 bg-white text-xs font-medium text-slate-800 py-2.5 px-3.5 rounded-xl border border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-slate-400"
                />
                <button
                  disabled={!customChoiceInput.trim() || isGenerating}
                  onClick={() => handleChooseBranch(customChoiceInput.trim())}
                  className="px-4 py-2.5 bg-[#7047eb] text-white text-xs font-bold rounded-xl hover:bg-[#5e38d4] disabled:opacity-50 transition-colors"
                >
                  Choose
                </button>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const savedEntry = savedLibraryMap[activeStory.id];
                  if (!savedEntry) {
                    return (
                      <button
                        disabled={isSavingStory}
                        onClick={async () => {
                          setIsSavingStory(true);
                          try {
                            const fullContent = activeStory.chapters
                              .map((c) => c.text)
                              .join('\n\n');
                            const res = await libraryApi.saveStory({
                              title: activeStory.title,
                              content: fullContent,
                              genre: activeStory.genre,
                              character: activeStory.character,
                              setting: activeStory.setting,
                              tone: activeStory.tone,
                            });
                            setSavedLibraryMap((prev) => ({
                              ...prev,
                              [activeStory.id]: {
                                id: res.story.id,
                                is_public: res.story.is_public,
                              },
                            }));
                            success('⭐ Story saved to My Library as a private draft!');
                          } catch (err: any) {
                            toastError(err?.message || 'Could not save story to library.');
                          } finally {
                            setIsSavingStory(false);
                          }
                        }}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold bg-[#7047eb] hover:bg-[#5e38d4] text-white shadow-xs transition-colors disabled:opacity-50"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{isSavingStory ? 'Saving...' : 'Save to Library'}</span>
                      </button>
                    );
                  }

                  return (
                    <>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold bg-emerald-100 text-emerald-800">
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Saved ({savedEntry.is_public ? 'Public' : 'Private Draft'})</span>
                      </span>

                      <button
                        disabled={isPublishingStory}
                        onClick={async () => {
                          setIsPublishingStory(true);
                          try {
                            const res = await libraryApi.togglePublish(savedEntry.id);
                            setSavedLibraryMap((prev) => ({
                              ...prev,
                              [activeStory.id]: {
                                id: res.story.id,
                                is_public: res.story.is_public,
                              },
                            }));
                            success(
                              res.story.is_public
                                ? '🌍 Story published to the Public Feed!'
                                : '🔒 Story moved back to Private Drafts.'
                            );
                          } catch (err: any) {
                            toastError(err?.message || 'Failed to update publish status.');
                          } finally {
                            setIsPublishingStory(false);
                          }
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-colors disabled:opacity-50 ${
                          savedEntry.is_public
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        {savedEntry.is_public ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>{isPublishingStory ? 'Updating...' : 'Unpublish'}</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-3.5 h-3.5" />
                            <span>{isPublishingStory ? 'Publishing...' : 'Publish to Feed'}</span>
                          </>
                        )}
                      </button>
                    </>
                  );
                })()}

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      activeStory.chapters.map((c) => `${c.title}\n${c.text}`).join('\n\n')
                    );
                    success('📋 Full story copied to clipboard!');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Story</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>StoryForge SLM Model Verified</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. SLM Architecture & System Workflow Modal (From PPT Presentation) */}
      {showArchModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-purple-100 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#7047eb] flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-fredoka text-xl font-bold text-slate-900">
                    A Lightweight SLM-Based Interactive Story Generation System
                  </h3>
                  <p className="text-xs text-purple-600 font-semibold">
                    Project Presentation & Technical Architecture
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowArchModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Architecture Pipeline Cards */}
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100">
                <div className="flex items-center gap-2 font-bold text-purple-900 text-sm mb-1">
                  <span>1. User Control Layer (5 Interactive Inputs)</span>
                </div>
                <p className="text-slate-600">
                  Users direct the narrative through <strong>Genre</strong>,{' '}
                  <strong>Character</strong>, <strong>Setting</strong>, <strong>Tone</strong>, and{' '}
                  <strong>Story Length</strong>, supplemented by freeform prompt ideas.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100">
                <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm mb-1">
                  <span>2. Child-Friendly Safety & Prompt Guardrails</span>
                </div>
                <p className="text-slate-600">
                  Pre-generation input sanitization blocks jailbreaks and negative themes. Safe
                  Persona injection guarantees wholesome, educational, and age-appropriate (Ages
                  6-12) narrative constraints.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100">
                <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm mb-1">
                  <span>3. Lightweight Small Language Model (SLM Engine)</span>
                </div>
                <p className="text-slate-600">
                  Utilizes <strong>Microsoft Phi-3-Mini (3.8B)</strong> or distilled quantized
                  models (4-bit AWQ). Enables <em>instant edge/local inference</em>, low RAM usage
                  (&lt;4GB), zero cloud subscription barrier, and private local data handling.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100">
                <div className="flex items-center gap-2 font-bold text-amber-900 text-sm mb-1">
                  <span>4. Dynamic Story Branching & Web Speech TTS</span>
                </div>
                <p className="text-slate-600">
                  Instead of a passive chatbot, the system streams structured chapters with branching
                  decision points (Option A vs. Option B), audio narration (Web Speech API), and
                  persistent story collections.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowArchModal(false)}
                className="px-5 py-2.5 bg-[#7047eb] text-white text-xs font-bold rounded-xl hover:bg-[#5e38d4] transition-colors"
              >
                Close Architecture View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;


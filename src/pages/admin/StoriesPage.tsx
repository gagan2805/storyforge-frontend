import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Clock,
  Heart,
  MessageCircle,
  Volume2,
  VolumeX,
  Globe,
  Lock,
  BookOpen,
  X,
  Send,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { libraryApi } from '../../api/libraryApi';
import type { LibraryStory, StoryComment } from '../../api/types';

type VisibilityFilter = 'all' | 'private' | 'public';

const pickCoverImage = (genre?: string, setting?: string): string => {
  const g = (genre || '').toLowerCase();
  const s = (setting || '').toLowerCase();
  if (s.includes('underwater') || g.includes('adventure')) return '/storyforge/story_ocean.jpg';
  if (s.includes('space') || g.includes('sci-fi')) return '/storyforge/story_space.jpg';
  if (s.includes('castle') || g.includes('mystery')) return '/storyforge/story_library.jpg';
  return '/storyforge/story_dragon.jpg';
};

export const StoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, info, error: toastError } = useToast();

  const [stories, setStories] = useState<LibraryStory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visibility, setVisibility] = useState<VisibilityFilter>('all');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [readingAudioId, setReadingAudioId] = useState<number | null>(null);
  const [togglingPublishId, setTogglingPublishId] = useState<number | null>(null);

  // Detail modal state
  const [selectedStory, setSelectedStory] = useState<LibraryStory | null>(null);
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const genres = ['All', 'Fantasy', 'Adventure', 'Sci-Fi', 'Mystery', 'Fairy Tale', 'Animal Fables'];

  const fetchStories = useCallback(async () => {
    setIsLoading(true);
    try {
      const visParam = visibility === 'all' ? undefined : visibility;
      const res = await libraryApi.getMyStories(visParam);
      setStories(res.stories || []);
    } catch (err: any) {
      toastError(err?.message || 'Failed to load your stories.');
    } finally {
      setIsLoading(false);
    }
  }, [visibility, toastError]);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const filteredStories =
    selectedGenre === 'All'
      ? stories
      : stories.filter((s) => (s.genre || '').toLowerCase() === selectedGenre.toLowerCase());

  const handleTogglePublish = async (story: LibraryStory, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setTogglingPublishId(story.id);
    try {
      const res = await libraryApi.togglePublish(story.id);
      setStories((prev) => {
        // If filtering by visibility and status changed, update or remove accordingly
        if (visibility !== 'all') {
          return prev.filter((s) => s.id !== story.id);
        }
        return prev.map((s) => (s.id === story.id ? res.story : s));
      });
      if (selectedStory?.id === story.id) {
        setSelectedStory(res.story);
      }
      success(res.message || (res.story.is_public ? 'Story published!' : 'Story unpublished.'));
    } catch (err: any) {
      toastError(err?.message || 'Could not update publish status.');
    } finally {
      setTogglingPublishId(null);
    }
  };

  const handleReadAloud = (id: number, text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!('speechSynthesis' in window)) {
      info('Speech synthesis is not supported on this device.');
      return;
    }

    if (readingAudioId === id) {
      window.speechSynthesis.cancel();
      setReadingAudioId(null);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.15;
      utterance.rate = 0.95;
      utterance.onend = () => setReadingAudioId(null);
      utterance.onerror = () => setReadingAudioId(null);
      window.speechSynthesis.speak(utterance);
      setReadingAudioId(id);
    }
  };

  const openStoryDetail = async (story: LibraryStory) => {
    setSelectedStory(story);
    setComments([]);
    setNewComment('');
    if (story.is_public) {
      setLoadingComments(true);
      try {
        const res = await libraryApi.getComments(story.id, true);
        setComments(res.comments || []);
      } catch {
        // ignore if comments unavailable
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStory || !newComment.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await libraryApi.addComment(selectedStory.id, newComment.trim());
      setComments((prev) => [...prev, res.comment]);
      setSelectedStory((prev) =>
        prev ? { ...prev, comment_count: prev.comment_count + 1 } : prev
      );
      setStories((prev) =>
        prev.map((s) =>
          s.id === selectedStory.id ? { ...s, comment_count: s.comment_count + 1 } : s
        )
      );
      setNewComment('');
      success('Comment added!');
    } catch (err: any) {
      toastError(err?.message || 'Failed to add comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-900 mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Story Generator</span>
          </button>
          <h1 className="font-fredoka text-3xl font-bold text-slate-900 flex items-center gap-2">
            <span>My Stories Library</span>
            <span className="text-xl">📚</span>
          </h1>
          <p className="text-slate-500 text-sm">
            Manage your saved private drafts and published stories.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchStories}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-3 bg-white hover:bg-purple-50 text-purple-700 font-bold text-xs rounded-2xl border border-purple-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex items-center gap-2 px-5 py-3 bg-[#7047eb] hover:bg-[#5e38d4] text-white font-fredoka font-bold text-sm rounded-2xl shadow-md shadow-purple-500/25 transition-transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Story</span>
          </button>
        </div>
      </div>

      {/* Visibility & Genre Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Visibility tabs */}
        <div className="inline-flex bg-white p-1 rounded-2xl border border-slate-200 shadow-xs self-start">
          {(
            [
              { key: 'all', label: 'All Stories' },
              { key: 'private', label: 'Private Drafts' },
              { key: 'public', label: 'Published' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setVisibility(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                visibility === tab.key
                  ? 'bg-[#7047eb] text-white shadow-xs'
                  : 'text-slate-600 hover:text-purple-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Genre Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all ${
                selectedGenre === g
                  ? 'bg-purple-100 text-purple-900 border border-purple-300'
                  : 'bg-white text-slate-600 hover:bg-purple-50 border border-slate-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#7047eb] animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading your stories...</p>
        </div>
      ) : filteredStories.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 mx-auto flex items-center justify-center">
            <BookOpen className="w-7 h-7" />
          </div>
          <h3 className="font-fredoka text-xl font-bold text-slate-800">No stories found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {visibility === 'all'
              ? 'Generate a story on the Home page and click "Save to Library" to see it here.'
              : `You don't have any ${visibility === 'private' ? 'private drafts' : 'published stories'} yet.`}
          </p>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-[#7047eb] text-white font-bold text-xs rounded-xl hover:bg-[#5e38d4] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Generate a Story</span>
          </button>
        </div>
      ) : (
        /* Stories Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story) => {
            const wordCount = story.content ? story.content.split(/\s+/).filter(Boolean).length : 0;
            return (
              <div
                key={story.id}
                onClick={() => openStoryDetail(story)}
                className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  {/* Cover Image + Visibility Badge */}
                  <div className="w-full h-44 rounded-2xl overflow-hidden relative mb-4 bg-slate-100">
                    <img
                      src={pickCoverImage(story.genre, story.setting)}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-xs backdrop-blur-sm ${
                        story.is_public
                          ? 'bg-emerald-500/90 text-white'
                          : 'bg-slate-900/75 text-white'
                      }`}
                    >
                      {story.is_public ? (
                        <>
                          <Globe className="w-3 h-3" />
                          <span>Published</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" />
                          <span>Private Draft</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Title & Metadata */}
                  <div className="flex items-center justify-between text-xs font-semibold text-purple-700 mb-1">
                    <span>{story.genre || 'Story'}</span>
                    <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {wordCount} words
                    </span>
                  </div>
                  <h3 className="font-fredoka text-lg font-bold text-slate-900 group-hover:text-purple-700 transition-colors line-clamp-1">
                    {story.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {story.content || 'Click to read story...'}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mt-3 text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-pink-500" />
                      {story.like_count}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 text-indigo-500" />
                      {story.comment_count}
                    </span>
                    <span className="ml-auto text-[11px] text-slate-400">
                      {new Date(story.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={(e) => handleReadAloud(story.id, story.content || story.title, e)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      readingAudioId === story.id
                        ? 'bg-amber-400 text-amber-950 animate-pulse'
                        : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                    }`}
                  >
                    {readingAudioId === story.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Read Aloud</span>
                      </>
                    )}
                  </button>

                  <button
                    disabled={togglingPublishId === story.id}
                    onClick={(e) => handleTogglePublish(story, e)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-50 ${
                      story.is_public
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {story.is_public ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{togglingPublishId === story.id ? 'Updating...' : 'Unpublish'}</span>
                      </>
                    ) : (
                      <>
                        <Globe className="w-3.5 h-3.5" />
                        <span>{togglingPublishId === story.id ? 'Publishing...' : 'Publish'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Story Detail Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedStory(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full border-2 border-purple-200 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white p-6 flex items-start justify-between gap-4 sticky top-0 z-10">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-purple-200 mb-1">
                  <span>{selectedStory.is_public ? '🌍 Published Story' : '🔒 Private Draft'}</span>
                  <span>•</span>
                  <span>{new Date(selectedStory.created_at).toLocaleDateString()}</span>
                </div>
                <h2 className="font-fredoka text-2xl font-bold">{selectedStory.title}</h2>
              </div>
              <button
                onClick={() => setSelectedStory(null)}
                className="p-1.5 text-white/80 hover:text-white rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Tags */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedStory.genre && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-bold rounded-full">
                    Genre: {selectedStory.genre}
                  </span>
                )}
                {selectedStory.character && (
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full">
                    Hero: {selectedStory.character}
                  </span>
                )}
                {selectedStory.setting && (
                  <span className="px-3 py-1 bg-sky-100 text-sky-800 text-xs font-bold rounded-full">
                    Place: {selectedStory.setting}
                  </span>
                )}
                {selectedStory.tone && (
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                    Tone: {selectedStory.tone}
                  </span>
                )}
              </div>

              {/* Full Content */}
              <div className="p-5 bg-[#fbfbfe] rounded-2xl border border-purple-100 text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {selectedStory.content}
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      handleReadAloud(selectedStory.id, selectedStory.content || selectedStory.title)
                    }
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                      readingAudioId === selectedStory.id
                        ? 'bg-amber-400 text-amber-950'
                        : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                    }`}
                  >
                    {readingAudioId === selectedStory.id ? (
                      <>
                        <VolumeX className="w-4 h-4" />
                        <span>Stop Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>Read Aloud</span>
                      </>
                    )}
                  </button>

                  <button
                    disabled={togglingPublishId === selectedStory.id}
                    onClick={() => handleTogglePublish(selectedStory)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50 ${
                      selectedStory.is_public
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {selectedStory.is_public ? (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Globe className="w-4 h-4" />
                        <span>Publish to Feed</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                  <span className="flex items-center gap-1">
                    <Heart className="w-4 h-4 text-pink-500" />
                    {selectedStory.like_count} likes
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 text-indigo-500" />
                    {selectedStory.comment_count} comments
                  </span>
                </div>
              </div>

              {/* Comments Section (for published stories) */}
              {selectedStory.is_public && (
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <h3 className="font-fredoka text-lg font-bold text-slate-800 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-indigo-600" />
                    <span>Comments ({comments.length})</span>
                  </h3>

                  {loadingComments ? (
                    <p className="text-xs text-slate-400">Loading comments...</p>
                  ) : comments.length === 0 ? (
                    <p className="text-xs text-slate-400">No comments yet. Be the first to leave one!</p>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {comments.map((c) => (
                        <div
                          key={c.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800">
                              {c.author.first_name} {c.author.last_name}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {new Date(c.created_at).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleAddComment} className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={2000}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Write a comment..."
                      className="flex-1 bg-purple-50/50 border border-purple-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment || !newComment.trim()}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-[#7047eb] hover:bg-[#5e38d4] text-white text-xs font-bold rounded-xl disabled:opacity-50 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Post</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoriesPage;

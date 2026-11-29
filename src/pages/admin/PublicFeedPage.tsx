import React, { useState, useEffect, useCallback } from 'react';
import {
  Globe,
  Heart,
  MessageCircle,
  Sparkles,
  User,
  X,
  Send,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { libraryApi } from '../../api/libraryApi';
import type { LibraryStory, StoryComment } from '../../api/types';

const pickCoverImage = (genre?: string, setting?: string): string => {
  const g = (genre || '').toLowerCase();
  const s = (setting || '').toLowerCase();
  if (s.includes('underwater') || g.includes('adventure')) return '/storyforge/story_ocean.jpg';
  if (s.includes('space') || g.includes('sci-fi')) return '/storyforge/story_space.jpg';
  if (s.includes('castle') || g.includes('mystery')) return '/storyforge/story_library.jpg';
  return '/storyforge/story_dragon.jpg';
};

export const PublicFeedPage: React.FC = () => {
  const { success, info, error: toastError } = useToast();

  const [stories, setStories] = useState<LibraryStory[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [selectedGenre, setSelectedGenre] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [likingId, setLikingId] = useState<number | null>(null);
  const [readingAudioId, setReadingAudioId] = useState<number | null>(null);

  // Story Detail & Comments modal
  const [selectedStory, setSelectedStory] = useState<LibraryStory | null>(null);
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const genres = ['All', 'Fantasy', 'Adventure', 'Sci-Fi', 'Mystery', 'Fairy Tale', 'Animal Fables'];

  const fetchPublicStories = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await libraryApi.getPublicStories({
        genre: selectedGenre,
        page,
        page_size: pageSize,
      });
      setStories(res.stories || []);
      setTotal(res.total || 0);
    } catch (err: any) {
      toastError(err?.message || 'Failed to load public stories.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedGenre, page, toastError]);

  useEffect(() => {
    fetchPublicStories();
  }, [fetchPublicStories]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const handleReadAloud = (story: LibraryStory, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!('speechSynthesis' in window)) {
      info('Speech synthesis is not supported on this device.');
      return;
    }

    if (readingAudioId === story.id) {
      window.speechSynthesis.cancel();
      setReadingAudioId(null);
    } else {
      window.speechSynthesis.cancel();
      const textToRead =
        story.content ||
        `${story.title}. A ${story.genre || ''} story featuring ${story.character || 'a hero'} in ${story.setting || 'a magical world'}.`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.pitch = 1.15;
      utterance.rate = 0.95;
      utterance.onend = () => setReadingAudioId(null);
      utterance.onerror = () => setReadingAudioId(null);
      window.speechSynthesis.speak(utterance);
      setReadingAudioId(story.id);
    }
  };

  const handleGenreChange = (genre: string) => {
    setSelectedGenre(genre);
    setPage(1);
  };

  const handleToggleLike = async (story: LibraryStory, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setLikingId(story.id);
    try {
      const res = await libraryApi.toggleLike(story.id);
      setLikedIds((prev) => ({ ...prev, [story.id]: res.liked }));
      setStories((prev) =>
        prev.map((s) => (s.id === story.id ? { ...s, like_count: res.like_count } : s))
      );
      if (selectedStory?.id === story.id) {
        setSelectedStory((prev) => (prev ? { ...prev, like_count: res.like_count } : prev));
      }
    } catch (err: any) {
      toastError(err?.message || 'Could not update like.');
    } finally {
      setLikingId(null);
    }
  };

  const openStoryDetail = async (story: LibraryStory) => {
    setSelectedStory(story);
    setComments([]);
    setNewComment('');
    setLoadingComments(true);
    try {
      const res = await libraryApi.getComments(story.id, true);
      setComments(res.comments || []);
    } catch {
      // ignore
    } finally {
      setLoadingComments(false);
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
      toastError(err?.message || 'Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold mb-2">
            <Globe className="w-3.5 h-3.5" />
            <span>Community Showcase</span>
          </div>
          <h1 className="font-fredoka text-3xl font-bold text-slate-900 flex items-center gap-2">
            <span>Public Story Feed</span>
            <span className="text-xl">🌍</span>
          </h1>
          <p className="text-slate-500 text-sm">
            Discover stories published by the StoryForge community — like and comment!
          </p>
        </div>

        <button
          onClick={fetchPublicStories}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-purple-50 text-purple-700 font-bold text-xs rounded-2xl border border-purple-200 transition-colors self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Genre Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {genres.map((g) => (
          <button
            key={g}
            onClick={() => handleGenreChange(g)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              selectedGenre === g
                ? 'bg-[#7047eb] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-purple-50 border border-slate-200'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Feed Grid */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#7047eb] animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading public stories...</p>
        </div>
      ) : stories.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-purple-400 mx-auto" />
          <h3 className="font-fredoka text-xl font-bold text-slate-800">No public stories yet</h3>
          <p className="text-sm text-slate-500">
            Be the first to publish a story from your library!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => {
            const isLiked = Boolean(likedIds[story.id]);
            return (
              <div
                key={story.id}
                onClick={() => openStoryDetail(story)}
                className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="w-full h-40 rounded-2xl overflow-hidden relative mb-4 bg-slate-100">
                    <img
                      src={pickCoverImage(story.genre, story.setting)}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {story.genre && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-purple-800 text-[11px] font-bold shadow-xs">
                        {story.genre}
                      </span>
                    )}
                  </div>

                  <h3 className="font-fredoka text-lg font-bold text-slate-900 group-hover:text-purple-700 transition-colors line-clamp-1">
                    {story.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {story.character && (
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[11px] font-semibold rounded-full">
                        {story.character}
                      </span>
                    )}
                    {story.setting && (
                      <span className="px-2 py-0.5 bg-sky-50 text-sky-700 text-[11px] font-semibold rounded-full">
                        {story.setting}
                      </span>
                    )}
                    {story.tone && (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-[11px] font-semibold rounded-full">
                        {story.tone}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
                    <User className="w-3.5 h-3.5 text-purple-500" />
                    <span className="font-medium">
                      {story.author.first_name} {story.author.last_name}
                    </span>
                    <span className="ml-auto text-[11px] text-slate-400">
                      {new Date(story.published_at || story.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Like, Read Aloud & Comment footer */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      disabled={likingId === story.id}
                      onClick={(e) => handleToggleLike(story, e)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        isLiked
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-slate-100 hover:bg-pink-50 text-slate-700 hover:text-pink-700'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-pink-600 text-pink-600' : ''}`} />
                      <span>{story.like_count}</span>
                    </button>

                    <button
                      onClick={(e) => handleReadAloud(story, e)}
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
                  </div>

                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 group-hover:text-purple-700">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{story.comment_count}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {total > pageSize && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-purple-50 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>
          <span className="text-xs font-bold text-slate-600">
            Page {page} of {totalPages} ({total} stories)
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-purple-50 disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Story Detail & Comments Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedStory(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full border-2 border-purple-200 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white p-6 flex items-start justify-between gap-4 sticky top-0 z-10">
              <div>
                <p className="text-xs font-bold text-purple-200 mb-1">
                  By {selectedStory.author.first_name} {selectedStory.author.last_name} •{' '}
                  {new Date(selectedStory.published_at || selectedStory.created_at).toLocaleDateString()}
                </p>
                <h2 className="font-fredoka text-2xl font-bold">{selectedStory.title}</h2>
              </div>
              <button
                onClick={() => setSelectedStory(null)}
                className="p-1.5 text-white/80 hover:text-white rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Metadata badges */}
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

              {selectedStory.content && (
                <div className="p-5 bg-[#fbfbfe] rounded-2xl border border-purple-100 text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {selectedStory.content}
                </div>
              )}

              {/* Like & Read Aloud Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    disabled={likingId === selectedStory.id}
                    onClick={() => handleToggleLike(selectedStory)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                      likedIds[selectedStory.id]
                        ? 'bg-pink-100 text-pink-700'
                        : 'bg-slate-100 hover:bg-pink-50 text-slate-700 hover:text-pink-700'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        likedIds[selectedStory.id] ? 'fill-pink-600 text-pink-600' : ''
                      }`}
                    />
                    <span>
                      {likedIds[selectedStory.id] ? 'Liked' : 'Like Story'} ({selectedStory.like_count})
                    </span>
                  </button>

                  <button
                    onClick={() => handleReadAloud(selectedStory)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                      readingAudioId === selectedStory.id
                        ? 'bg-amber-400 text-amber-950 animate-pulse'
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
                </div>
              </div>

              {/* Comments */}
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <h3 className="font-fredoka text-lg font-bold text-slate-800 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-indigo-600" />
                  <span>Comments ({comments.length})</span>
                </h3>

                {loadingComments ? (
                  <p className="text-xs text-slate-400">Loading comments...</p>
                ) : comments.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No comments yet. Be the first to share your thoughts!
                  </p>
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
                    placeholder="Add a comment (max 2000 chars)..."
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicFeedPage;

import { fetchRequest } from './fetchRequest';
import type {
  SaveStoryPayload,
  SaveStoryResponse,
  PublishStoryResponse,
  PublicStoriesResponse,
  MyStoriesResponse,
  LikeStoryResponse,
  StoryCommentsResponse,
  AddCommentResponse,
} from './types';

export const libraryApi = {
  /** Save a generated story as a private draft */
  saveStory: (payload: SaveStoryPayload): Promise<SaveStoryResponse> =>
    fetchRequest({
      method: 'POST',
      path: '/api/library/save',
      payload,
      requireAuth: true,
    }),

  /** Toggle a story between private draft and public (author only) */
  togglePublish: (storyId: number): Promise<PublishStoryResponse> =>
    fetchRequest({
      method: 'POST',
      path: `/api/library/${storyId}/publish`,
      requireAuth: true,
    }),

  /** Browse paginated public stories with optional genre filter */
  getPublicStories: (params?: {
    genre?: string;
    page?: number;
    page_size?: number;
  }): Promise<PublicStoriesResponse> => {
    const query = new URLSearchParams();
    if (params?.genre && params.genre !== 'All') query.set('genre', params.genre);
    if (params?.page) query.set('page', String(params.page));
    if (params?.page_size) query.set('page_size', String(params.page_size));
    const qs = query.toString();
    return fetchRequest({
      method: 'GET',
      path: `/api/library/public${qs ? `?${qs}` : ''}`,
      requireAuth: false,
    });
  },

  /** Fetch all stories for the logged-in user (private drafts + published) */
  getMyStories: (visibility?: 'private' | 'public'): Promise<MyStoriesResponse> => {
    const qs = visibility ? `?visibility=${visibility}` : '';
    return fetchRequest({
      method: 'GET',
      path: `/api/library/my${qs}`,
      requireAuth: true,
    });
  },

  /** Toggle like/unlike on a public story */
  toggleLike: (storyId: number): Promise<LikeStoryResponse> =>
    fetchRequest({
      method: 'POST',
      path: `/api/library/${storyId}/like`,
      requireAuth: true,
    }),

  /** Add a comment to a public story (max 2000 chars) */
  addComment: (storyId: number, content: string): Promise<AddCommentResponse> =>
    fetchRequest({
      method: 'POST',
      path: `/api/library/${storyId}/comments`,
      payload: { content },
      requireAuth: true,
    }),

  /** Get all comments on a story (oldest first) */
  getComments: (storyId: number, sendAuth = true): Promise<StoryCommentsResponse> =>
    fetchRequest({
      method: 'GET',
      path: `/api/library/${storyId}/comments`,
      requireAuth: sendAuth,
    }),
};

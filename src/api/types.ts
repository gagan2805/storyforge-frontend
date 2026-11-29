export type AgeGroup = 'children' | 'teen' | 'young_adult' | 'adult';

/** Full user object returned by the StoryForge backend */
export interface StoryForgeUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  dob: string;        // YYYY-MM-DD
  age: number;
  age_group: AgeGroup;
  created_at: string; // ISO 8601
}

/** Thin shape kept in AuthContext / localStorage */
export interface User {
  id?: number | string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string | null;
  dob?: string;
  age?: number;
  age_group?: AgeGroup;
  /** Legacy / convenience aliases */
  username?: string;
  fullName?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token?: string;
}

/** Shape of a 400/401 error response from the StoryForge API */
export interface ApiErrorDetail {
  [field: string]: string[];
}
export interface ApiErrorResponse {
  error: string;
  detail?: ApiErrorDetail;
}

// ─── Story Library Types ─────────────────────────────────────────────────────

export interface AuthorSummary {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}

export interface LibraryStory {
  id: number;
  title: string;
  content?: string;
  genre?: string;
  character?: string;
  setting?: string;
  tone?: string;
  is_public: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author: AuthorSummary;
  like_count: number;
  comment_count: number;
}

export interface StoryComment {
  id: number;
  content: string;
  author: AuthorSummary;
  created_at: string;
  updated_at: string;
}

export interface SaveStoryPayload {
  title: string;
  content: string;
  genre?: string;
  character?: string;
  setting?: string;
  tone?: string;
}

export interface SaveStoryResponse {
  message: string;
  story: LibraryStory;
}

export interface PublishStoryResponse {
  message: string;
  story: LibraryStory;
}

export interface PublicStoriesResponse {
  total: number;
  page: number;
  page_size: number;
  stories: LibraryStory[];
}

export interface MyStoriesResponse {
  stories: LibraryStory[];
}

export interface LikeStoryResponse {
  liked: boolean;
  like_count: number;
}

export interface StoryCommentsResponse {
  story_id: number;
  comment_count: number;
  comments: StoryComment[];
}

export interface AddCommentResponse {
  message: string;
  comment: StoryComment;
}

# StoryForge — Project Implementation Document

**Purpose:** Presentation-ready summary of features implemented in the StoryForge frontend project  
**Date:** 29 November 2026  
**Repository:** `gagan2805/storyforge-frontend`  
**Application:** React 19 + TypeScript + Vite web application

---

## 1. Project Overview

StoryForge is a child-safe, AI-assisted interactive storytelling platform. It enables users to generate personalized stories, continue stories through branching choices, save drafts, publish stories, explore community content, and interact through likes and comments.

The project follows a modern single-page application architecture with protected routes, persistent authentication, reusable contexts, API abstraction, responsive layouts, and a polished child-friendly visual design.

### Core Value Proposition

- Makes story creation easy through guided inputs and an AI generation engine.
- Gives users control over genre, character, setting, tone, and story length.
- Allows stories to continue through AI-generated branches or custom choices.
- Provides a private library and public publishing workflow.
- Includes read-aloud support, age-aware profile information, and child-safety messaging.

---

## 2. Implemented Modules

| Module | Key Implementations |
|---|---|
| Authentication | Login, registration, forgot-password request, logout, protected routes |
| Session Management | Access/refresh token handling, session persistence, automatic token refresh, rehydration |
| AI Story Generator | Five story inputs, custom idea, random “Surprise Me,” story generation, branching continuations |
| Story Reader | Chapter display, word counts, choice cards, custom continuation input, copy support |
| Read Aloud | Browser speech synthesis for stories and library/public feed cards |
| Story Library | Private/public filtering, genre filtering, refresh, publishing/unpublishing, comments |
| Public Community Feed | Paginated public stories, genre filters, likes, comments, read aloud |
| Profile | Account details, age group, content-safety tier, story and engagement statistics |
| Achievements | Badge and progress presentation for gamification |
| Settings | Safety, narration speed, default length, and edge-mode preference UI |
| App Shell | Responsive sidebar, top navigation, search field, notifications, profile menu |
| Feedback and Errors | Toast notifications, loading indicators, API error handling, validation messages |

---

## 3. Authentication and Account Management

### 3.1 Registration

- Supports first name, last name, email, password, date of birth, and optional phone number.
- Uses field-level validation and non-field API error handling.
- Password field includes visibility toggle and an eight-character strength hint.
- Date of birth is used to support age-appropriate content filters.
- Registration calls `/api/auth/register` and establishes an authenticated session.

### 3.2 Login

- Email and password login interface.
- Password visibility toggle.
- Forgot-password navigation.
- Login calls `/api/auth/login`.
- Field/API errors are shown to users.
- Successful login stores access token, refresh token, and user profile in local storage.

### 3.3 Forgot Password

- Accepts a registered email and calls `/api/auth/forgot-password`.
- Displays a confirmation state after a successful request.
- Includes navigation back to login.

### 3.4 Logout

- Sends a best-effort server-side logout request.
- Clears access token, refresh token, and cached user data.
- Redirects the user to the login route.

---

## 4. Secure Session and Routing

- `AuthContext` centralizes authentication state and operations.
- The application rehydrates login state from browser storage on startup.
- `isAuthenticated` is derived from token availability.
- Protected StoryForge routes redirect unauthenticated users to login.
- Authenticated users are redirected away from authentication pages.
- Unknown routes fall back to the appropriate authenticated or unauthenticated destination.
- Loading screens appear while session state is being verified.
- Routing is modular, with separate auth and admin route configurations.

### Token Refresh

- API requests attach the access token in the `Authorization` header.
- HTTP 401 or 403 responses trigger a refresh attempt.
- The refresh endpoint is `/api/auth/token/refresh`.
- Concurrent refresh attempts are combined into one shared refresh operation.
- A successful refresh updates the stored access token and optionally the refresh token.
- Failed refresh clears credentials and redirects to login.

---

## 5. AI Story Generation

The dashboard is the main story-creation experience.

### 5.1 User-Controlled Story Inputs

1. **Genre:** Fantasy, Sci-Fi, Adventure, Mystery, Fairy Tale, Animal Fables.
2. **Character:** Explorer, dragon, detective, astronaut, fairy, robot, or related presets.
3. **Setting:** Forest, underwater kingdom, space station, castle, cloud island, dinosaur valley.
4. **Tone:** Adventure, whimsical, heartwarming, mystery, funny, or bedtime.
5. **Length:** Approximately 100, 200, 300, or 500 words.

Users may also enter a custom story idea or prompt.

### 5.2 Surprise Me

- Randomly selects values for genre, character, setting, tone, and length.
- Applies a predefined surprise idea.
- Immediately opens the generation workflow.

### 5.3 Story Generation

- Calls `POST /api/stories/generate` with selected parameters.
- Displays staged progress states while the backend generates the story.
- Normalizes titles and text returned by the API.
- Assigns chapter and cover metadata.
- Estimates or reads the returned word count.
- Generates suggested story branches or fallback choices.

### 5.4 Interactive Continuations

- Calls `POST /api/stories/continue`.
- Sends prior story text plus the selected or custom branch choice.
- Appends a newly generated chapter.
- Updates accumulated story context for subsequent chapters.
- Uses backend-provided continuation suggestions when available.
- Supports fallback default choices.
- Tracks cumulative word count.

### 5.5 Reader and Export Controls

- Displays the story in chapter form.
- Shows chapter, word, genre, and current-branch information.
- Supports copy-to-clipboard for generated text.
- Supports browser read-aloud playback.
- Stops speech synthesis when playback is toggled or a component exits.

---

## 6. Story Library

### Implemented Features

- Fetches all stories for the logged-in user.
- Supports filtering for all stories, private drafts, or published stories.
- Supports genre filtering.
- Refreshes story data from the backend.
- Displays cover, title, genre, character, setting, tone, date, and engagement counts.
- Saves generated stories as private drafts.
- Publishes or unpublishes stories.
- Opens a detailed story modal.
- Supports read-aloud playback.
- Displays comments for public stories.
- Allows authenticated comment submission with a maximum intended content length of 2000 characters.

### Library API Operations

- `POST /api/library/save`
- `POST /api/library/{storyId}/publish`
- `GET /api/library/my`
- `GET /api/library/public`
- `POST /api/library/{storyId}/like`
- `GET /api/library/{storyId}/comments`
- `POST /api/library/{storyId}/comments`

---

## 7. Public Community Feed

- Displays published stories in a paginated card grid.
- Supports genre filtering and page navigation.
- Allows refresh of feed data.
- Displays author, genre, setting, character, creation date, likes, and comments.
- Supports like/unlike updates.
- Updates like and comment counts immediately in the UI.
- Opens a story detail modal.
- Displays comments in oldest-first order.
- Allows new comments from authenticated users.
- Supports read-aloud playback for public stories.
- Provides an empty-state experience when no stories are available.

---

## 8. Profile and Personalization

### Profile Details

- Fetches live profile data from `/api/auth/me`.
- Displays name, email, phone, date of birth, age, and age group.
- Maps age groups into user-facing child, teen, young adult, and adult labels.
- Displays the content-safety filter associated with the account.

### Account Statistics

- Total saved stories.
- Number of published stories.
- Number of private drafts.
- Total likes received across library stories.

Profile statistics are derived from the authenticated user's story library.

---

## 9. Achievements and Gamification

- Presents six achievement cards.
- Shows unlocked and in-progress states.
- Includes visual icons and progress values.
- Provides a summary of unlocked badges.
- Includes badges for story creation, fantasy, space, ocean, mystery, and advanced novel creation themes.

**Presentation note:** The current achievement page is primarily implemented as UI data and should be described as a planned gamification screen until backend progress tracking is complete.

---

## 10. Settings and Preferences

The settings screen provides controls for:

- Child-safety guardrail level.
- Narrator voice speed.
- Default story length.
- Lightweight SLM local edge-mode toggle.

The screen currently demonstrates preference capture and success feedback. Persistence to a backend profile preference service is not confirmed from the frontend implementation, so it should not be presented as server-persisted unless the backend is subsequently integrated.

---

## 11. Responsive Application Shell

### Desktop

- Fixed left sidebar.
- Branding and profile card.
- Navigation for home, library, public feed, achievements, profile, and settings.
- Sticky top navigation bar.
- Search field.
- Notification panel.
- Profile dropdown.
- Logout access.

### Mobile

- Mobile header with brand and menu button.
- Slide-out sidebar with backdrop.
- Responsive cards and grids.
- Sidebar closes after navigation or outside click.

---

## 12. User Feedback and Visual System

- Uses Tailwind CSS for layout and responsive styling.
- Uses Lucide React icons.
- Implements toast notifications for success, error, and informational states.
- Uses loading spinners for authentication and API operations.
- Uses modal dialogs for story details and comments.
- Uses animated progress states during story generation.
- Uses gradient, card, badge, and child-friendly illustration styles.
- Provides explicit empty, loading, failure, and confirmation states.

---

## 13. Technology Stack

| Area | Technology |
|---|---|
| UI Framework | React 19 |
| Language | TypeScript 6 |
| Build Tool | Vite 8 |
| Routing | React Router DOM 7 |
| Styling | Tailwind CSS 3 |
| CSS Processing | PostCSS and Autoprefixer |
| Icons | Lucide React |
| HTTP Communication | Native Fetch API |
| Authentication Storage | Browser localStorage |
| Narration | Web Speech API |
| Linting | Oxlint |

---

## 14. Application Architecture

### High-Level Structure

- `App` / `Root`: application bootstrap and provider composition.
- `AuthContext`: authentication state and API operations.
- `ToastContext`: global notifications.
- `AuthRoutes`: login, registration, and password recovery.
- `AdminRoutes`: protected StoryForge application pages.
- `AdminLayout`: common shell and navigation.
- `pages`: feature screens.
- `api/fetchRequest.ts`: centralized HTTP and authentication behavior.
- `api/libraryApi.ts`: typed story-library operations.
- `api/types.ts`: API and domain data contracts.

### Request Architecture

- Centralized fetch wrapper for JSON and binary responses.
- API base URL configurable through `VITE_API_BASE_URL`.
- Optional authentication headers.
- Automatic refresh and retry for auth failures.
- Typed API payload and response abstractions.
- User-friendly error normalization.

---

## 15. Child-Safety and UX Considerations

- Registration collects date of birth to determine age-appropriate filtering.
- Profile displays an age-group/content-safety classification.
- Settings expose child-safety guardrail levels.
- Read-aloud uses child-friendly pitch and pacing settings.
- Interface language emphasizes safe, imaginative, and positive storytelling.
- Friendly fallback states prevent harsh technical failures.
- Generation and account operations provide clear loading, success, and error feedback.

---

## 16. API Integrations Implemented

| Category | Endpoints |
|---|---|
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/forgot-password`, `/api/auth/token/refresh`, `/api/auth/me` |
| Generation | `/api/stories/generate`, `/api/stories/continue` |
| Library | `/api/library/save`, `/api/library/{id}/publish`, `/api/library/my` |
| Community | `/api/library/public`, `/api/library/{id}/like` |
| Comments | `/api/library/{id}/comments` |

---

## 17. Implementation Status Notes

### Confirmed Frontend Integrations

- Authentication flows.
- Protected routing and token refresh.
- Story generation and continuation API calls.
- Story saving and publishing.
- Public and private story listing.
- Likes and comments.
- Profile account and library statistics.
- Read-aloud and responsive navigation.

### UI/Demo Areas Requiring Backend Confirmation

- Achievement unlock calculations are currently static UI data.
- Settings are held in component state and may require backend persistence.
- The local edge-inference toggle is currently a UI preference, not confirmed to execute an on-device SLM.
- Search, notification mark-as-read, and some top-bar controls are visual interactions rather than fully integrated backend services.

---

## 18. Suggested PPT Slide Structure

### Slide 1 — Title

**StoryForge: AI-Assisted Interactive Storytelling Platform**

### Slide 2 — Project Vision

- Personalized stories
- Safe child-focused experience
- Creative branching adventures
- Community story sharing

### Slide 3 — User Journey

Register → Login → Generate Story → Choose a Branch → Save Draft → Publish → Explore Community

### Slide 4 — Authentication

- Registration and login
- Forgot password
- Protected routes
- Token refresh and session persistence

### Slide 5 — AI Story Creator

- Genre
- Character
- Setting
- Tone
- Length
- Custom idea
- Surprise Me

### Slide 6 — Interactive Reading

- Chapter generation
- Branch choices
- Custom choices
- Word count
- Read aloud
- Copy support

### Slide 7 — Story Library

- Private drafts
- Published stories
- Genre/visibility filters
- Publish/unpublish controls
- Story detail and comments

### Slide 8 — Public Community Feed

- Community stories
- Pagination
- Genre browsing
- Likes
- Comments
- Read aloud

### Slide 9 — Profile and Safety

- Account information
- Age profile
- Content-safety tier
- Library statistics
- Gamification overview

### Slide 10 — Application Architecture

React UI → Context Providers → Central API Wrapper → Backend Services

### Slide 11 — Technology Stack

React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Web Speech API

### Slide 12 — Security and Reliability

- Protected routes
- Access/refresh tokens
- Automatic refresh
- Credential cleanup
- Field and API error handling
- Loading and retry states

### Slide 13 — Responsive Design

- Desktop sidebar
- Mobile drawer
- Responsive grids
- Sticky navigation
- Modal experiences

### Slide 14 — Results and Implemented Features

- End-to-end story creation workflow
- Private and public story lifecycle
- Community interactions
- Child-oriented UX
- Modular, typed frontend architecture

### Slide 15 — Future Enhancements

- Real achievement engine
- Backend-persisted preferences
- Live search
- Persistent notification center
- True client-side edge model
- Story editing and deletion
- Follow/bookmark capabilities
- Analytics dashboard

---

## 19. Short Executive Summary

StoryForge is a responsive React and TypeScript storytelling platform that combines guided AI story generation, branching narratives, account authentication, private story management, public publishing, social interactions, profile data, and read-aloud accessibility. The frontend integrates with dedicated authentication, story generation, library, public feed, like, and comment APIs. It also includes a modular routing structure, protected sessions, automatic token refresh, centralized API handling, global toast feedback, and responsive desktop/mobile navigation.

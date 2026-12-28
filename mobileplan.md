# 📱 Atlas Mobile Completion & Web-Parity Plan (`mobileplan.md`)

> Goal: Bring `mobile/` (Expo ~52 / React Native 0.76) into **100% theme, content, and functional parity** with `web/`—replacing simulated voice calls, mock auth, and dark-theme divergence with the live Atlas backend, real Vapi voice, and the unified light glassmorphic Atlas Studio design.

---

## 📊 Current Gap Summary

| Layer | Current State (`mobile/`) | Target State (In Sync with `web/`) |
| :--- | :--- | :--- |
| **Theme** | Dark slate/cyan (`#090D16`, `#38BDF8`) in `mobile/constants/theme.ts` | Light Atlas Studio theme (`#FFFFFF` background, `#F8FAFC`/`#F5F5F5` cards, `#0F172A` slate text, `#000000` primary pill CTAs, `#F59E0B` amber streak accents) |
| **Voice Calls** | `setInterval` simulation in `mobile/app/call/[mentorId].tsx`; `MobileVoiceService` is a stub | Live `@vapi-ai/react-native` WebRTC call + `call-start`/`transcript`/`model-output`/`user-interrupted`/`call-end` events + audio capture |
| **Auth** | Hardcoded mock user (`Alex Rivera`) in `mobile/stores/useAuthStore.ts` | Real `/api/auth/login`, `/api/auth/register`, `/api/auth/me`, `/api/auth/logout` with `expo-secure-store` JWT persistence |
| **Mentors & Explore** | Hardcoded `SUBJECTS` pills; no Marketplace, Fork, or Privacy toggle | Same 5 categories (`All`, `My Studio`, `Great Thinkers`, `Community`, `Trending`), dynamic subject pills, Difficulty & Teaching Style filters, 1-click Fork & Privacy toggle |
| **History & Export** | Text-only `SessionDetailModal` with `MOCK_SESSIONS` fallback | Live `/api/sessions` + audio playback (`expo-av`), Share URL (`expo-sharing`), and Markdown Notes (`.md`) export |
| **Content & Data** | Local mock arrays (`INITIAL_MENTORS`, `INITIAL_FLASHCARDS`, `MOCK_SESSIONS`) | Live `/api/dashboard/stats`, `/api/mentors`, `/api/sessions`, `/api/flashcards` synced with MongoDB |

---

## Phase 1: Design System & Theme Sync (`mobile/constants/theme.ts` + Components)

Unify mobile's visual identity with `web/` so both platforms feel like one product.

- [ ] **Update `mobile/constants/theme.ts`:**
  - `background`: `#FFFFFF`
  - `surface`: `#F8FAFC` / `#F5F5F5`
  - `card`: `#FFFFFF` with `border: '#E5E7EB'` (`neutral-200`) and subtle shadow
  - `primary`: `#000000` (matching `modern-btn-black` on web), `textInverse: '#FFFFFF'`
  - `text`: `#020617` (`slate-950`), `textSecondary`: `#64748B` (`slate-500`), `textMuted`: `#94A3B8`
  - `amber`: `#F59E0B` (streaks), `emerald`: `#10B981` (success/public), `sky`: `#0284C7` (community/formulas)
- [ ] **Restyle Tab Bar & Header (`mobile/app/(tabs)/_layout.tsx`, `mobile/components/Header.tsx`):**
  - Clean white/translucent header with the `✦ Atlas STUDIO` badge and profile avatar pill matching `web/components/dashboard/DashboardHeader.tsx`.
- [ ] **Update All Modals & Cards to Light Theme:**
  - `MentorCard.tsx`, `CreateMentorModal.tsx`, `FlashcardReviewModal.tsx`, `SessionDetailModal.tsx`, `PostCallDebriefModal.tsx`, `AuthModal.tsx`, and `VisualCompanionFeed.tsx`.

---

## Phase 2: Real Authentication & API Client (`mobile/lib/api.ts`, `mobile/stores/useAuthStore.ts`)

- [ ] **Install `expo-secure-store`** for secure JWT token storage on iOS/Android.
- [ ] **Update `mobile/lib/api.ts`:**
  - Attach `Authorization: Bearer <token>` (or cookie header) to all requests against `EXPO_PUBLIC_API_URL`.
  - Remove silent fallback to `MOCK_SESSIONS` / `INITIAL_MENTORS` when authenticated; surface real loading/error/empty states instead.
  - Add missing API helpers:
    - `fetchDashboardStats()` -> `GET /api/dashboard/stats`
    - `forkMentor(id)` -> `POST /api/mentors/[id]/fork`
    - `toggleMentorPrivacy(id, isPublic)` -> `PATCH /api/mentors/[id]/privacy`
    - `reviewFlashcard(id, rating)` -> `POST /api/flashcards/[id]/review`
    - `uploadSessionAudio(sessionId, fileUri)` -> `POST /api/sessions/[id]/audio`
- [ ] **Update `mobile/stores/useAuthStore.ts`:**
  - Replace `DEFAULT_USER` auto-login with real `login(email, password)`, `register(name, email, password)`, `restoreSession()` (`/api/auth/me`), and `logout()`.
  - Gate `(tabs)` behind `AuthModal` / sign-in screen when unauthenticated (matching `web/` redirect to `/sign-in`).

---

## Phase 3: Screen-by-Screen Content & Functionality Parity

### 3.1 Home / Overview (`mobile/app/(tabs)/index.tsx`)
Mirror the organized `Overview` tab on `web/app/dashboard/page.tsx`:
- [ ] **Compact Welcome & Metrics Strip:** `Welcome back, [First Name]`, `"Resume with [Last Mentor]"` primary button, and 4 compact stat pills (`Tutoring`, `Concepts`, `Retention %`, `Streak`).
- [ ] **Continue Learning:** Top 3 recently called / owned mentors with 1-tap Call launch.
- [ ] **Due Flashcards Banner + Quick Review:** Synced from `/api/dashboard/stats`.
- [ ] **Recent Voice Sessions (Top 5):** Directly visible on Home without hunting for history.

### 3.2 Mentors & Explore (`mobile/app/(tabs)/mentors.tsx`)
Mirror `web/components/dashboard/MentorLauncher.tsx`:
- [ ] **5 Category Chips with Live Counts:**
  - `All Mentors`
  - `My Studio` (`creatorId === user._id`)
  - `Great Thinkers` (all 6 presets: Socrates, Feynman, Einstein, Gandhi, Turing, Ada Lovelace)
  - `Community` (public mentors excluding Great Thinkers & own studio)
  - `Trending` (sorted by `forkCount * 3 + callCount`)
- [ ] **Filters:** Dynamic Subject pills (scoped to active category), **Difficulty** (`All`, `Beginner`, `Intermediate`, `Advanced`), **Teaching Style** (`All`, `Socratic`, `Direct`, `Storyteller`, `Coach`), Search (name, subject, topic, creator, tags), and **Clear Filters** + Empty State.
- [ ] **Card Actions:** `1-Click Fork` button, Public/Private toggle for owned mentors, creator `@handle` link, and `Call Mentor` CTA.

### 3.3 History & Flashcards (`mobile/app/(tabs)/history.tsx`, `mobile/app/(tabs)/flashcards.tsx`)
- [ ] **Audio Playback (`expo-av`):** Stream `/api/sessions/[id]/audio` inside `SessionDetailModal.tsx` with play/pause, scrub bar, and tap-transcript-to-seek (`offsetSeconds`).
- [ ] **Share & Export:**
  - Share public `/share/[sessionId]` link via native `Share.share` / `expo-sharing`.
  - Export **Markdown Study Notes (`.md`)** containing summary, key takeaways, KaTeX/code companion items, and transcript.
- [ ] **SM-2 Flashcards:** Sync `Again`, `Hard`, `Good`, `Easy` ratings to `POST /api/flashcards/[id]/review` and create custom cards via `POST /api/flashcards`.

### 3.4 Profile (`mobile/app/(tabs)/profile.tsx`)
- [ ] Fetch live user profile, `totalCallMinutes`, `learningStreak`, `subjectsMastered`, `badges`, and public `@handle` toggle via `/api/user/settings` and `/api/users/[id]`.
- [ ] Add a compact **Learning Activity Heatmap** matching the web profile page.

---

## Phase 4: Real Vapi Voice Calls & Walk Mode (`mobile/lib/voice.ts`, `mobile/app/call/[mentorId].tsx`)

- [ ] **Wire `@vapi-ai/react-native` in `mobile/lib/voice.ts`:**
  - Initialize `Vapi` with `EXPO_PUBLIC_VAPI_PUBLIC_KEY`.
  - Support `vapi.start(mentor.vapiAssistantId)` with inline config fallback (matching `web/app/call/[mentorId]/page.tsx`).
  - Bind real events: `call-start`, `call-end`, `speech-start`, `speech-end`, `volume-level`, `message` (`transcript`, `conversation-update`, `model-output`, `user-interrupted`), and `error`.
  - Expose `setMuted(boolean)` and `stop()`.
- [ ] **Remove Simulation Loop in `mobile/app/call/[mentorId].tsx`:**
  - Replace `simulationTimerRef` with real `MobileVoiceService` event listeners.
  - Run the same `parseCompanionContent()` logic to extract KaTeX formulas (`$...$`), code blocks, and key concepts into `VisualCompanionFeed.tsx`.
  - Create `in-progress` session on `call-start` (`POST /api/sessions`) and finalize on `call-end` with `transcript`, `companionEvents`, `durationSeconds`, and `metrics` (`averageTurnLatencyMs`).
- [ ] **Audio Recording & Walk Mode:**
  - Record user mic audio with `expo-av` (`Audio.Recording`) during the call and upload on call end via `POST /api/sessions/[id]/audio`.
  - Enable background audio mode (`Audio.setAudioModeAsync({ staysActiveInBackground: true, playsInSilentModeIOS: true })`) for true **Walk Mode** with `expo-haptics` feedback on mute/interruption.

---

## Phase 5: Verification & Release Readiness

- [ ] Verify `@atlas/types` typecheck across monorepo (`npx tsc --noEmit` in `web/` and `mobile/`).
- [ ] Test end-to-end mobile flows on iOS/Android simulator and physical device against local/staging `web/` API:
  1. Sign up / Sign in -> JWT persisted across app restart.
  2. Browse `Mentors & Explore` -> Filter by category/difficulty/style -> Fork & Create mentor.
  3. Start live Vapi voice call -> Verify live transcript + Visual Companion extraction -> End call -> Verify `PostCallDebriefModal` + session saved in History + SM-2 flashcards generated.
  4. Play back recorded audio in History -> Export `.md` notes -> Share session link.

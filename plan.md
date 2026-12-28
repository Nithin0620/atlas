# 🗺️ Atlas: AI Agent Architecture & Implementation Plan (`plan.md`)

> **Atlas** is evolving from a prompt-configured voice tutor into a **tool-using, memory-enabled, multi-agent voice learning platform** built on Next.js 15, TypeScript, MongoDB, KaTeX, SM-2 Spaced Repetition, and Vapi / LiveKit.

---

## 🎯 Core Agentic Pillars (4-Module Roadmap)

| # | Agent Module | Core Capabilities | Primary Touchpoints |
| :--- | :--- | :--- | :--- |
| **1** | **Tool-Using Voice Agent** | Live function calls for diagrams, code execution, web/paper verification, and mid-call flashcards/quizzes | `web/lib/vapi.ts`, Visual Companion UI, `/api/tools/*` |
| **2** | **Longitudinal Learner Knowledge Graph** | Cross-session episodic & semantic memory, concept mastery tracking, LLM Post-Call Analyst Agent | `web/lib/models/*`, `web/app/api/sessions/route.ts`, `compileMentorSystemPrompt` |
| **3** | **Autonomous Walk Mode Coach** | Audio-first session planner weaving due SM-2 flashcards & weak concepts into hands-free walks, adaptive pacing | `web/lib/anki.ts`, LiveKit / Walk Mode, Session Planner Agent |
| **4** | **Live Shadow Critic Agent** | Background real-time fact, LaTeX, and pedagogy guardrail injecting silent corrections into the companion feed | Streaming transcript pipeline, Visual Companion feed |

---

## 1. 🛠️ Tool-Using Voice Agent (Live Whiteboard, Code Runner & Search)

Move the Visual Companion from passive markdown/regex parsing to **intentional, agent-driven function calling** during live voice sessions.

### Agent Tools
- **`emit_diagram` / `render_graph`**
  - Generates Mermaid diagrams, state machines, or mathematical/physics plots directly onto the Visual Companion panel while the mentor explains them verbally.
- **`run_code`**
  - Allows technical mentors (e.g., Alan Turing, coding coaches) to write Python/JS/TS snippets, execute them in an isolated sandbox, and stream live `stdout`, runtime, and complexity observations to the companion feed.
- **`verify_fact` / `fetch_paper`**
  - Grounds explanations in real documentation, Wikipedia, or arXiv abstracts and attaches clickable source cards in the companion feed.
- **`push_flashcard` / `pop_quiz`**
  - Enables the mentor to decide *mid-conversation* when a learner has mastered or struggled with a concept, immediately pushing an interactive SM-2 flashcard or a 1-question check onto the screen.

### Implementation Notes
- Register tool schemas in `buildVapiAssistantPayload` (`web/lib/vapi.ts`) and handle tool-call webhooks via `/api/vapi/tools` (or LiveKit data-channel tool dispatcher).
- Persist all tool invocations and outputs as structured `ISessionCompanionEvent` items (`packages/types/src/index.ts`).

---

## 2. 🧠 Longitudinal Learner Knowledge Graph (Episodic & Semantic Memory)

Replace stateless, single-call conversations with persistent cross-session learner memory.

### Pre-Call Memory Retrieval
- Before a session starts, query the learner's Knowledge Graph and recent `Session` / `Flashcard` history in MongoDB.
- Inject a concise **Learner Context Brief** into `compileMentorSystemPrompt` (`web/lib/vapi.ts`):
  - Concepts recently mastered vs. recurring misconceptions.
  - Due or frequently missed SM-2 flashcards related to the mentor's `subject`/`topic`.
  - Preferred explanation analogies and pacing signals from prior calls.

### Post-Call Analyst Agent (`web/app/api/sessions/route.ts`)
- Replace heuristic `AI:` / `Mentor:` line-splitting with an asynchronous **Post-Call Analyst Agent** that processes the full transcript + companion events to:
  1. **Update the Knowledge Graph:** Upsert `ConceptMastery` nodes (`concept`, `subject`, `masteryScore` 0–100, `misconceptions[]`, `lastReviewedAt`, `sessionIds[]`).
  2. **Generate Rich Flashcards:** Create KaTeX/code-formatted front/back cards synced to the user's SM-2 queue (`web/lib/anki.ts`).
  3. **Generate Adaptive Quizzes:** Produce 3–5 post-call multiple-choice questions citing the exact audio `offsetSeconds` where the mentor explained the concept.
  4. **Recommend Next Step:** Suggest the next optimal topic or mentor based on mastery gaps.

---

## 3. 🚶 Autonomous "Walk Mode" Curriculum & Spaced-Repetition Coach

Turn hands-free audio tutoring into a structured, proactive learning loop.

### Session Planner Agent
- When the user launches **Walk Mode** (e.g., 10-, 15-, or 30-minute walk):
  1. Inspects due SM-2 flashcards (`web/lib/anki.ts`) and low-mastery nodes in the Learner Knowledge Graph.
  2. Builds a time-boxed, audio-only **Micro-Curriculum** (warm-up recall -> core concept exploration -> verbal synthesis check).
  3. Weaves spaced-repetition recall naturally into conversation (*"Quick 10-second recall from Tuesday before we dive in..."*).

### Real-Time Adaptive Pacing
- Tracks conversational signals (barge-in frequency, hesitation, `averageTurnLatencyMs`, explicit confusion cues).
- Dynamically shifts mentor `pace`, `depth`, and Socratic scaffolding mid-walk without requiring manual settings changes.
- Optimized for lock-screen / headphone controls (`navigator.mediaSession` on Web/PWA and native audio session on `mobile/`).

---

## 4. 🛡️ Live "Shadow Critic" (Real-Time Fact & Pedagogy Guardrail)

Run a lightweight, non-blocking **Critic Agent** in parallel with the primary voice model to protect accuracy and teaching quality without interrupting voice latency.

### What the Shadow Critic Monitors
- **Factual & Mathematical Accuracy:** Cross-checks claims, equations, and code complexity statements in the streaming transcript.
- **LaTeX & Code Integrity:** Detects malformed KaTeX (`$...$`) or broken code blocks before or as they hit the Visual Companion.
- **Pedagogy & Monologue Guardrails:** Flags when the primary mentor lectures for too many sentences without checking in, drifts off-topic, or violates the configured `teachingStyle` (e.g., giving away answers in `socratic` mode).

### Non-Intrusive Interventions
- **Visual Companion Patch:** Quietly pushes a subtle verification badge, corrected formula, or source note into the companion feed without breaking audio flow.
- **Next-Turn Steering:** Injects a silent system hint for the mentor's *next* turn (e.g., *"Clarify the edge case for n = 0 and ask the user to verify"*).

import { ApiResponse, IMentor, ISession, IFlashcard } from '@atlas/types';
import { INITIAL_MENTORS } from '../stores/useMentorStore';
import { INITIAL_FLASHCARDS } from '../stores/useFlashcardStore';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const MOCK_SESSIONS: ISession[] = [
  {
    _id: 'sess_1',
    userId: 'user_default_01',
    mentorId: INITIAL_MENTORS[0], // Socrates
    status: 'completed',
    durationSeconds: 745,
    summary: 'Deep dive into moral epistemology and Cartesian doubt. Examined why sensory perception can be misleading and how foundation truths are established.',
    keyTakeaways: [
      'Senses can deceive: illusions, dreams, and optical tricks prove sensory data is fallible.',
      'Cogito Ergo Sum is the bedrock Archimedean point of certainty.',
      'Socratic dialogue tests definitions until inconsistencies arise.',
    ],
    transcript: [
      {
        role: 'assistant',
        content: 'Greetings. What truth do you consider most unshakable in your life right now?',
        timestamp: Date.now() - 745000,
      },
      {
        role: 'user',
        content: 'I think that what I physically see and touch must be real.',
        timestamp: Date.now() - 730000,
      },
      {
        role: 'assistant',
        content: 'A sensible assumption! Yet, when you dream vividly, do you not see and touch with identical conviction?',
        timestamp: Date.now() - 715000,
      },
      {
        role: 'user',
        content: 'That is true... in dreams everything feels equally real until I wake up.',
        timestamp: Date.now() - 690000,
      },
      {
        role: 'assistant',
        content: 'Precisely. So sensory certainty alone cannot be the ultimate criterion of truth. Where shall we seek certainty next?',
        timestamp: Date.now() - 670000,
      },
    ],
    companionEvents: [
      {
        id: 'comp_1',
        type: 'concept',
        content: 'Epistemological Foundationalism vs Coherentism',
        timestamp: Date.now() - 700000,
      },
      {
        id: 'comp_2',
        type: 'bullet',
        content: 'The Method of Systematic Doubt (Cartesian Method)',
        timestamp: Date.now() - 650000,
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
  },
  {
    _id: 'sess_2',
    userId: 'user_default_01',
    mentorId: INITIAL_MENTORS[1], // Feynman
    status: 'completed',
    durationSeconds: 1120,
    summary: 'Intuitive breakdown of quantum superposition, wave-particle duality, and the double-slit experiment using water waves and bullets.',
    keyTakeaways: [
      'Particles behave like probability waves when not observed.',
      'Observation destroys interference: measuring which slit collapses the wave function.',
      'Feynman path integral sums over all possible trajectories with complex phase.',
    ],
    transcript: [
      {
        role: 'assistant',
        content: 'Hey there! Ready to look at nature in the weirdest, most beautiful way possible?',
        timestamp: Date.now() - 1120000,
      },
      {
        role: 'user',
        content: 'Yes! How can a single photon go through two slits at the same time?',
        timestamp: Date.now() - 1100000,
      },
      {
        role: 'assistant',
        content: 'Think of it not as a tiny billiard ball, but as an exploration wave. It explores every path simultaneously!',
        timestamp: Date.now() - 1080000,
      },
    ],
    companionEvents: [
      {
        id: 'comp_3',
        type: 'formula',
        content: '\\psi(x, t) = A e^{i(kx - \\omega t)}',
        timestamp: Date.now() - 1050000,
      },
      {
        id: 'comp_4',
        type: 'code',
        language: 'python',
        content: '# Path Integral Amplitude Sum\nimport numpy as np\ndef amplitude(paths):\n    return np.sum([np.exp(1j * S(p) / hbar) for p in paths])',
        timestamp: Date.now() - 950000,
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

let localMentors: IMentor[] = [...INITIAL_MENTORS];
let localSessions: ISession[] = [...MOCK_SESSIONS];
let localFlashcards: IFlashcard[] = [...INITIAL_FLASHCARDS];

// Mentors API
export async function fetchMentors(subject?: string): Promise<IMentor[]> {
  try {
    const url = subject && subject !== 'All'
      ? `${API_BASE_URL}/api/mentors?subject=${encodeURIComponent(subject)}`
      : `${API_BASE_URL}/api/mentors`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('API offline');
    const data: ApiResponse<IMentor[]> = await res.json();
    if (data.success && data.data && data.data.length > 0) {
      return data.data;
    }
  } catch {
    // Fallback to local
  }

  if (subject && subject !== 'All') {
    return localMentors.filter((m) => m.subject.toLowerCase() === subject.toLowerCase());
  }
  return localMentors;
}

export async function createMentor(mentor: Partial<IMentor>): Promise<IMentor> {
  const newMentor: IMentor = {
    _id: `mentor_custom_${Date.now()}`,
    name: mentor.name || 'Custom Mentor',
    avatarUrl: mentor.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    subject: mentor.subject || 'General',
    topic: mentor.topic || 'General Tutoring',
    difficulty: mentor.difficulty || 'intermediate',
    teachingStyle: mentor.teachingStyle || 'socratic',
    pace: mentor.pace || 'natural',
    depth: mentor.depth || 'deep_dive',
    voiceId: mentor.voiceId || '21m00Tcm4TlvDq8ikWAM',
    voiceName: mentor.voiceName || 'Deep Voice',
    voiceProvider: mentor.voiceProvider || 'cartesia',
    systemPrompt: mentor.systemPrompt || 'You are an intelligent, empathetic voice AI tutor.',
    callCount: 0,
    isFeatured: false,
    createdAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${API_BASE_URL}/api/mentors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMentor),
    });
    const data = await res.json();
    if (data.success && data.data) {
      localMentors = [data.data, ...localMentors];
      return data.data;
    }
  } catch {
    // Local fallback
  }

  localMentors = [newMentor, ...localMentors];
  return newMentor;
}

export async function deleteMentor(mentorId: string): Promise<boolean> {
  try {
    await fetch(`${API_BASE_URL}/api/mentors/${mentorId}`, { method: 'DELETE' });
  } catch {
    // Fallback
  }
  localMentors = localMentors.filter((m) => m._id !== mentorId);
  return true;
}

// Sessions API
export async function fetchSessions(): Promise<ISession[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/sessions`);
    if (!res.ok) throw new Error('Network error');
    const data: ApiResponse<ISession[]> = await res.json();
    if (data.success && data.data && data.data.length > 0) {
      return data.data;
    }
  } catch {
    // Fallback
  }
  return localSessions;
}

export async function recordSession(sessionData: Partial<ISession>): Promise<ISession> {
  const newSession: ISession = {
    _id: `sess_${Date.now()}`,
    userId: sessionData.userId || 'user_default_01',
    mentorId: sessionData.mentorId || localMentors[0],
    status: sessionData.status || 'completed',
    durationSeconds: sessionData.durationSeconds || 0,
    summary: sessionData.summary || 'Voice learning session with Atlas AI Mentor.',
    keyTakeaways: sessionData.keyTakeaways || ['Completed voice dialogue.'],
    transcript: sessionData.transcript || [],
    companionEvents: sessionData.companionEvents || [],
    createdAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${API_BASE_URL}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSession),
    });
    const data: ApiResponse<ISession> = await res.json();
    if (data.success && data.data) {
      localSessions = [data.data, ...localSessions];
      return data.data;
    }
  } catch {
    // Fallback
  }

  localSessions = [newSession, ...localSessions];
  return newSession;
}

export async function deleteSession(sessionId: string): Promise<boolean> {
  try {
    await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`, { method: 'DELETE' });
  } catch {
    // Fallback
  }
  localSessions = localSessions.filter((s) => s._id !== sessionId);
  return true;
}

// Flashcards API
export async function fetchFlashcards(): Promise<IFlashcard[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/flashcards`);
    if (!res.ok) throw new Error('Flashcard API error');
    const data: ApiResponse<IFlashcard[]> = await res.json();
    if (data.success && data.data && data.data.length > 0) {
      return data.data;
    }
  } catch {
    // Fallback
  }
  return localFlashcards;
}

export async function createFlashcards(cards: Partial<IFlashcard>[]): Promise<IFlashcard[]> {
  const created: IFlashcard[] = cards.map((c, i) => ({
    _id: `fc_${Date.now()}_${i}`,
    userId: 'user_default_01',
    front: c.front || 'Concept question',
    back: c.back || 'Concept explanation',
    nextReviewDate: new Date().toISOString(),
    interval: 1,
    repetition: 0,
    easeFactor: 2.5,
  }));

  localFlashcards = [...created, ...localFlashcards];
  return created;
}

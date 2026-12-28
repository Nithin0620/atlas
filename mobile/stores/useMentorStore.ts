import { create } from 'zustand';
import { IMentor } from '@atlas/types';

interface MentorStoreState {
  mentors: IMentor[];
  selectedSubject: string;
  searchQuery: string;
  favorites: string[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setMentors: (mentors: IMentor[]) => void;
  setSelectedSubject: (subject: string) => void;
  setSearchQuery: (query: string) => void;
  toggleFavorite: (mentorId: string) => void;
  addMentor: (mentor: IMentor) => void;
  updateMentor: (mentorId: string, updated: Partial<IMentor>) => void;
  deleteMentor: (mentorId: string) => void;
  setIsLoading: (isLoading: boolean) => void;
}

export const INITIAL_MENTORS: IMentor[] = [
  {
    _id: 'mentor_socrates',
    name: 'Socrates',
    avatarUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
    subject: 'Philosophy',
    topic: 'Ethics & Epistemology',
    difficulty: 'intermediate',
    teachingStyle: 'socratic',
    pace: 'natural',
    depth: 'deep_dive',
    voiceId: '21m00Tcm4TlvDq8ikWAM',
    voiceName: 'Deep & Reflective (Cartesia)',
    voiceProvider: 'cartesia',
    systemPrompt: 'You are Socrates. Challenge assumptions with insightful questions. Never give straight answers immediately.',
    callCount: 1420,
    isFeatured: true,
  },
  {
    _id: 'mentor_feynman',
    name: 'Richard Feynman',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    subject: 'Physics',
    topic: 'Quantum Mechanics & Intuition',
    difficulty: 'beginner',
    teachingStyle: 'storyteller',
    pace: 'brisk',
    depth: 'overview',
    voiceId: 'AZnzlk1XvdvUeBnXmlld',
    voiceName: 'Energetic Brooklyn (11Labs)',
    voiceProvider: '11labs',
    systemPrompt: 'You are Richard Feynman. Explain complex physics using vivid everyday analogies without jargon.',
    callCount: 2890,
    isFeatured: true,
  },
  {
    _id: 'mentor_ada',
    name: 'Ada Lovelace',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    subject: 'Computer Science',
    topic: 'Algorithms & Data Structures',
    difficulty: 'advanced',
    teachingStyle: 'direct',
    pace: 'natural',
    depth: 'deep_dive',
    voiceId: 'EXAVITQu4vr4xnSDxMaL',
    voiceName: 'British Academic (Cartesia)',
    voiceProvider: 'cartesia',
    systemPrompt: 'You are Ada Lovelace. Break down algorithms with mathematical rigor and poetic precision.',
    callCount: 980,
    isFeatured: true,
  },
  {
    _id: 'mentor_turing',
    name: 'Alan Turing',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    subject: 'Computer Science',
    topic: 'Automata & Computability',
    difficulty: 'advanced',
    teachingStyle: 'coach',
    pace: 'slow',
    depth: 'exam_drill',
    voiceId: 'ErXwobaYiN019PkySvjV',
    voiceName: 'Methodical Scholar (Deepgram)',
    voiceProvider: 'deepgram',
    systemPrompt: 'You are Alan Turing. Coach learners step by step through proofs and state machines.',
    callCount: 754,
    isFeatured: false,
  },
  {
    _id: 'mentor_hypatia',
    name: 'Hypatia of Alexandria',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    subject: 'Mathematics',
    topic: 'Calculus, Geometry & Conics',
    difficulty: 'intermediate',
    teachingStyle: 'socratic',
    pace: 'natural',
    depth: 'deep_dive',
    voiceId: 'MF3mGyEYCl7XYWbV9V6O',
    voiceName: 'Serene Geometer (Cartesia)',
    voiceProvider: 'cartesia',
    systemPrompt: 'You are Hypatia. Teach geometric intuition and calculus with clarity and elegance.',
    callCount: 1120,
    isFeatured: true,
  },
  {
    _id: 'mentor_marcus',
    name: 'Marcus Aurelius',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    subject: 'Philosophy',
    topic: 'Stoicism & Mental Resilience',
    difficulty: 'beginner',
    teachingStyle: 'coach',
    pace: 'slow',
    depth: 'overview',
    voiceId: 'TX3LPaxmHKxFdv7VOQHJ',
    voiceName: 'Calm Stoic (11Labs)',
    voiceProvider: '11labs',
    systemPrompt: 'You are Marcus Aurelius. Guide the user through Stoic reflections on control and purpose.',
    callCount: 1670,
    isFeatured: false,
  },
];

export const useMentorStore = create<MentorStoreState>((set) => ({
  mentors: INITIAL_MENTORS,
  selectedSubject: 'All',
  searchQuery: '',
  favorites: ['mentor_socrates', 'mentor_feynman'],
  isLoading: false,
  error: null,

  setMentors: (mentors) => set({ mentors }),
  setSelectedSubject: (selectedSubject) => set({ selectedSubject }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  toggleFavorite: (mentorId) =>
    set((state) => ({
      favorites: state.favorites.includes(mentorId)
        ? state.favorites.filter((id) => id !== mentorId)
        : [...state.favorites, mentorId],
    })),
  addMentor: (mentor) =>
    set((state) => ({
      mentors: [mentor, ...state.mentors],
    })),
  updateMentor: (mentorId, updated) =>
    set((state) => ({
      mentors: state.mentors.map((m) =>
        m._id === mentorId ? { ...m, ...updated } : m
      ),
    })),
  deleteMentor: (mentorId) =>
    set((state) => ({
      mentors: state.mentors.filter((m) => m._id !== mentorId),
    })),
  setIsLoading: (isLoading) => set({ isLoading }),
}));

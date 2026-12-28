import { create } from 'zustand';
import { IUser } from '@atlas/types';

interface AuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  loginAsGuest: () => void;
  setUser: (user: IUser | null, token?: string | null) => void;
  updateUserStats: (addedMinutes: number) => void;
  logout: () => void;
}

const DEFAULT_USER: IUser = {
  _id: 'user_default_01',
  name: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  handle: '@arivera',
  bio: 'CS Student & Polymath enthusiast exploring Quantum Algorithms & Distributed Systems.',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  isProfilePublic: true,
  learningStreak: 12,
  totalCallMinutes: 348,
  subjectsMastered: ['Algorithms', 'Quantum Computing', 'Distributed Systems', 'Calculus III'],
  badges: [
    {
      id: 'streak_10',
      name: 'Consistent Thinker',
      description: 'Maintained a 10+ day voice learning streak',
      icon: '🔥',
      unlockedAt: new Date().toISOString(),
    },
    {
      id: 'audio_master',
      name: 'Walk Mode Master',
      description: 'Completed 5+ hours of hands-free tutoring',
      icon: '🎧',
      unlockedAt: new Date().toISOString(),
    },
    {
      id: 'socratic_scholar',
      name: 'Socratic Scholar',
      description: 'Debated complex topics with AI Mentors for 20+ sessions',
      icon: '🏛️',
      unlockedAt: new Date().toISOString(),
    },
  ],
  createdAt: new Date().toISOString(),
};

export const useAuthStore = create<AuthState>((set) => ({
  user: DEFAULT_USER,
  token: 'mock_jwt_token_atlas_mobile',
  isAuthenticated: true,
  isLoading: false,

  loginAsGuest: () =>
    set({
      user: DEFAULT_USER,
      token: 'guest_token',
      isAuthenticated: true,
      isLoading: false,
    }),

  setUser: (user, token = null) =>
    set({
      user,
      token,
      isAuthenticated: !!user,
      isLoading: false,
    }),

  updateUserStats: (addedMinutes) =>
    set((state) => {
      if (!state.user) return state;
      const newTotal = (state.user.totalCallMinutes || 0) + addedMinutes;
      const newStreak = (state.user.learningStreak || 0) + 1;
      return {
        user: {
          ...state.user,
          totalCallMinutes: newTotal,
          learningStreak: newStreak,
        },
      };
    }),

  logout: () =>
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    }),
}));

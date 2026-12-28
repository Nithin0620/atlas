import { create } from 'zustand';
import { ISessionTurn, MentorPace } from '@atlas/types';

export type MobileCallStatus = 'idle' | 'connecting' | 'connected' | 'speaking' | 'listening' | 'error';

export interface VisualCompanionItem {
  id: string;
  type: 'formula' | 'code' | 'concept' | 'quiz' | 'text' | 'bullet';
  content: string;
  language?: string;
  timestamp: number;
}

interface MobileVoiceStoreState {
  status: MobileCallStatus;
  isMuted: boolean;
  isVolumeOff: boolean;
  isWalkMode: boolean;
  activeMentorId: string | null;
  volumeLevel: number;
  asrLevel: number;
  isInterrupted: boolean;
  pace: MentorPace;
  durationSeconds: number;
  transcript: ISessionTurn[];
  companionFeed: VisualCompanionItem[];
  
  // Actions
  setStatus: (status: MobileCallStatus) => void;
  setMuted: (isMuted: boolean) => void;
  setVolumeOff: (isVolumeOff: boolean) => void;
  setWalkMode: (isWalkMode: boolean) => void;
  setActiveMentorId: (id: string | null) => void;
  setVolumeLevel: (level: number) => void;
  setAsrLevel: (level: number) => void;
  setIsInterrupted: (interrupted: boolean) => void;
  setPace: (pace: MentorPace) => void;
  setDurationSeconds: (duration: number | ((prev: number) => number)) => void;
  addTranscriptTurn: (turn: ISessionTurn) => void;
  addCompanionItem: (item: VisualCompanionItem) => void;
  resetCall: () => void;
}

export const useVoiceStore = create<MobileVoiceStoreState>((set) => ({
  status: 'idle',
  isMuted: false,
  isVolumeOff: false,
  isWalkMode: false,
  activeMentorId: null,
  volumeLevel: 0,
  asrLevel: 0,
  isInterrupted: false,
  pace: 'natural',
  durationSeconds: 0,
  transcript: [],
  companionFeed: [],

  setStatus: (status) => set({ status }),
  setMuted: (isMuted) => set({ isMuted }),
  setVolumeOff: (isVolumeOff) => set({ isVolumeOff }),
  setWalkMode: (isWalkMode) => set({ isWalkMode }),
  setActiveMentorId: (activeMentorId) => set({ activeMentorId }),
  setVolumeLevel: (volumeLevel) => set({ volumeLevel }),
  setAsrLevel: (asrLevel) => set({ asrLevel }),
  setIsInterrupted: (isInterrupted) => set({ isInterrupted }),
  setPace: (pace) => set({ pace }),
  setDurationSeconds: (val) =>
    set((state) => ({
      durationSeconds: typeof val === 'function' ? val(state.durationSeconds) : val,
    })),
  addTranscriptTurn: (turn) =>
    set((state) => ({
      transcript: [...state.transcript, turn],
    })),
  addCompanionItem: (item) =>
    set((state) => ({
      companionFeed: [item, ...state.companionFeed.filter((i) => i.id !== item.id)],
    })),
  resetCall: () =>
    set({
      status: 'idle',
      isMuted: false,
      isVolumeOff: false,
      activeMentorId: null,
      volumeLevel: 0,
      asrLevel: 0,
      isInterrupted: false,
      durationSeconds: 0,
      transcript: [],
      companionFeed: [],
    }),
}));

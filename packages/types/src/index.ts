export interface IUserBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string | Date;
}

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  handle?: string;
  bio?: string;
  avatarUrl?: string;
  isProfilePublic?: boolean;
  learningStreak?: number;
  totalCallMinutes?: number;
  subjectsMastered?: string[];
  badges?: IUserBadge[];
  createdAt?: string | Date;
}

export type MentorDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type MentorTeachingStyle = 'socratic' | 'direct' | 'storyteller' | 'coach';
export type MentorPace = 'slow' | 'natural' | 'brisk' | 'fast';
export type MentorDepth = 'overview' | 'deep_dive' | 'exam_drill';

export interface IMentorVoice {
  provider: 'openai' | '11labs' | 'cartesia' | 'vapi' | 'deepgram';
  voiceId: string;
  name: string;
  accent?: string;
  description?: string;
}

export interface IMentor {
  _id?: string;
  name: string;
  avatarUrl?: string;
  subject: string;
  topic: string;
  difficulty: MentorDifficulty;
  teachingStyle: MentorTeachingStyle;
  pace?: MentorPace;
  depth?: MentorDepth;
  voiceProvider?: string;
  voiceId: string;
  voiceName?: string;
  vapiAssistantId?: string;
  systemPrompt?: string;
  isPublic?: boolean;
  creatorId?: string;
  creatorName?: string;
  creatorHandle?: string;
  forkCount?: number;
  forkedFromId?: string;
  callCount?: number;
  tags?: string[];
  isFeatured?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface ISessionTurn {
  role: 'assistant' | 'user' | 'system';
  content: string;
  timestamp: string | number;
  offsetSeconds?: number;
  latencyMs?: number;
  intent?: string;
}

export interface ISessionCompanionEvent {
  id?: string;
  type: 'formula' | 'code' | 'concept' | 'quiz' | 'text' | 'bullet';
  content: string;
  language?: string;
  timestamp: string | number;
  offsetSeconds?: number;
  turnIndex?: number;
}

export interface ISessionMetrics {
  userTurns?: number;
  assistantTurns?: number;
  averageTurnLatencyMs?: number;
}

export interface ISession {
  _id?: string;
  userId: string;
  mentorId: string | IMentor;
  status?: 'in-progress' | 'completed' | 'abandoned';
  durationSeconds: number;
  summary?: string;
  transcript?: ISessionTurn[];
  companionEvents?: ISessionCompanionEvent[];
  keyTakeaways?: string[];
  metrics?: ISessionMetrics;
  audioRecordingUrl?: string;
  audioDurationSeconds?: number;
  audioGridFSId?: string;
  startedAt?: string | Date;
  endedAt?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface IFlashcard {
  _id?: string;
  userId: string;
  sessionId?: string;
  front: string;
  back: string;
  nextReviewDate?: string | Date;
  interval?: number;
  repetition?: number;
  easeFactor?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

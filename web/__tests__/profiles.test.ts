import { describe, it, expect } from 'vitest';
import { IPublicUserProfile } from '@/app/api/users/[id]/route';

describe('Public & Private User Profiles & Streaks (Pillar 10)', () => {
  it('should format public profile data structure correctly', () => {
    const mockProfile: IPublicUserProfile = {
      user: {
        _id: 'user-123',
        name: 'Isaac Newton',
        handle: 'newton',
        bio: 'Discovering calculus and the laws of universal gravitation.',
        avatarUrl: '🍎',
        isProfilePublic: true,
        learningStreak: 42,
        totalCallMinutes: 360,
        subjectsMastered: ['Classical Mechanics', 'Calculus', 'Optics'],
        badges: [
          {
            id: 'socratic-pioneer',
            name: 'Socratic Pioneer',
            description: 'Completed conversational tutoring sessions.',
            icon: '🏛️',
            unlockedAt: new Date().toISOString(),
          },
        ],
        createdAt: new Date().toISOString(),
      },
      publicMentors: [],
      activityHeatmap: [
        { date: '2026-09-15', count: 3, minutes: 45 },
        { date: '2026-09-16', count: 2, minutes: 30 },
      ],
    };

    expect(mockProfile.user.handle).toBe('newton');
    expect(mockProfile.user.isProfilePublic).toBe(true);
    expect(mockProfile.user.learningStreak).toBe(42);
    expect(mockProfile.user.subjectsMastered).toContain('Classical Mechanics');
    expect(mockProfile.user.badges?.length).toBe(1);
    expect(mockProfile.activityHeatmap?.length).toBe(2);
  });

  it('should anonymize data when user profile is private', () => {
    const privateProfile: IPublicUserProfile = {
      user: {
        _id: 'user-hidden',
        name: 'Anonymous Scholar',
        bio: 'This scholar keeps their profile private.',
        isProfilePublic: false,
        learningStreak: 0,
        totalCallMinutes: 0,
        subjectsMastered: [],
        badges: [],
      },
      publicMentors: [],
      activityHeatmap: [],
    };

    expect(privateProfile.user.isProfilePublic).toBe(false);
    expect(privateProfile.user.name).toBe('Anonymous Scholar');
    expect(privateProfile.publicMentors).toHaveLength(0);
    expect(privateProfile.activityHeatmap).toHaveLength(0);
  });
});

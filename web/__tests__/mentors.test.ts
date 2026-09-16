import { describe, it, expect } from 'vitest';
import { IMentor } from '@atlas/types';

describe('Public vs Private Mentors & Community Marketplace (Pillar 7)', () => {
  it('should initialize mentor with privacy flags and creator attribution', () => {
    const publicMentor: IMentor = {
      _id: 'mentor_123',
      name: 'Dr. Turing',
      subject: 'Computer Science',
      topic: 'Automata Theory & Halting Problem',
      difficulty: 'advanced',
      teachingStyle: 'socratic',
      voiceId: 'alloy',
      isPublic: true,
      creatorId: 'user_456',
      creatorName: 'Alan Dev',
      forkCount: 5,
      callCount: 42,
    };

    expect(publicMentor.isPublic).toBe(true);
    expect(publicMentor.creatorName).toBe('Alan Dev');
    expect(publicMentor.forkCount).toBe(5);
  });

  it('should format forked mentor copy with origin attribution', () => {
    const parentMentor: IMentor = {
      _id: 'parent_1',
      name: 'Prof. Feynman',
      subject: 'Physics',
      topic: 'Quantum Electrodynamics',
      difficulty: 'intermediate',
      teachingStyle: 'storyteller',
      voiceId: 'echo',
      isPublic: true,
      forkCount: 10,
    };

    // Fork operation simulation
    const forkedMentor: IMentor = {
      ...parentMentor,
      _id: 'forked_2',
      name: `${parentMentor.name} (Fork)`,
      creatorId: 'user_student_789',
      creatorName: 'Student Learner',
      forkedFromId: parentMentor._id,
      isPublic: false,
      forkCount: 0,
      callCount: 0,
    };

    expect(forkedMentor.name).toBe('Prof. Feynman (Fork)');
    expect(forkedMentor.forkedFromId).toBe('parent_1');
    expect(forkedMentor.isPublic).toBe(false);
    expect(forkedMentor.creatorId).toBe('user_student_789');
  });

  it('should correctly filter public vs private studio mentors', () => {
    const currentUserId = 'user_me';
    const mentors: IMentor[] = [
      { name: 'Public Physics', subject: 'Physics', topic: 'Waves', difficulty: 'beginner', teachingStyle: 'socratic', voiceId: 'alloy', isPublic: true, creatorId: 'other_user' },
      { name: 'Private Math', subject: 'Math', topic: 'Calculus', difficulty: 'intermediate', teachingStyle: 'direct', voiceId: 'alloy', isPublic: false, creatorId: 'user_me' },
      { name: 'Hidden Private', subject: 'Bio', topic: 'Genetics', difficulty: 'advanced', teachingStyle: 'coach', voiceId: 'alloy', isPublic: false, creatorId: 'other_user' },
    ];

    // Marketplace filter: only isPublic !== false
    const marketplaceMentors = mentors.filter((m) => m.isPublic !== false);
    expect(marketplaceMentors.length).toBe(1);
    expect(marketplaceMentors[0].name).toBe('Public Physics');

    // Studio filter for current user
    const studioMentors = mentors.filter((m) => m.creatorId === currentUserId);
    expect(studioMentors.length).toBe(1);
    expect(studioMentors[0].name).toBe('Private Math');
  });
});

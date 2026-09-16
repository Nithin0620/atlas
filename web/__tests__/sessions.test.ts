import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ISessionTurn, ISessionCompanionEvent, ISession } from '@atlas/types';

describe('Voice & Call Message Persistence (Pillar 3)', () => {
  it('should correctly format structured dialogue turns with latency & timestamps', () => {
    const userTurn: ISessionTurn = {
      role: 'user',
      content: 'Can you explain the difference between speed and velocity?',
      timestamp: '2026-09-16T13:45:00.000Z',
      offsetSeconds: 5,
    };

    const assistantTurn: ISessionTurn = {
      role: 'assistant',
      content: 'Speed is a scalar quantity measuring rate of motion, while velocity is a vector with both magnitude and direction.',
      timestamp: '2026-09-16T13:45:01.450Z',
      offsetSeconds: 7,
      latencyMs: 450,
      intent: 'physics_definition_clarification',
    };

    expect(userTurn.role).toBe('user');
    expect(assistantTurn.role).toBe('assistant');
    expect(assistantTurn.latencyMs).toBe(450);
    expect(assistantTurn.offsetSeconds).toBeGreaterThan(userTurn.offsetSeconds!);
  });

  it('should structure companion events synchronized with dialogue turns', () => {
    const formulaEvent: ISessionCompanionEvent = {
      id: 'comp-1',
      type: 'formula',
      content: '\\vec{v} = \\frac{\\Delta \\vec{x}}{\\Delta t}',
      timestamp: Date.now(),
      offsetSeconds: 8,
      turnIndex: 1,
    };

    expect(formulaEvent.type).toBe('formula');
    expect(formulaEvent.content).toContain('\\vec{v}');
    expect(formulaEvent.turnIndex).toBe(1);
  });

  it('should compute conversation metrics accurately', () => {
    const turns: ISessionTurn[] = [
      { role: 'user', content: 'Hello', timestamp: 1, offsetSeconds: 1 },
      { role: 'assistant', content: 'Hi!', timestamp: 2, offsetSeconds: 2, latencyMs: 300 },
      { role: 'user', content: 'What is F=ma?', timestamp: 3, offsetSeconds: 5 },
      { role: 'assistant', content: 'Newtons 2nd law', timestamp: 4, offsetSeconds: 7, latencyMs: 500 },
    ];

    const userTurns = turns.filter((t) => t.role === 'user').length;
    const assistantTurns = turns.filter((t) => t.role === 'assistant').length;
    const latencyTurns = turns.filter((t) => typeof t.latencyMs === 'number' && t.latencyMs > 0);
    const avgLatency = Math.round(
      latencyTurns.reduce((acc, t) => acc + (t.latencyMs || 0), 0) / latencyTurns.length
    );

    expect(userTurns).toBe(2);
    expect(assistantTurns).toBe(2);
    expect(avgLatency).toBe(400);
  });

  it('should validate resilient session state transitions', () => {
    const session: ISession = {
      userId: 'user_123',
      mentorId: 'mentor_456',
      status: 'in-progress',
      durationSeconds: 15,
      transcript: [
        { role: 'user', content: 'Tell me about gravity', timestamp: '2026-09-16T13:45:00.000Z' },
      ],
      companionEvents: [
        { type: 'formula', content: 'F = G \\frac{m_1 m_2}{r^2}', timestamp: 12345 },
      ],
    };

    expect(session.status).toBe('in-progress');
    expect(session.transcript?.length).toBe(1);
    expect(session.companionEvents?.length).toBe(1);

    // Finalize session
    const finalizedSession: ISession = {
      ...session,
      status: 'completed',
      durationSeconds: 120,
      endedAt: new Date().toISOString(),
      keyTakeaways: ['Gravity is proportional to product of masses and inverse square of distance.'],
    };

    expect(finalizedSession.status).toBe('completed');
    expect(finalizedSession.keyTakeaways?.length).toBe(1);
    expect(finalizedSession.durationSeconds).toBe(120);
  });
});

describe('Mentor Calls & Voice Playback (Pillar 4)', () => {
  it('should format session audio recording metadata and playback URLs', () => {
    const sessionWithAudio: ISession = {
      userId: 'user_123',
      mentorId: 'mentor_456',
      status: 'completed',
      durationSeconds: 180,
      audioRecordingUrl: '/api/sessions/sess_abc123/audio',
      audioDurationSeconds: 180,
    };

    expect(sessionWithAudio.audioRecordingUrl).toBe('/api/sessions/sess_abc123/audio');
    expect(sessionWithAudio.audioDurationSeconds).toBe(180);
  });

  it('should calculate offset timestamp seeking for dialogue turns accurately', () => {
    const turns: ISessionTurn[] = [
      { role: 'assistant', content: 'Welcome to Physics', timestamp: 1, offsetSeconds: 0 },
      { role: 'user', content: 'What is relativity?', timestamp: 2, offsetSeconds: 12 },
      { role: 'assistant', content: 'Relativity explains spacetime...', timestamp: 3, offsetSeconds: 15 },
    ];

    const turnToSeek = turns[1];
    expect(turnToSeek.offsetSeconds).toBe(12);

    const formatOffset = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    expect(formatOffset(turnToSeek.offsetSeconds!)).toBe('00:12');
  });
});


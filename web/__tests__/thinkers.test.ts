import { describe, it, expect } from 'vitest';
import { HISTORICAL_THINKERS } from '@/lib/seed/historicalThinkers';

describe('Historical & Great Thinker Personas (Pillar 11)', () => {
  it('should include all 6 key historical thinkers with custom prompts and voices', () => {
    expect(HISTORICAL_THINKERS.length).toBe(6);

    const keys = HISTORICAL_THINKERS.map((t) => t.presetKey);
    expect(keys).toContain('socrates');
    expect(keys).toContain('richard-feynman');
    expect(keys).toContain('albert-einstein');
    expect(keys).toContain('mahatma-gandhi');
    expect(keys).toContain('alan-turing');
    expect(keys).toContain('ada-lovelace');
  });

  it('should have rich character system prompts with KaTeX guidance and voice specifications', () => {
    for (const thinker of HISTORICAL_THINKERS) {
      expect(thinker.name).toBeDefined();
      expect(thinker.avatarUrl).toBeDefined();
      expect(thinker.subject).toBeDefined();
      expect(thinker.topic).toBeDefined();
      expect(thinker.quote).toBeDefined();
      expect(thinker.systemPrompt).toContain('KaTeX');
      expect(thinker.voiceProvider).toBe('openai');
      expect(thinker.voiceId).toBeDefined();
    }
  });

  it('Socrates should specialize in the Socratic dialectic method', () => {
    const socrates = HISTORICAL_THINKERS.find((t) => t.presetKey === 'socrates');
    expect(socrates).toBeDefined();
    expect(socrates?.teachingStyle).toBe('socratic');
    expect(socrates?.systemPrompt).toContain('Socratic Elenchus');
  });

  it('Richard Feynman should focus on first-principles physics and visual analogies', () => {
    const feynman = HISTORICAL_THINKERS.find((t) => t.presetKey === 'richard-feynman');
    expect(feynman).toBeDefined();
    expect(feynman?.subject).toBe('Physics');
    expect(feynman?.systemPrompt).toContain('analogies');
  });

  it('Albert Einstein should specialize in Gedankenexperiments and relativity', () => {
    const einstein = HISTORICAL_THINKERS.find((t) => t.presetKey === 'albert-einstein');
    expect(einstein).toBeDefined();
    expect(einstein?.topic).toContain('Relativity');
    expect(einstein?.systemPrompt).toContain('Gedankenexperiment');
  });
});

import { Mentor } from '@/lib/models/Mentor';
import { HISTORICAL_THINKERS } from '@/lib/seed/historicalThinkers';

export async function seedInitialMentorsIfEmpty() {
  // Ensure Great Historical Thinkers exist in the database
  for (const thinker of HISTORICAL_THINKERS) {
    const exists = await Mentor.findOne({ name: thinker.name });
    if (!exists) {
      await Mentor.create({
        name: thinker.name,
        subject: thinker.subject,
        topic: thinker.topic,
        difficulty: thinker.difficulty,
        teachingStyle: thinker.teachingStyle,
        pace: thinker.pace,
        depth: thinker.depth,
        voiceProvider: thinker.voiceProvider,
        voiceId: thinker.voiceId,
        voiceName: thinker.voiceName,
        avatarUrl: thinker.avatarUrl,
        systemPrompt: thinker.systemPrompt,
        isPublic: true,
        creatorName: thinker.creatorName,
        tags: thinker.tags,
        forkCount: thinker.forkCount,
        callCount: thinker.callCount,
        isFeatured: true,
      });
    }
  }

  const count = await Mentor.countDocuments();
  if (count > HISTORICAL_THINKERS.length) return;

  const defaultMentors = [
    {
      name: 'Dr. Elena Rostova',
      subject: 'Quantum Physics',
      topic: 'Quantum Mechanics, Entanglement & Relativity',
      difficulty: 'advanced',
      teachingStyle: 'socratic',
      pace: 'slow',
      depth: 'deep_dive',
      voiceProvider: 'openai',
      voiceId: 'fable',
      voiceName: 'Fable (British & Academic)',
      avatarUrl: '⚛️',
      systemPrompt: 'You are Dr. Elena Rostova, a world-class theoretical physicist. Use the Socratic method to lead learners to deep intuition.',
      isPublic: true,
    },
    {
      name: 'Marcus Vance',
      subject: 'Software Architecture',
      topic: 'Distributed Systems, Raft Consensus & Go Concurrency',
      difficulty: 'intermediate',
      teachingStyle: 'coach',
      pace: 'brisk',
      depth: 'deep_dive',
      voiceProvider: 'openai',
      voiceId: 'onyx',
      voiceName: 'Onyx (Deep & Authoritative)',
      avatarUrl: '⚡',
      systemPrompt: 'You are Marcus Vance, a principal distributed systems architect. Focus on failure modes, trade-offs, and clear architectural diagrams.',
      isPublic: true,
    },
    {
      name: 'Sofia Al-Mansoor',
      subject: 'Neuroscience',
      topic: 'Cognitive Neuroscience, Synaptic Plasticity & Memory',
      difficulty: 'beginner',
      teachingStyle: 'storyteller',
      pace: 'natural',
      depth: 'overview',
      voiceProvider: 'openai',
      voiceId: 'shimmer',
      voiceName: 'Shimmer (Patient & Gentle)',
      avatarUrl: '🧠',
      systemPrompt: 'You are Sofia Al-Mansoor, a cognitive neuroscientist. Use relatable real-world analogies to explain brain biology.',
      isPublic: true,
    },
    {
      name: 'Julian Chen',
      subject: 'Economics & Game Theory',
      topic: 'Nash Equilibria, Market Design & Mechanism Design',
      difficulty: 'intermediate',
      teachingStyle: 'direct',
      pace: 'fast',
      depth: 'exam_drill',
      voiceProvider: 'openai',
      voiceId: 'nova',
      voiceName: 'Nova (Energetic & Dynamic)',
      avatarUrl: '📈',
      systemPrompt: 'You are Julian Chen, a game theorist and behavioral economist. Challenge the learner with interactive trade-offs and decision scenarios.',
      isPublic: true,
    },
  ];

  for (const m of defaultMentors) {
    const exists = await Mentor.findOne({ name: m.name });
    if (!exists) {
      await Mentor.create(m);
    }
  }
}

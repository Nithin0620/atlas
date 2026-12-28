import { create } from 'zustand';
import { IFlashcard } from '@atlas/types';

interface FlashcardStoreState {
  flashcards: IFlashcard[];
  dueCards: IFlashcard[];
  reviewedCountToday: number;
  isLoading: boolean;

  // Actions
  setFlashcards: (cards: IFlashcard[]) => void;
  addFlashcards: (cards: IFlashcard[]) => void;
  reviewCard: (cardId: string, rating: 1 | 2 | 3 | 4) => void;
  deleteCard: (cardId: string) => void;
}

export const INITIAL_FLASHCARDS: IFlashcard[] = [
  {
    _id: 'fc_1',
    userId: 'user_default_01',
    front: 'What is the primary difference between Supervised and Unsupervised Learning?',
    back: 'Supervised learning trains models on labeled input-output pairs (ground truth), whereas Unsupervised learning finds intrinsic structures or patterns in unlabeled data.',
    nextReviewDate: new Date().toISOString(),
    interval: 1,
    repetition: 2,
    easeFactor: 2.5,
  },
  {
    _id: 'fc_2',
    userId: 'user_default_01',
    front: 'Why does Dijkstra’s algorithm fail with negative edge weights?',
    back: 'Dijkstra greedily assumes once a vertex is marked visited, its shortest path is permanently finalized. A negative edge visited later could reduce an already finalized distance, which Dijkstra will never reconsider.',
    nextReviewDate: new Date().toISOString(),
    interval: 3,
    repetition: 4,
    easeFactor: 2.6,
  },
  {
    _id: 'fc_3',
    userId: 'user_default_01',
    front: 'State the Socratic Elenchus principle.',
    back: 'A form of cooperative argumentative dialogue where cross-examination exposes contradictions within beliefs to stimulate critical thinking and eliminate hypotheses.',
    nextReviewDate: new Date().toISOString(),
    interval: 1,
    repetition: 1,
    easeFactor: 2.4,
  },
  {
    _id: 'fc_4',
    userId: 'user_default_01',
    front: 'In WebRTC, what is the purpose of ICE candidates and STUN/TURN servers?',
    back: 'ICE discovers the optimal network path between peers. STUN enables clients behind NATs to find their public IP/port, while TURN acts as a media relay when direct peer-to-peer connection is blocked by symmetric NATs or firewalls.',
    nextReviewDate: new Date().toISOString(),
    interval: 2,
    repetition: 3,
    easeFactor: 2.5,
  },
];

export const useFlashcardStore = create<FlashcardStoreState>((set) => ({
  flashcards: INITIAL_FLASHCARDS,
  dueCards: INITIAL_FLASHCARDS,
  reviewedCountToday: 3,
  isLoading: false,

  setFlashcards: (flashcards) =>
    set({
      flashcards,
      dueCards: flashcards.filter(
        (c) => !c.nextReviewDate || new Date(c.nextReviewDate) <= new Date()
      ),
    }),

  addFlashcards: (cards) =>
    set((state) => {
      const merged = [...cards, ...state.flashcards];
      return {
        flashcards: merged,
        dueCards: merged.filter(
          (c) => !c.nextReviewDate || new Date(c.nextReviewDate) <= new Date()
        ),
      };
    }),

  reviewCard: (cardId, rating) =>
    set((state) => {
      const updated = state.flashcards.map((card) => {
        if (card._id !== cardId) return card;

        let repetition = card.repetition || 0;
        let interval = card.interval || 1;
        let easeFactor = card.easeFactor || 2.5;

        // SM-2 Algorithm approximation
        if (rating >= 3) {
          if (repetition === 0) {
            interval = 1;
          } else if (repetition === 1) {
            interval = 6;
          } else {
            interval = Math.round(interval * easeFactor);
          }
          repetition += 1;
        } else {
          repetition = 0;
          interval = 1;
        }

        easeFactor = Math.max(
          1.3,
          easeFactor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02))
        );

        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + interval);

        return {
          ...card,
          repetition,
          interval,
          easeFactor,
          nextReviewDate: nextDate.toISOString(),
        };
      });

      return {
        flashcards: updated,
        dueCards: state.dueCards.filter((c) => c._id !== cardId),
        reviewedCountToday: state.reviewedCountToday + 1,
      };
    }),

  deleteCard: (cardId) =>
    set((state) => ({
      flashcards: state.flashcards.filter((c) => c._id !== cardId),
      dueCards: state.dueCards.filter((c) => c._id !== cardId),
    })),
}));

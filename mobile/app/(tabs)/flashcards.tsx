import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { Header } from '../../components/Header';
import { Badge } from '../../components/Badge';
import { FlashcardReviewModal } from '../../components/FlashcardReviewModal';
import { useFlashcardStore } from '../../stores/useFlashcardStore';
import { Flame, Layers, Play, Trash2 } from 'lucide-react-native';

export default function FlashcardsScreen() {
  const { flashcards, dueCards, reviewedCountToday, deleteCard } = useFlashcardStore();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  const handleDeleteCard = (cardId: string) => {
    Alert.alert('Delete Card', 'Remove this flashcard from your deck?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCard(cardId) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Flashcards" subtitle="Spaced Repetition & Concept Retention" />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Daily Review Header Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.badgeRow}>
              <Badge
                label={`${dueCards.length} Due for Review`}
                variant={dueCards.length > 0 ? 'amber' : 'emerald'}
                size="md"
              />
            </View>
            <View style={styles.streakPill}>
              <Flame size={14} color={Colors.amber} fill={Colors.amber} />
              <Text style={styles.streakPillText}>{reviewedCountToday} Reviewed Today</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>SuperMemo SM-2 Adaptive Deck</Text>
          <Text style={styles.heroDesc}>
            Flashcards are automatically harvested from your voice debriefs. Regular spaced practice ensures permanent recall.
          </Text>

          <TouchableOpacity
            style={[
              styles.startReviewBtn,
              dueCards.length === 0 && styles.startReviewBtnDisabled,
            ]}
            onPress={() => setShowReviewModal(true)}
          >
            <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
            <Text style={styles.startReviewText}>
              {dueCards.length > 0
                ? `Start Review (${dueCards.length} Cards)`
                : 'All Caught Up (Review Anyway)'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Deck List Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All Harvested Flashcards ({flashcards.length})</Text>
        </View>

        {flashcards.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Layers size={36} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No flashcards yet</Text>
            <Text style={styles.emptySubtitle}>
              Complete a voice session with any AI mentor and tap "Generate Flashcards" in the debrief!
            </Text>
          </View>
        ) : (
          flashcards.map((card) => {
            const isExpanded = expandedCardId === card._id;
            return (
              <TouchableOpacity
                key={card._id}
                style={styles.cardItem}
                activeOpacity={0.8}
                onPress={() => setExpandedCardId(isExpanded ? null : card._id || null)}
              >
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardQuestion}>{card.front}</Text>
                  <TouchableOpacity
                    onPress={() => card._id && handleDeleteCard(card._id)}
                    style={styles.trashBtn}
                  >
                    <Trash2 size={15} color={Colors.textMuted} />
                  </TouchableOpacity>
                </View>

                {isExpanded ? (
                  <View style={styles.cardAnswerBox}>
                    <Text style={styles.answerLabel}>ANSWER / CONCEPT</Text>
                    <Text style={styles.cardAnswer}>{card.back}</Text>
                    <View style={styles.cardFooterInfo}>
                      <Text style={styles.footerText}>
                        Interval: {card.interval || 1}d • Repetitions: {card.repetition || 0}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.tapToReveal}>Tap to view answer</Text>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Spaced Repetition Modal */}
      <FlashcardReviewModal
        visible={showReviewModal}
        onClose={() => setShowReviewModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 20,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakPillText: {
    color: Colors.amber,
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 6,
  },
  heroDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  startReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  startReviewBtnDisabled: {
    backgroundColor: Colors.primaryDark,
  },
  startReviewText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  emptyContainer: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 12,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  cardItem: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  cardQuestion: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
    lineHeight: 20,
  },
  trashBtn: {
    padding: 4,
  },
  tapToReveal: {
    fontSize: 11,
    color: Colors.primary,
    marginTop: 8,
    fontWeight: '600',
  },
  cardAnswerBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  answerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.emerald,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  cardAnswer: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  cardFooterInfo: {
    marginTop: 8,
  },
  footerText: {
    fontSize: 10,
    color: Colors.textMuted,
  },
});

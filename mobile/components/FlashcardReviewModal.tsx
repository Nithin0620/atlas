import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { IFlashcard } from '@atlas/types';
import { Colors } from '../constants/theme';
import { useFlashcardStore } from '../stores/useFlashcardStore';
import { CheckCircle2, RotateCw, Sparkles, X } from 'lucide-react-native';

interface FlashcardReviewModalProps {
  visible: boolean;
  onClose: () => void;
}

export function FlashcardReviewModal({ visible, onClose }: FlashcardReviewModalProps) {
  const { dueCards, reviewCard } = useFlashcardStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard: IFlashcard | undefined = dueCards[currentIndex];

  const handleRate = (rating: 1 | 2 | 3 | 4) => {
    if (!currentCard || !currentCard._id) return;
    reviewCard(currentCard._id, rating);
    setIsFlipped(false);
    if (currentIndex >= dueCards.length - 1) {
      setCurrentIndex(0);
    }
  };

  const handleClose = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Sparkles size={20} color={Colors.primary} />
              <Text style={styles.headerTitle}>Spaced Repetition Review</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
              <X size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {dueCards.length === 0 || !currentCard ? (
            <View style={styles.emptyContainer}>
              <CheckCircle2 size={48} color={Colors.emerald} />
              <Text style={styles.emptyTitle}>All caught up!</Text>
              <Text style={styles.emptySub}>
                You have reviewed all due cards for today. Return after your next AI voice session to review newly generated concepts!
              </Text>
              <TouchableOpacity style={styles.emptyCloseBtn} onPress={handleClose}>
                <Text style={styles.emptyCloseBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.body}>
              <View style={styles.progressRow}>
                <Text style={styles.progressText}>
                  Card {currentIndex + 1} of {dueCards.length}
                </Text>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${((currentIndex + 1) / dueCards.length) * 100}%`,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Flip Card */}
              <TouchableOpacity
                style={styles.cardContainer}
                activeOpacity={0.9}
                onPress={() => setIsFlipped(!isFlipped)}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.cardSideLabel}>
                    {isFlipped ? 'ANSWER / CONCEPT' : 'QUESTION / PROMPT'}
                  </Text>
                  <View style={styles.flipHint}>
                    <RotateCw size={12} color={Colors.textMuted} />
                    <Text style={styles.flipHintText}>Tap to flip</Text>
                  </View>
                </View>

                <ScrollView style={styles.cardScroll}>
                  <Text style={styles.cardMainText}>
                    {isFlipped ? currentCard.back : currentCard.front}
                  </Text>
                </ScrollView>
              </TouchableOpacity>

              {/* Anki SM-2 Action Buttons */}
              {isFlipped ? (
                <View style={styles.buttonGrid}>
                  <TouchableOpacity
                    style={[styles.ratingBtn, styles.againBtn]}
                    onPress={() => handleRate(1)}
                  >
                    <Text style={styles.ratingBtnNumber}>1</Text>
                    <Text style={styles.ratingBtnText}>Again</Text>
                    <Text style={styles.ratingBtnSub}>&lt; 10m</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.ratingBtn, styles.hardBtn]}
                    onPress={() => handleRate(2)}
                  >
                    <Text style={styles.ratingBtnNumber}>2</Text>
                    <Text style={styles.ratingBtnText}>Hard</Text>
                    <Text style={styles.ratingBtnSub}>1d</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.ratingBtn, styles.goodBtn]}
                    onPress={() => handleRate(3)}
                  >
                    <Text style={styles.ratingBtnNumber}>3</Text>
                    <Text style={styles.ratingBtnText}>Good</Text>
                    <Text style={styles.ratingBtnSub}>3d</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.ratingBtn, styles.easyBtn]}
                    onPress={() => handleRate(4)}
                  >
                    <Text style={styles.ratingBtnNumber}>4</Text>
                    <Text style={styles.ratingBtnText}>Easy</Text>
                    <Text style={styles.ratingBtnSub}>6d</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.revealBtn}
                  onPress={() => setIsFlipped(true)}
                >
                  <Text style={styles.revealBtnText}>Reveal Answer</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.modalBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: '75%',
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.card,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  cardContainer: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: 20,
    minHeight: 280,
    maxHeight: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cardSideLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.8,
  },
  flipHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  flipHintText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  cardScroll: {
    flex: 1,
  },
  cardMainText: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  revealBtn: {
    backgroundColor: Colors.primaryDark,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  revealBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
  ratingBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  ratingBtnNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  ratingBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  ratingBtnSub: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  againBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: Colors.rose,
  },
  hardBtn: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: Colors.amber,
  },
  goodBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: Colors.primary,
  },
  easyBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: Colors.emerald,
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyCloseBtn: {
    backgroundColor: Colors.primaryDark,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyCloseBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});

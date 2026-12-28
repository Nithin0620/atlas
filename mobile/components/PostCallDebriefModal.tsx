import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Share,
  Alert,
} from 'react-native';
import { Colors } from '../constants/theme';
import { IMentor, ISessionTurn } from '@atlas/types';
import { useFlashcardStore } from '../stores/useFlashcardStore';
import {
  CheckCircle2,
  Clock,
  Layers,
  Share2,
  Sparkles,
  Zap,
} from 'lucide-react-native';

interface PostCallDebriefModalProps {
  visible: boolean;
  durationSeconds: number;
  mentor: IMentor | null;
  transcript: ISessionTurn[];
  summary?: string;
  keyTakeaways?: string[];
  onClose: () => void;
  onViewTranscript?: () => void;
}

export function PostCallDebriefModal({
  visible,
  durationSeconds,
  mentor,
  transcript,
  summary,
  keyTakeaways = [],
  onClose,
}: PostCallDebriefModalProps) {
  const { addFlashcards } = useFlashcardStore();
  const [flashcardsCreated, setFlashcardsCreated] = useState(false);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  const defaultSummary =
    summary ||
    `Productive voice dialogue with ${
      mentor?.name || 'AI Mentor'
    }. Covered foundational principles, resolved misconceptions, and practiced active recall with Socratic probing.`;

  const takeaways =
    keyTakeaways.length > 0
      ? keyTakeaways
      : [
          `Solidified core concepts in ${mentor?.subject || 'the chosen topic'}.`,
          'Identified and corrected key reasoning gaps through voice cross-examination.',
          'Formulated actionable recall questions for long-term retention.',
        ];

  const handleGenerateFlashcards = () => {
    const newCards = takeaways.map((point) => ({
      userId: 'user_default_01',
      front: `Key Concept from session with ${mentor?.name || 'Mentor'}: (${point.slice(0, 45)}...)`,
      back: point,
      nextReviewDate: new Date().toISOString(),
      interval: 1,
      repetition: 0,
      easeFactor: 2.5,
    }));

    addFlashcards(newCards);
    setFlashcardsCreated(true);
    Alert.alert('Flashcards Generated!', `${newCards.length} new Spaced Repetition flashcards added to your daily deck.`);
  };

  const handleShare = async () => {
    try {
      const message = `🪐 Atlas Voice Session Debrief\nMentor: ${mentor?.name} (${mentor?.subject})\nDuration: ${formatDuration(
        durationSeconds
      )}\n\nTakeaways:\n${takeaways.map((t) => `• ${t}`).join('\n')}\n\nStudied with Atlas AI`;
      await Share.share({ message });
    } catch {
      // Ignored
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.successBadge}>
              <CheckCircle2 size={24} color={Colors.emerald} />
              <Text style={styles.headerTitle}>Session Debrief</Text>
            </View>
            <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
              <Share2 size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Clock size={16} color={Colors.primary} />
                <Text style={styles.statValue}>{formatDuration(durationSeconds)}</Text>
                <Text style={styles.statLabel}>Duration</Text>
              </View>

              <View style={styles.statBox}>
                <Zap size={16} color={Colors.amber} />
                <Text style={styles.statValue}>{transcript.length} turns</Text>
                <Text style={styles.statLabel}>Dialogue Length</Text>
              </View>

              <View style={styles.statBox}>
                <Sparkles size={16} color={Colors.purple} />
                <Text style={styles.statValue}>{mentor?.subject || 'General'}</Text>
                <Text style={styles.statLabel}>Subject</Text>
              </View>
            </View>

            {/* AI Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>AI Summary</Text>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryText}>{defaultSummary}</Text>
              </View>
            </View>

            {/* Key Takeaways */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Key Takeaways & Concept Retention</Text>
              {takeaways.map((item, index) => (
                <View key={index} style={styles.takeawayItem}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.takeawayText}>{item}</Text>
                </View>
              ))}
            </View>

            {/* Spaced Repetition Action */}
            <TouchableOpacity
              style={[
                styles.flashcardActionBtn,
                flashcardsCreated && styles.flashcardActionBtnDone,
              ]}
              onPress={handleGenerateFlashcards}
              disabled={flashcardsCreated}
            >
              <Layers size={18} color="#FFFFFF" />
              <Text style={styles.flashcardActionText}>
                {flashcardsCreated
                  ? 'Flashcards Added to Daily Deck ✓'
                  : 'Generate Spaced Repetition Flashcards'}
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
              <Text style={styles.doneBtnText}>Return to Dashboard</Text>
            </TouchableOpacity>
          </View>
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
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  successBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.text,
  },
  shareBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.card,
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 6,
    marginBottom: 2,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryText: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 20,
  },
  takeawayItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 6,
  },
  takeawayText: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  flashcardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  flashcardActionBtnDone: {
    backgroundColor: Colors.emerald,
  },
  flashcardActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  doneBtn: {
    backgroundColor: Colors.primaryDark,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

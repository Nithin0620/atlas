import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/theme';
import { Header } from '../../components/Header';
import { MentorCard } from '../../components/MentorCard';
import { FlashcardReviewModal } from '../../components/FlashcardReviewModal';
import { useMentorStore } from '../../stores/useMentorStore';
import { useFlashcardStore } from '../../stores/useFlashcardStore';
import { useAuthStore } from '../../stores/useAuthStore';
import {
  Flame,
  Footprints,
  Headphones,
  Layers,
  Mic,
  Sparkles,
  Zap,
} from 'lucide-react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { mentors } = useMentorStore();
  const { dueCards } = useFlashcardStore();
  const { user } = useAuthStore();
  const [showReviewModal, setShowReviewModal] = useState(false);

  const featuredMentors = useMemo(
    () => mentors.filter((m) => m.isFeatured).slice(0, 3),
    [mentors]
  );
  const primaryMentor = mentors[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header subtitle="Conversational Voice AI Companion" />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Daily Streak & Practice Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.streakPill}>
              <Flame size={14} color={Colors.amber} fill={Colors.amber} />
              <Text style={styles.streakPillText}>
                {user?.learningStreak || 7} Day Learning Streak
              </Text>
            </View>
            <View style={styles.audioPill}>
              <Headphones size={13} color={Colors.primary} />
              <Text style={styles.audioPillText}>Hands-Free</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>Walk Mode & Voice Dialogue</Text>
          <Text style={styles.heroDescription}>
            Sub-150ms barge-in interruption. Put on headphones and master concepts through Socratic debate.
          </Text>

          <View style={styles.heroActions}>
            <TouchableOpacity
              style={styles.heroPrimaryBtn}
              onPress={() => router.push(`/call/${primaryMentor?._id || 'default'}`)}
            >
              <Mic size={16} color="#FFFFFF" />
              <Text style={styles.heroPrimaryText}>
                Instant Call with {primaryMentor?.name || 'Socrates'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Spaced Repetition Due Card */}
        {dueCards.length > 0 && (
          <View style={styles.reviewBanner}>
            <View style={styles.reviewLeft}>
              <View style={styles.reviewIconBg}>
                <Layers size={20} color={Colors.accent} />
              </View>
              <View>
                <Text style={styles.reviewTitle}>
                  {dueCards.length} Cards Due for Review
                </Text>
                <Text style={styles.reviewSubtitle}>
                  Anki SM-2 Spaced Repetition
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.reviewBtn}
              onPress={() => setShowReviewModal(true)}
            >
              <Text style={styles.reviewBtnText}>Review Now</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Zap size={16} color={Colors.primary} />
            <Text style={styles.statNumber}>{user?.totalCallMinutes || 348}m</Text>
            <Text style={styles.statLabel}>Voice Tutoring</Text>
          </View>

          <View style={styles.statCard}>
            <Sparkles size={16} color={Colors.secondary} />
            <Text style={styles.statNumber}>{mentors.length}</Text>
            <Text style={styles.statLabel}>Active Mentors</Text>
          </View>

          <View style={styles.statCard}>
            <Footprints size={16} color={Colors.emerald} />
            <Text style={styles.statNumber}>100%</Text>
            <Text style={styles.statLabel}>Barge-In Ready</Text>
          </View>
        </View>

        {/* Featured AI Mentors Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Sparkles size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Featured AI Mentors</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/mentors')}>
            <Text style={styles.seeAllText}>Explore All ({mentors.length})</Text>
          </TouchableOpacity>
        </View>

        {featuredMentors.map((mentor) => (
          <MentorCard key={mentor._id || mentor.name} mentor={mentor} />
        ))}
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
    paddingBottom: 30,
  },
  heroCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  streakPillText: {
    color: Colors.amber,
    fontSize: 11,
    fontWeight: '700',
  },
  audioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  audioPillText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 6,
  },
  heroDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginBottom: 16,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  heroPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryDark,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  heroPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  reviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
  },
  reviewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reviewIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(99, 102, 241, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  reviewSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  reviewBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  reviewBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 6,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
});

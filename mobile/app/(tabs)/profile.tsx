import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Switch,
  Alert,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { Header } from '../../components/Header';
import { Badge } from '../../components/Badge';
import { AuthModal } from '../../components/AuthModal';
import { useAuthStore } from '../../stores/useAuthStore';
import {
  Award,
  CheckCircle2,
  Flame,
  Footprints,
  Headphones,
  LogIn,
  LogOut,
  Moon,
  Zap,
} from 'lucide-react-native';

export default function ProfileScreen() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [walkModeDefault, setWalkModeDefault] = useState(true);
  const [ultraLowLatency, setUltraLowLatency] = useState(true);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Profile" subtitle="Learner Stats & Audio Settings" showStreak={false} />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* User Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarRow}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarLetter}>
                  {user?.name ? user.name[0].toUpperCase() : 'A'}
                </Text>
              </View>
            )}

            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name || 'Guest Explorer'}</Text>
              <Text style={styles.userHandle}>{user?.handle || '@guest_user'}</Text>
              <View style={styles.streakBadge}>
                <Flame size={13} color={Colors.amber} fill={Colors.amber} />
                <Text style={styles.streakText}>
                  {user?.learningStreak || 0} Day Streak
                </Text>
              </View>
            </View>
          </View>

          {user?.bio && <Text style={styles.bioText}>{user.bio}</Text>}

          {/* Auth Action Button */}
          {isAuthenticated ? (
            <TouchableOpacity style={styles.authBtnSecondary} onPress={handleLogout}>
              <LogOut size={15} color={Colors.rose} />
              <Text style={styles.authBtnSecondaryText}>Sign Out</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.authBtnPrimary}
              onPress={() => setShowAuthModal(true)}
            >
              <LogIn size={15} color="#FFFFFF" />
              <Text style={styles.authBtnPrimaryText}>Sign In / Register</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Study Statistics Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LEARNING METRICS</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Zap size={18} color={Colors.primary} />
              <Text style={styles.statValue}>{user?.totalCallMinutes || 348}m</Text>
              <Text style={styles.statLabel}>Voice Tutoring</Text>
            </View>

            <View style={styles.statBox}>
              <Flame size={18} color={Colors.amber} />
              <Text style={styles.statValue}>{user?.learningStreak || 7}d</Text>
              <Text style={styles.statLabel}>Current Streak</Text>
            </View>

            <View style={styles.statBox}>
              <Award size={18} color={Colors.purple} />
              <Text style={styles.statValue}>{user?.badges?.length || 3}</Text>
              <Text style={styles.statLabel}>Badges Earned</Text>
            </View>
          </View>
        </View>

        {/* Mastered Subjects */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MASTERED DOMAINS</Text>
          <View style={styles.topicsRow}>
            {(user?.subjectsMastered || [
              'Quantum Computing',
              'Algorithms',
              'Epistemology',
              'Calculus III',
              'System Design',
            ]).map((subj) => (
              <Badge key={subj} label={subj} variant="secondary" size="md" />
            ))}
          </View>
        </View>

        {/* Achievements & Badges */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACHIEVEMENTS & BADGES</Text>
          <View style={styles.badgeList}>
            {(user?.badges || []).map((b) => (
              <View key={b.id} style={styles.badgeItem}>
                <Text style={styles.badgeEmoji}>{b.icon}</Text>
                <View style={styles.badgeDetails}>
                  <Text style={styles.badgeName}>{b.name}</Text>
                  <Text style={styles.badgeDesc}>{b.description}</Text>
                </View>
                <CheckCircle2 size={16} color={Colors.emerald} />
              </View>
            ))}
          </View>
        </View>

        {/* Voice & App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AUDIO & TACTICAL SETTINGS</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Footprints size={18} color={Colors.primary} />
                <View>
                  <Text style={styles.settingTitle}>Default Walk Mode</Text>
                  <Text style={styles.settingSubtitle}>
                    Hands-free audio optimization & background playback
                  </Text>
                </View>
              </View>
              <Switch
                value={walkModeDefault}
                onValueChange={setWalkModeDefault}
                trackColor={{ false: Colors.card, true: Colors.primaryDark }}
                thumbColor={walkModeDefault ? Colors.primary : '#94A3B8'}
              />
            </View>

            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <View style={styles.settingLeft}>
                <Headphones size={18} color={Colors.emerald} />
                <View>
                  <Text style={styles.settingTitle}>Sub-150ms Barge-In</Text>
                  <Text style={styles.settingSubtitle}>
                    Instant Silero VAD audio cutoff when speaking
                  </Text>
                </View>
              </View>
              <Switch
                value={ultraLowLatency}
                onValueChange={setUltraLowLatency}
                trackColor={{ false: Colors.card, true: Colors.primaryDark }}
                thumbColor={ultraLowLatency ? Colors.primary : '#94A3B8'}
              />
            </View>

            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <View style={styles.settingLeft}>
                <Moon size={18} color={Colors.purple} />
                <View>
                  <Text style={styles.settingTitle}>Dark Slate Theme</Text>
                  <Text style={styles.settingSubtitle}>
                    Synchronized with Atlas Web Glass UI
                  </Text>
                </View>
              </View>
              <Badge label="Active" variant="primary" size="sm" />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Auth Modal */}
      <AuthModal visible={showAuthModal} onClose={() => setShowAuthModal(false)} />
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
  profileCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.text,
  },
  userHandle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: 6,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 4,
  },
  streakText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.amber,
  },
  bioText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  authBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryDark,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  authBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  authBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  authBtnSecondaryText: {
    color: Colors.rose,
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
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
  topicsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeList: {
    gap: 8,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  badgeEmoji: {
    fontSize: 24,
  },
  badgeDetails: {
    flex: 1,
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  badgeDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  settingsCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10,
  },
  settingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  settingSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
});

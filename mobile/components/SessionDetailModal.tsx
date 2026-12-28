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
import { ISession, IMentor } from '@atlas/types';
import { Colors } from '../constants/theme';
import { Badge } from './Badge';
import {
  Clock,
  MessageSquare,
  Share2,
  Trash2,
  X,
  Bot,
  User,
  Lightbulb,
} from 'lucide-react-native';

interface SessionDetailModalProps {
  session: ISession | null;
  visible: boolean;
  onClose: () => void;
  onDelete?: (sessionId: string) => void;
}

export function SessionDetailModal({
  session,
  visible,
  onClose,
  onDelete,
}: SessionDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'summary' | 'transcript'>('summary');

  if (!session) return null;

  const mentor = typeof session.mentorId === 'object' ? (session.mentorId as IMentor) : null;
  const mentorName = mentor?.name || 'AI Mentor';
  const subject = mentor?.subject || 'General Tutoring';

  const formatDuration = (sec?: number) => {
    if (!sec) return '0m 0s';
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  const handleShare = async () => {
    try {
      const turns = (session.transcript || [])
        .map((t) => `[${t.role.toUpperCase()}]: ${t.content}`)
        .join('\n\n');

      const markdown = `# Atlas Voice Session: ${mentorName} (${subject})\n` +
        `**Date:** ${new Date(session.createdAt || '').toLocaleDateString()}\n` +
        `**Duration:** ${formatDuration(session.durationSeconds)}\n\n` +
        `## Summary\n${session.summary || 'No summary available.'}\n\n` +
        `## Key Takeaways\n${(session.keyTakeaways || []).map((k) => `* ${k}`).join('\n')}\n\n` +
        `## Transcript\n${turns}`;

      await Share.share({ message: markdown, title: `Atlas Session - ${mentorName}` });
    } catch {
      // Ignore
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Session', 'Are you sure you want to delete this session record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (session._id && onDelete) {
            onDelete(session._id);
          }
          onClose();
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {mentorName}
              </Text>
              <Text style={styles.headerSubtitle}>
                {new Date(session.createdAt || '').toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
                <Share2 size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
              {onDelete && (
                <TouchableOpacity style={styles.iconBtn} onPress={handleDelete}>
                  <Trash2 size={18} color={Colors.rose} />
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.iconBtn} onPress={onClose}>
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Metrics */}
          <View style={styles.metricsBar}>
            <View style={styles.metricItem}>
              <Clock size={14} color={Colors.primary} />
              <Text style={styles.metricText}>{formatDuration(session.durationSeconds)}</Text>
            </View>
            <View style={styles.metricItem}>
              <MessageSquare size={14} color={Colors.secondary} />
              <Text style={styles.metricText}>
                {session.transcript?.length || 0} dialogue turns
              </Text>
            </View>
            <Badge label={subject} variant="primary" size="sm" />
          </View>

          {/* Segmented Tabs */}
          <View style={styles.tabsRow}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'summary' && styles.tabBtnActive]}
              onPress={() => setActiveTab('summary')}
            >
              <Text
                style={[styles.tabBtnText, activeTab === 'summary' && styles.tabBtnTextActive]}
              >
                Debrief & Concepts
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'transcript' && styles.tabBtnActive]}
              onPress={() => setActiveTab('transcript')}
            >
              <Text
                style={[styles.tabBtnText, activeTab === 'transcript' && styles.tabBtnTextActive]}
              >
                Full Transcript
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            {activeTab === 'summary' ? (
              <View>
                {/* AI Summary */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>SESSION SUMMARY</Text>
                  <View style={styles.card}>
                    <Text style={styles.summaryText}>
                      {session.summary || 'No summary recorded.'}
                    </Text>
                  </View>
                </View>

                {/* Key Takeaways */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>KEY TAKEAWAYS</Text>
                  {(session.keyTakeaways || []).map((t, idx) => (
                    <View key={idx} style={styles.takeawayItem}>
                      <View style={styles.bulletDot} />
                      <Text style={styles.takeawayText}>{t}</Text>
                    </View>
                  ))}
                </View>

                {/* Companion Events */}
                {session.companionEvents && session.companionEvents.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>SYNCHRONIZED VISUAL NOTES</Text>
                    {session.companionEvents.map((ev, idx) => (
                      <View key={idx} style={styles.companionCard}>
                        <View style={styles.companionBadge}>
                          <Lightbulb size={12} color={Colors.amber} />
                          <Text style={styles.companionType}>
                            {ev.type.toUpperCase()}
                          </Text>
                        </View>
                        <Text style={styles.companionContent}>{ev.content}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.transcriptList}>
                {session.transcript && session.transcript.length > 0 ? (
                  session.transcript.map((turn, index) => (
                    <View
                      key={index}
                      style={[
                        styles.turnBubble,
                        turn.role === 'user' ? styles.userBubble : styles.assistantBubble,
                      ]}
                    >
                      <View style={styles.turnHeader}>
                        {turn.role === 'user' ? (
                          <User size={13} color={Colors.textSecondary} />
                        ) : (
                          <Bot size={13} color={Colors.primary} />
                        )}
                        <Text style={styles.turnRole}>
                          {turn.role === 'user' ? 'You' : mentorName}
                        </Text>
                      </View>
                      <Text style={styles.turnText}>{turn.content}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyTranscriptText}>
                    No transcript turns recorded for this session.
                  </Text>
                )}
              </View>
            )}
          </ScrollView>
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
    height: '88%',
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
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: Colors.card,
  },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(19, 29, 49, 0.4)',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metricText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 10,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabBtnActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: Colors.primary,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabBtnTextActive: {
    color: Colors.primary,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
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
    gap: 8,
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
  companionCard: {
    backgroundColor: '#050B14',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  companionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  companionType: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.amber,
  },
  companionContent: {
    fontSize: 12,
    color: Colors.text,
    lineHeight: 18,
  },
  transcriptList: {
    gap: 12,
  },
  turnBubble: {
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    maxWidth: '90%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#0F2344',
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  turnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  turnRole: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  turnText: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 19,
  },
  emptyTranscriptText: {
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 13,
  },
});

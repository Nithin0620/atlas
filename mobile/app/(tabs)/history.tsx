import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { Header } from '../../components/Header';
import { Badge } from '../../components/Badge';
import { SessionDetailModal } from '../../components/SessionDetailModal';
import { ISession, IMentor } from '@atlas/types';
import { fetchSessions, deleteSession as deleteSessionApi } from '../../lib/api';
import { Clock, MessageSquare, Sparkles, ChevronRight } from 'lucide-react-native';

export default function HistoryScreen() {
  const [sessions, setSessions] = useState<ISession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<ISession | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchSessions()
      .then((data) => {
        if (isMounted) {
          setSessions(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDeleteSession = async (sessionId: string) => {
    await deleteSessionApi(sessionId);
    setSessions((prev) => prev.filter((s) => s._id !== sessionId));
  };

  const formatDuration = (sec?: number) => {
    if (!sec) return '0m 0s';
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="History" subtitle="Voice Dialogues & Session Debriefs" />

      <View style={styles.container}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={sessions}
            keyExtractor={(item) => item._id || String(item.createdAt)}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Sparkles size={36} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No sessions yet</Text>
                <Text style={styles.emptySubtitle}>
                  Your voice conversations, transcripts, and AI-generated debriefs will appear here.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const mentor =
                typeof item.mentorId === 'object' ? (item.mentorId as IMentor) : null;
              const mentorName = mentor?.name || 'AI Mentor';
              const subject = mentor?.subject || 'Tutoring';

              return (
                <TouchableOpacity
                  style={styles.sessionCard}
                  activeOpacity={0.8}
                  onPress={() => setSelectedSession(item)}
                >
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={styles.mentorName}>{mentorName}</Text>
                      <Text style={styles.dateText}>
                        {new Date(item.createdAt || '').toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <Badge label={subject} variant="primary" size="sm" />
                  </View>

                  {item.summary ? (
                    <Text style={styles.summarySnippet} numberOfLines={2}>
                      {item.summary}
                    </Text>
                  ) : null}

                  <View style={styles.cardFooter}>
                    <View style={styles.metaRow}>
                      <View style={styles.metaItem}>
                        <Clock size={13} color={Colors.textMuted} />
                        <Text style={styles.metaText}>{formatDuration(item.durationSeconds)}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <MessageSquare size={13} color={Colors.textMuted} />
                        <Text style={styles.metaText}>
                          {item.transcript?.length || 0} turns
                        </Text>
                      </View>
                    </View>

                    <View style={styles.viewDebriefLink}>
                      <Text style={styles.viewDebriefText}>View Debrief</Text>
                      <ChevronRight size={14} color={Colors.primary} />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>

      {/* Full Debrief & Transcript Modal */}
      <SessionDetailModal
        session={selectedSession}
        visible={!!selectedSession}
        onClose={() => setSelectedSession(null)}
        onDelete={handleDeleteSession}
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
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sessionCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  mentorName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  dateText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  summarySnippet: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  viewDebriefLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDebriefText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  emptyContainer: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 40,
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
});

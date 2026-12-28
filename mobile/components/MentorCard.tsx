import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { IMentor } from '@atlas/types';
import { Colors } from '../constants/theme';
import { Badge } from './Badge';
import { Mic, Sparkles, Volume2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface MentorCardProps {
  mentor: IMentor;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function MentorCard({ mentor, onPress, onLongPress }: MentorCardProps) {
  const router = useRouter();

  const getDifficultyVariant = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'emerald';
      case 'intermediate':
        return 'amber';
      case 'advanced':
        return 'rose';
      default:
        return 'slate';
    }
  };

  const handleCall = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/call/${mentor._id || 'default'}`);
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={handleCall}
      onLongPress={onLongPress}
    >
      <View style={styles.topRow}>
        <Image
          source={{
            uri:
              mentor.avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          }}
          style={styles.avatar}
        />
        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {mentor.name}
            </Text>
            {mentor.isFeatured && (
              <Sparkles size={14} color={Colors.primary} style={{ marginLeft: 4 }} />
            )}
          </View>
          <Text style={styles.topic} numberOfLines={1}>
            {mentor.topic}
          </Text>
        </View>
      </View>

      <View style={styles.badgesRow}>
        <Badge label={mentor.subject} variant="primary" size="sm" />
        <Badge
          label={mentor.difficulty || 'intermediate'}
          variant={getDifficultyVariant(mentor.difficulty)}
          size="sm"
        />
        {mentor.teachingStyle && (
          <Badge label={mentor.teachingStyle} variant="purple" size="sm" />
        )}
      </View>

      {mentor.systemPrompt ? (
        <Text style={styles.promptSnippet} numberOfLines={2}>
          "{mentor.systemPrompt}"
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.voiceInfo}>
          <Volume2 size={13} color={Colors.textMuted} />
          <Text style={styles.voiceName} numberOfLines={1}>
            {mentor.voiceName || mentor.voiceProvider || 'Cartesia Neural'}
          </Text>
        </View>

        <TouchableOpacity style={styles.callButton} onPress={handleCall}>
          <Mic size={14} color="#FFFFFF" />
          <Text style={styles.callButtonText}>Start Session</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: Colors.borderAccent,
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  topic: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  promptSnippet: {
    fontSize: 12,
    fontStyle: 'italic',
    color: Colors.textMuted,
    lineHeight: 17,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  voiceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    marginRight: 8,
  },
  voiceName: {
    fontSize: 11,
    color: Colors.textMuted,
    flexShrink: 1,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryDark,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 6,
  },
  callButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

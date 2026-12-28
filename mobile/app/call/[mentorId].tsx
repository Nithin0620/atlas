import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../constants/theme';
import { useVoiceStore, VisualCompanionItem } from '../../stores/useVoiceStore';
import { useMentorStore } from '../../stores/useMentorStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { AudioVisualizerOrb } from '../../components/AudioVisualizerOrb';
import { VisualCompanionFeed } from '../../components/VisualCompanionFeed';
import { PostCallDebriefModal } from '../../components/PostCallDebriefModal';
import { recordSession } from '../../lib/api';
import { ISessionTurn } from '@atlas/types';
import {
  ArrowLeft,
  Footprints,
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide-react-native';

export default function CallScreen() {
  const { mentorId } = useLocalSearchParams<{ mentorId: string }>();
  const router = useRouter();
  const { mentors } = useMentorStore();
  const { updateUserStats } = useAuthStore();
  const {
    status,
    isMuted,
    isVolumeOff,
    isWalkMode,
    isInterrupted,
    durationSeconds,
    transcript,
    companionFeed,
    setStatus,
    setMuted,
    setVolumeOff,
    setWalkMode,
    setIsInterrupted,
    setDurationSeconds,
    addTranscriptTurn,
    addCompanionItem,
    resetCall,
  } = useVoiceStore();

  const [showDebrief, setShowDebrief] = useState(false);
  const [sessionTakeaways, setSessionTakeaways] = useState<string[]>([]);
  const [sessionSummary, setSessionSummary] = useState<string>('');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const simulationStepRef = useRef<number>(0);
  const simulationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const mentor = useMemo(() => {
    return mentors.find((m) => m._id === mentorId) || mentors[0] || null;
  }, [mentorId, mentors]);

  // Voice Session lifecycle
  useEffect(() => {
    setStatus('connecting');

    const connectTimeout = setTimeout(() => {
      setStatus('speaking');

      // Initial opening turn
      const openingTurn: ISessionTurn = {
        role: 'assistant',
        content: `Greetings! I am ${mentor?.name || 'your mentor'}. What shall we explore together today in ${mentor?.subject || 'our session'}?`,
        timestamp: Date.now(),
      };
      addTranscriptTurn(openingTurn);
    }, 1200);

    // Call duration timer
    timerRef.current = setInterval(() => {
      setDurationSeconds((prev) => prev + 1);
    }, 1000);

    // Dynamic conversation & companion streamer
    simulationTimerRef.current = setInterval(() => {
      simulationStepRef.current += 1;
      const step = simulationStepRef.current;

      if (step === 2) {
        setStatus('listening');
        const userTurn: ISessionTurn = {
          role: 'user',
          content: 'Can you give me an intuitive mental model and a formula for this concept?',
          timestamp: Date.now(),
        };
        addTranscriptTurn(userTurn);
      } else if (step === 4) {
        setStatus('speaking');
        const aiTurn: ISessionTurn = {
          role: 'assistant',
          content: 'Certainly. Consider a wave propagating through space. Here is the mathematical formulation and fundamental intuition.',
          timestamp: Date.now(),
        };
        addTranscriptTurn(aiTurn);

        // Stream companion item
        const formulaItem: VisualCompanionItem = {
          id: `comp_${Date.now()}`,
          type: 'formula',
          content: '\\psi(x, t) = A \\cdot \\exp(i(kx - \\omega t))',
          timestamp: Date.now(),
        };
        addCompanionItem(formulaItem);
      } else if (step === 7) {
        const codeItem: VisualCompanionItem = {
          id: `comp_${Date.now()}`,
          type: 'code',
          language: 'python',
          content: '# Simulating phase interference\nimport numpy as np\ndef wave(x, t, k=1.0, w=2.0):\n    return np.exp(1j * (k*x - w*t))',
          timestamp: Date.now(),
        };
        addCompanionItem(codeItem);
      } else if (step === 10) {
        const conceptItem: VisualCompanionItem = {
          id: `comp_${Date.now()}`,
          type: 'concept',
          content: 'Principle of Linear Superposition: When two waves overlap, the resultant disturbance is the sum of individual amplitudes.',
          timestamp: Date.now(),
        };
        addCompanionItem(conceptItem);
      }
    }, 4500);

    return () => {
      clearTimeout(connectTimeout);
      if (timerRef.current) clearInterval(timerRef.current);
      if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
    };
  }, [mentor, setStatus, setDurationSeconds, addTranscriptTurn, addCompanionItem]);

  // Barge-in trigger
  const handleBargeIn = () => {
    setIsInterrupted(true);
    setStatus('listening');
    setTimeout(() => {
      setIsInterrupted(false);
      setStatus('speaking');
    }, 2500);
  };

  const handleEndCall = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);

    const takeaways = [
      `Mastered foundational concepts in ${mentor?.subject || 'the chosen domain'}.`,
      'Interactively examined wave equations and linear superposition.',
      'Validated understanding through Socratic questioning and sub-150ms barge-in interruptions.',
    ];
    const summary = `Engaging voice session with ${mentor?.name || 'AI Mentor'}. Explored key principles of ${mentor?.topic || 'the topic'} and clarified intuitive mental models.`;

    setSessionTakeaways(takeaways);
    setSessionSummary(summary);

    // Record session
    await recordSession({
      userId: 'user_default_01',
      mentorId: mentor || undefined,
      durationSeconds: Math.max(durationSeconds, 12),
      summary,
      keyTakeaways: takeaways,
      transcript,
      status: 'completed',
    });

    // Update study minutes
    updateUserStats(Math.ceil(durationSeconds / 60));

    setShowDebrief(true);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const secs = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            resetCall();
            router.back();
          }}
        >
          <ArrowLeft size={20} color={Colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.mentorName} numberOfLines={1}>
            {mentor?.name || 'AI Mentor'}
          </Text>
          <Text style={styles.timerText}>{formatTimer(durationSeconds)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.walkModeToggle, isWalkMode && styles.walkModeToggleActive]}
          onPress={() => setWalkMode(!isWalkMode)}
        >
          <Footprints
            size={16}
            color={isWalkMode ? Colors.primary : Colors.textMuted}
          />
          <Text
            style={[styles.walkModeText, isWalkMode && styles.walkModeTextActive]}
          >
            {isWalkMode ? 'Walk' : 'Visual'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Body */}
      {isWalkMode ? (
        /* Walk Mode: Pure Audio First hands-free UI */
        <View style={styles.walkModeContent}>
          <AudioVisualizerOrb
            status={status}
            isWalkMode={true}
            isInterrupted={isInterrupted}
          />

          <View style={styles.walkModeBanner}>
            <Footprints size={18} color={Colors.primary} />
            <Text style={styles.walkModeBannerText}>
              Walk Mode Active • Headphones Optimized • Background Audio
            </Text>
          </View>
        </View>
      ) : (
        /* Visual Companion Mode: Split view with live feed */
        <View style={styles.visualModeContent}>
          <View style={styles.orbCompactContainer}>
            <AudioVisualizerOrb
              status={status}
              isWalkMode={false}
              isInterrupted={isInterrupted}
            />
          </View>

          <View style={styles.feedWrapper}>
            <VisualCompanionFeed items={companionFeed} />
          </View>
        </View>
      )}

      {/* In-Call Controls Bar */}
      <View style={styles.controlsBar}>
        {/* Mute Mic */}
        <TouchableOpacity
          style={[styles.controlBtn, isMuted && styles.controlBtnMuted]}
          onPress={() => setMuted(!isMuted)}
        >
          {isMuted ? (
            <MicOff size={22} color="#FFFFFF" />
          ) : (
            <Mic size={22} color={Colors.text} />
          )}
        </TouchableOpacity>

        {/* Barge-in Tap trigger */}
        <TouchableOpacity style={styles.bargeInBtn} onPress={handleBargeIn}>
          <Sparkles size={16} color={Colors.primary} />
          <Text style={styles.bargeInText}>Tap to Speak</Text>
        </TouchableOpacity>

        {/* Volume / Speaker Toggle */}
        <TouchableOpacity
          style={[styles.controlBtn, isVolumeOff && styles.controlBtnMuted]}
          onPress={() => setVolumeOff(!isVolumeOff)}
        >
          {isVolumeOff ? (
            <VolumeX size={22} color="#FFFFFF" />
          ) : (
            <Volume2 size={22} color={Colors.text} />
          )}
        </TouchableOpacity>

        {/* End Call Button */}
        <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall}>
          <PhoneOff size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Post Call Debrief Sheet */}
      <PostCallDebriefModal
        visible={showDebrief}
        durationSeconds={durationSeconds}
        mentor={mentor}
        transcript={transcript}
        summary={sessionSummary}
        keyTakeaways={sessionTakeaways}
        onClose={() => {
          setShowDebrief(false);
          resetCall();
          router.replace('/(tabs)/history');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: Colors.card,
  },
  headerCenter: {
    alignItems: 'center',
  },
  mentorName: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  timerText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '700',
    marginTop: 2,
  },
  walkModeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  walkModeToggleActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: Colors.primary,
  },
  walkModeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  walkModeTextActive: {
    color: Colors.primary,
  },
  walkModeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  walkModeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 30,
  },
  walkModeBannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  visualModeContent: {
    flex: 1,
  },
  orbCompactContainer: {
    maxHeight: 220,
    justifyContent: 'center',
  },
  feedWrapper: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#070B12',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  controlBtnMuted: {
    backgroundColor: Colors.rose,
    borderColor: Colors.rose,
  },
  bargeInBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    height: 48,
    borderRadius: 24,
    gap: 6,
  },
  bargeInText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  endCallBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.rose,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.rose,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
});

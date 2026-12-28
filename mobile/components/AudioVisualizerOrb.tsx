import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Animated, Easing } from 'react-native';
import { Colors } from '../constants/theme';
import { MobileCallStatus } from '../stores/useVoiceStore';
import { Footprints, Mic, Radio, Sparkles } from 'lucide-react-native';

interface AudioVisualizerOrbProps {
  status: MobileCallStatus;
  isWalkMode?: boolean;
  isInterrupted?: boolean;
  volumeLevel?: number;
}

const BAR_COUNT = 16;

export function AudioVisualizerOrb({
  status,
  isWalkMode = false,
  isInterrupted = false,
}: AudioVisualizerOrbProps) {
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const [barHeights] = useState(() =>
    Array.from({ length: BAR_COUNT }, () => new Animated.Value(6))
  );

  useEffect(() => {
    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.95,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  useEffect(() => {
    // Equalizer bars animation when active
    let interval: ReturnType<typeof setInterval> | null = null;

    if (status === 'speaking' || status === 'listening') {
      interval = setInterval(() => {
        barHeights.forEach((bar) => {
          const randHeight =
            status === 'speaking'
              ? Math.floor(Math.random() * 32) + 8
              : Math.floor(Math.random() * 20) + 4;

          Animated.timing(bar, {
            toValue: randHeight,
            duration: 120,
            useNativeDriver: false,
          }).start();
        });
      }, 120);
    } else {
      barHeights.forEach((bar) => {
        Animated.timing(bar, {
          toValue: 6,
          duration: 200,
          useNativeDriver: false,
        }).start();
      });
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, barHeights]);

  const getStatusText = () => {
    if (isInterrupted) return 'INTERRUPTED • LISTENING TO YOU';
    if (isWalkMode) return 'WALK MODE • HANDS-FREE AUDIO';
    switch (status) {
      case 'speaking':
        return 'MENTOR SPEAKING...';
      case 'listening':
        return 'LISTENING TO YOU...';
      case 'connecting':
        return 'CONNECTING WEBRTC...';
      case 'connected':
        return 'LIVE DUPLEX AUDIO';
      default:
        return 'IDLE';
    }
  };

  const getOrbColor = () => {
    if (isInterrupted) return '#F59E0B'; // Amber
    if (status === 'speaking') return Colors.primary;
    if (status === 'listening') return Colors.emerald;
    return '#0284C7';
  };

  return (
    <View style={styles.container}>
      {/* Outer Pulse Glow Ring */}
      <Animated.View
        style={[
          styles.glowRing,
          {
            borderColor: getOrbColor(),
            transform: [{ scale: pulseAnim }],
            opacity: status === 'speaking' || status === 'listening' ? 0.6 : 0.2,
          },
        ]}
      />

      {/* Main Center Orb */}
      <View style={[styles.mainOrb, { shadowColor: getOrbColor() }]}>
        {isWalkMode ? (
          <Footprints color="#FFFFFF" size={42} />
        ) : status === 'listening' ? (
          <Mic color="#FFFFFF" size={40} />
        ) : (
          <Sparkles color="#FFFFFF" size={40} />
        )}
      </View>

      {/* Audio Waveform Equalizer Bars */}
      <View style={styles.equalizerContainer}>
        {barHeights.map((barAnim, index) => (
          <Animated.View
            key={index}
            style={[
              styles.equalizerBar,
              {
                height: barAnim,
                backgroundColor:
                  status === 'speaking'
                    ? Colors.primary
                    : status === 'listening'
                    ? Colors.emerald
                    : Colors.borderLight,
              },
            ]}
          />
        ))}
      </View>

      {/* Subtitle Status Pill */}
      <View
        style={[
          styles.statusPill,
          isInterrupted && styles.statusPillInterrupted,
          status === 'listening' && styles.statusPillListening,
        ]}
      >
        <Radio
          size={12}
          color={
            isInterrupted
              ? Colors.amber
              : status === 'listening'
              ? Colors.emerald
              : Colors.primary
          }
        />
        <Text
          style={[
            styles.statusPillText,
            isInterrupted && { color: Colors.amber },
            status === 'listening' && { color: Colors.emerald },
          ]}
        >
          {getStatusText()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
  },
  glowRing: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 2,
  },
  mainOrb: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#0F2344',
    borderWidth: 2,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 8,
  },
  equalizerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    gap: 4,
    marginTop: 24,
  },
  equalizerBar: {
    width: 4,
    borderRadius: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    marginTop: 16,
  },
  statusPillListening: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusPillInterrupted: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
});

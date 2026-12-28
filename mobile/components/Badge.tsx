import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors } from '../constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'emerald' | 'amber' | 'purple' | 'rose' | 'slate';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export function Badge({ label, variant = 'slate', size = 'sm', style }: BadgeProps) {
  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: 'rgba(56, 189, 248, 0.15)', text: Colors.primary, border: 'rgba(56, 189, 248, 0.3)' };
      case 'secondary':
        return { bg: 'rgba(129, 140, 248, 0.15)', text: Colors.secondary, border: 'rgba(129, 140, 248, 0.3)' };
      case 'emerald':
        return { bg: 'rgba(16, 185, 129, 0.15)', text: Colors.emerald, border: 'rgba(16, 185, 129, 0.3)' };
      case 'amber':
        return { bg: 'rgba(245, 158, 11, 0.15)', text: Colors.amber, border: 'rgba(245, 158, 11, 0.3)' };
      case 'purple':
        return { bg: 'rgba(168, 85, 247, 0.15)', text: Colors.purple, border: 'rgba(168, 85, 247, 0.3)' };
      case 'rose':
        return { bg: 'rgba(239, 68, 68, 0.15)', text: Colors.rose, border: 'rgba(239, 68, 68, 0.3)' };
      case 'slate':
      default:
        return { bg: '#1E293B', text: Colors.textSecondary, border: '#334155' };
    }
  };

  const colors = getColors();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.bg, borderColor: colors.border },
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: colors.text },
          size === 'sm' ? styles.textSm : styles.textMd,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 12,
  },
});

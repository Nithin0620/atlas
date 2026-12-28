import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { VisualCompanionItem } from '../stores/useVoiceStore';
import { Colors } from '../constants/theme';
import { Code2, FunctionSquare, Lightbulb, ListChecks, HelpCircle } from 'lucide-react-native';

interface VisualCompanionFeedProps {
  items: VisualCompanionItem[];
}

export function VisualCompanionFeed({ items }: VisualCompanionFeedProps) {
  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Lightbulb size={24} color={Colors.textMuted} />
        <Text style={styles.emptyTitle}>Visual Companion Feed</Text>
        <Text style={styles.emptyText}>
          Formulas, code snippets, and diagrams generated during the conversation will appear here in real time.
        </Text>
      </View>
    );
  }

  const renderIcon = (type: VisualCompanionItem['type']) => {
    switch (type) {
      case 'formula':
        return <FunctionSquare size={16} color={Colors.primary} />;
      case 'code':
        return <Code2 size={16} color={Colors.emerald} />;
      case 'concept':
        return <Lightbulb size={16} color={Colors.amber} />;
      case 'quiz':
        return <HelpCircle size={16} color={Colors.purple} />;
      case 'bullet':
      default:
        return <ListChecks size={16} color={Colors.secondary} />;
    }
  };

  const getBorderColor = (type: VisualCompanionItem['type']) => {
    switch (type) {
      case 'formula':
        return 'rgba(56, 189, 248, 0.3)';
      case 'code':
        return 'rgba(16, 185, 129, 0.3)';
      case 'concept':
        return 'rgba(245, 158, 11, 0.3)';
      case 'quiz':
        return 'rgba(168, 85, 247, 0.3)';
      default:
        return Colors.border;
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.feedHeader}>
        <Text style={styles.feedTitle}>LIVE COMPANION FEED</Text>
        <Text style={styles.itemCount}>{items.length} items</Text>
      </View>

      {items.map((item) => (
        <View
          key={item.id}
          style={[styles.card, { borderColor: getBorderColor(item.type) }]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.typeBadge}>
              {renderIcon(item.type)}
              <Text style={styles.typeText}>{item.type.toUpperCase()}</Text>
            </View>
            {item.language && (
              <Text style={styles.langText}>{item.language}</Text>
            )}
          </View>

          {item.type === 'code' ? (
            <View style={styles.codeBlock}>
              <Text style={styles.codeText}>{item.content}</Text>
            </View>
          ) : item.type === 'formula' ? (
            <View style={styles.formulaBlock}>
              <Text style={styles.formulaText}>{item.content}</Text>
            </View>
          ) : (
            <Text style={styles.textContent}>{item.content}</Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  feedTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  itemCount: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(19, 29, 49, 0.4)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    margin: 16,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  langText: {
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  textContent: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 20,
  },
  codeBlock: {
    backgroundColor: '#050B14',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#38BDF8',
    lineHeight: 18,
  },
  formulaBlock: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  formulaText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    fontFamily: 'monospace',
  },
});

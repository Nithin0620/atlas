import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { Header } from '../../components/Header';
import { MentorCard } from '../../components/MentorCard';
import { CreateMentorModal } from '../../components/CreateMentorModal';
import { useMentorStore } from '../../stores/useMentorStore';
import { IMentor } from '@atlas/types';
import { Plus, Search, Sparkles, X } from 'lucide-react-native';
import { createMentor, deleteMentor as deleteMentorApi } from '../../lib/api';

const SUBJECTS = [
  'All',
  'Philosophy',
  'Physics',
  'Computer Science',
  'Mathematics',
  'Languages',
  'System Design',
  'Economics',
];

export default function MentorsScreen() {
  const { mentors, addMentor, deleteMentor } = useMentorStore();
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredMentors = useMemo(() => {
    return mentors.filter((m) => {
      const matchSubject =
        selectedSubject === 'All' ||
        m.subject.toLowerCase() === selectedSubject.toLowerCase();

      const query = searchQuery.toLowerCase().trim();
      const matchQuery =
        !query ||
        m.name.toLowerCase().includes(query) ||
        m.topic.toLowerCase().includes(query) ||
        m.subject.toLowerCase().includes(query);

      return matchSubject && matchQuery;
    });
  }, [mentors, selectedSubject, searchQuery]);

  const handleSaveMentor = async (mentorData: Partial<IMentor>) => {
    try {
      const created = await createMentor(mentorData);
      addMentor(created);
      Alert.alert('Mentor Created!', `${created.name} is now ready for live voice calls.`);
    } catch {
      Alert.alert('Error', 'Failed to create mentor.');
    }
  };

  const handleLongPressMentor = (mentor: IMentor) => {
    Alert.alert(
      mentor.name,
      `${mentor.subject} • ${mentor.topic}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Mentor',
          style: 'destructive',
          onPress: async () => {
            if (mentor._id) {
              await deleteMentorApi(mentor._id);
              deleteMentor(mentor._id);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Mentor Studio" subtitle="Personalized Socratic AI Guides" />

      <View style={styles.container}>
        {/* Search & Create Mentor Header */}
        <View style={styles.topControlRow}>
          <View style={styles.searchBar}>
            <Search size={16} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search topics, names, subjects..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => setShowCreateModal(true)}
          >
            <Plus size={18} color="#FFFFFF" />
            <Text style={styles.createBtnText}>Create</Text>
          </TouchableOpacity>
        </View>

        {/* Subjects Horizontal Filter */}
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={SUBJECTS}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.subjectList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.subjectPill,
                selectedSubject === item && styles.subjectPillActive,
              ]}
              onPress={() => setSelectedSubject(item)}
            >
              <Text
                style={[
                  styles.subjectText,
                  selectedSubject === item && styles.subjectTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Mentors Cards List */}
        <FlatList
          data={filteredMentors}
          keyExtractor={(item) => item._id || item.name}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Sparkles size={32} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No mentors found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search or create a custom AI mentor with your own prompts!
              </Text>
              <TouchableOpacity
                style={styles.emptyCreateBtn}
                onPress={() => setShowCreateModal(true)}
              >
                <Plus size={16} color="#FFFFFF" />
                <Text style={styles.emptyCreateText}>Build Custom Mentor</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <MentorCard
              mentor={item}
              onLongPress={() => handleLongPressMentor(item)}
            />
          )}
        />
      </View>

      {/* Create Mentor Sheet */}
      <CreateMentorModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSave={handleSaveMentor}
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
  topControlRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    gap: 8,
    height: 44,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryDark,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 4,
    height: 44,
  },
  createBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  subjectList: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  subjectPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
    height: 34,
    justifyContent: 'center',
  },
  subjectPillActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderColor: Colors.primary,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  subjectTextActive: {
    color: Colors.primary,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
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
    marginBottom: 16,
  },
  emptyCreateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryDark,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  emptyCreateText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});

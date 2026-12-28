import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { IMentor, MentorDifficulty, MentorTeachingStyle } from '@atlas/types';
import { Colors } from '../constants/theme';
import { X, Sparkles, Wand2 } from 'lucide-react-native';

interface CreateMentorModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (mentor: Partial<IMentor>) => void;
}

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Philosophy',
  'Languages',
  'System Design',
  'Economics',
  'History',
  'Biology',
];

const DIFFICULTY_OPTIONS: { label: string; value: MentorDifficulty }[] = [
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
];

const STYLE_OPTIONS: { label: string; value: MentorTeachingStyle }[] = [
  { label: 'Socratic', value: 'socratic' },
  { label: 'Direct', value: 'direct' },
  { label: 'Storyteller', value: 'storyteller' },
  { label: 'Coach', value: 'coach' },
];

const VOICE_OPTIONS = [
  { name: 'Deep & Reflective (Cartesia)', id: '21m00Tcm4TlvDq8ikWAM', provider: 'cartesia' },
  { name: 'Energetic Brooklyn (11Labs)', id: 'AZnzlk1XvdvUeBnXmlld', provider: '11labs' },
  { name: 'British Academic (Cartesia)', id: 'EXAVITQu4vr4xnSDxMaL', provider: 'cartesia' },
  { name: 'Methodical Scholar (Deepgram)', id: 'ErXwobaYiN019PkySvjV', provider: 'deepgram' },
  { name: 'Calm Stoic (11Labs)', id: 'TX3LPaxmHKxFdv7VOQHJ', provider: '11labs' },
];

export function CreateMentorModal({ visible, onClose, onSave }: CreateMentorModalProps) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<MentorDifficulty>('intermediate');
  const [teachingStyle, setTeachingStyle] = useState<MentorTeachingStyle>('socratic');
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0]);
  const [systemPrompt, setSystemPrompt] = useState('');

  const handleAutoGeneratePrompt = () => {
    if (!name || !subject) {
      Alert.alert('Details Needed', 'Please enter a Mentor Name and Subject first.');
      return;
    }
    const generated = `You are ${name}, a world-class AI mentor specialized in ${subject} (${topic || 'Core Foundations'}). Your teaching style is ${teachingStyle}. Ask probing questions, offer intuitive mental models, and adapt difficulty for an ${difficulty} learner. Never lecture passively; maintain an active voice dialogue.`;
    setSystemPrompt(generated);
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter a name for your mentor.');
      return;
    }
    if (!topic.trim()) {
      Alert.alert('Topic Required', 'Please provide a topic or focus area.');
      return;
    }

    onSave({
      name: name.trim(),
      subject,
      topic: topic.trim(),
      difficulty,
      teachingStyle,
      voiceName: selectedVoice.name,
      voiceId: selectedVoice.id,
      voiceProvider: selectedVoice.provider,
      systemPrompt: systemPrompt.trim() || `You are ${name}, an expert AI tutor in ${subject}.`,
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
    });

    // Reset fields
    setName('');
    setTopic('');
    setSystemPrompt('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Sparkles size={20} color={Colors.primary} />
              <Text style={styles.sheetTitle}>Create AI Mentor</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.scrollContent}>
            {/* Name */}
            <View style={styles.field}>
              <Text style={styles.label}>Mentor Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Richard Feynman, Ada Lovelace"
                placeholderTextColor={Colors.textMuted}
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Subject */}
            <View style={styles.field}>
              <Text style={styles.label}>Subject Domain</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillRow}>
                {SUBJECT_OPTIONS.map((sub) => (
                  <TouchableOpacity
                    key={sub}
                    style={[styles.pill, subject === sub && styles.pillActive]}
                    onPress={() => setSubject(sub)}
                  >
                    <Text style={[styles.pillText, subject === sub && styles.pillTextActive]}>
                      {sub}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Topic */}
            <View style={styles.field}>
              <Text style={styles.label}>Specialization Topic *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Quantum Electrodynamics, Graph Theory"
                placeholderTextColor={Colors.textMuted}
                value={topic}
                onChangeText={setTopic}
              />
            </View>

            {/* Difficulty */}
            <View style={styles.field}>
              <Text style={styles.label}>Target Difficulty</Text>
              <View style={styles.rowButtons}>
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.segmentBtn, difficulty === opt.value && styles.segmentBtnActive]}
                    onPress={() => setDifficulty(opt.value)}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        difficulty === opt.value && styles.segmentTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Teaching Style */}
            <View style={styles.field}>
              <Text style={styles.label}>Teaching Style</Text>
              <View style={styles.rowButtons}>
                {STYLE_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.segmentBtn,
                      teachingStyle === opt.value && styles.segmentBtnActive,
                    ]}
                    onPress={() => setTeachingStyle(opt.value)}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        teachingStyle === opt.value && styles.segmentTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Voice Profile */}
            <View style={styles.field}>
              <Text style={styles.label}>Voice Profile</Text>
              <View style={styles.voiceList}>
                {VOICE_OPTIONS.map((v) => (
                  <TouchableOpacity
                    key={v.id}
                    style={[
                      styles.voiceItem,
                      selectedVoice.id === v.id && styles.voiceItemActive,
                    ]}
                    onPress={() => setSelectedVoice(v)}
                  >
                    <Text
                      style={[
                        styles.voiceItemText,
                        selectedVoice.id === v.id && styles.voiceItemTextActive,
                      ]}
                    >
                      {v.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* System Prompt */}
            <View style={styles.field}>
              <View style={styles.labelWithAction}>
                <Text style={styles.label}>Custom System Prompt</Text>
                <TouchableOpacity
                  style={styles.autoPromptBtn}
                  onPress={handleAutoGeneratePrompt}
                >
                  <Wand2 size={12} color={Colors.primary} />
                  <Text style={styles.autoPromptText}>Auto Generate</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={4}
                placeholder="Describe how the AI should converse, question, and guide you..."
                placeholderTextColor={Colors.textMuted}
                value={systemPrompt}
                onChangeText={setSystemPrompt}
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Create Mentor</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.modalBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    maxHeight: '90%',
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingVertical: 16,
    paddingBottom: 24,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  labelWithAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  autoPromptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
  },
  autoPromptText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.text,
    fontSize: 14,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  pillRow: {
    flexDirection: 'row',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
  },
  pillActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    borderColor: Colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: Colors.primary,
  },
  rowButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  segmentBtnActive: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primary,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  voiceList: {
    gap: 6,
  },
  voiceItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  voiceItemActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  voiceItemText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  voiceItemTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

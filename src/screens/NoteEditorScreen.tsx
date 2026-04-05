import React, {
  useState, useEffect, useLayoutEffect, useCallback,
  useContext, useRef,
} from 'react';
import {
  View, TextInput, TouchableOpacity, Text, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Markdown from 'react-native-markdown-display';
import Icon from 'react-native-vector-icons/Feather';
import { NotesContext } from '../store/NotesContext';
import { wordCount } from '../utils/markdown';
import type { RootStackParamList } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'NoteEditor'>;

export function NoteEditorScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { createNote, updateNote, getNote } = useContext(NotesContext);

  const noteId = route.params?.noteId;
  const existing = noteId ? getNote(noteId) : null;

  const [content, setContent] = useState(existing?.content ?? '');
  const [tagsInput, setTagsInput] = useState(existing?.tags.join(', ') ?? '');
  const [isPreview, setIsPreview] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const savedRef = useRef(false);

  const parseTags = (raw: string): string[] =>
    raw
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

  const save = useCallback(() => {
    if (!isDirty && noteId) return;
    const tags = parseTags(tagsInput);
    if (noteId) {
      updateNote(noteId, { content, tags });
    } else {
      createNote({ content, tags });
    }
    savedRef.current = true;
    setIsDirty(false);
  }, [content, tagsInput, noteId, isDirty, createNote, updateNote]);

  // Auto-save on unmount / navigate away
  useEffect(() => {
    return () => {
      if (isDirty && !savedRef.current) {
        const tags = parseTags(tagsInput);
        if (noteId) {
          updateNote(noteId, { content, tags });
        } else if (content.trim()) {
          createNote({ content, tags });
        }
      }
    };
  }, [content, tagsInput, isDirty, noteId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={headerStyles.row}>
          <TouchableOpacity onPress={() => setIsPreview(p => !p)} style={headerStyles.btn}>
            <Icon name={isPreview ? 'edit-2' : 'eye'} size={18} color="#4CAF50" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { save(); navigation.goBack(); }} style={headerStyles.btn}>
            <Icon name="check" size={18} color="#4CAF50" />
          </TouchableOpacity>
        </View>
      ),
      title: noteId ? 'Edit Note' : 'New Note',
    });
  }, [navigation, isPreview, save, noteId]);

  const words = wordCount(content);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        keyboardVerticalOffset={88}>
        {/* Tag input */}
        <View style={styles.tagRow}>
          <Icon name="tag" size={13} color="#3a4258" />
          <TextInput
            style={styles.tagInput}
            value={tagsInput}
            onChangeText={v => { setTagsInput(v); setIsDirty(true); }}
            placeholder="Tags (comma-separated)"
            placeholderTextColor="#2a3040"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
          />
        </View>

        {/* Editor / Preview toggle */}
        {isPreview ? (
          <ScrollView style={styles.previewScroll} contentContainerStyle={styles.previewContent}>
            <Markdown style={markdownStyles}>
              {content || '_Nothing to preview_'}
            </Markdown>
          </ScrollView>
        ) : (
          <TextInput
            style={styles.editor}
            value={content}
            onChangeText={v => { setContent(v); setIsDirty(true); }}
            placeholder="Start writing…"
            placeholderTextColor="#2a3040"
            multiline
            textAlignVertical="top"
            autoCorrect
            autoCapitalize="sentences"
            scrollEnabled
          />
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.wordCount}>{words} word{words !== 1 ? 's' : ''}</Text>
          {isDirty && <Text style={styles.unsaved}>● Unsaved</Text>}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const headerStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  btn: { padding: 6 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f1117' },
  flex: { flex: 1 },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1e2a',
  },
  tagInput: {
    flex: 1,
    color: '#4CAF50',
    fontSize: 13,
    padding: 0,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  editor: {
    flex: 1,
    color: '#d0d4e0',
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    padding: 16,
    textAlignVertical: 'top',
  },
  previewScroll: { flex: 1 },
  previewContent: { padding: 16, paddingBottom: 40 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#1a1e2a',
  },
  wordCount: { color: '#2a3448', fontSize: 11, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  unsaved: { color: '#4a5268', fontSize: 11 },
});

const markdownStyles = {
  body: { color: '#d0d4e0', fontSize: 15, lineHeight: 24, backgroundColor: 'transparent' },
  heading1: { color: '#e8eaf0', fontSize: 22, fontWeight: '800' as const, marginBottom: 8 },
  heading2: { color: '#e0e4f0', fontSize: 18, fontWeight: '700' as const, marginBottom: 6 },
  heading3: { color: '#d8dcec', fontSize: 16, fontWeight: '600' as const },
  code_inline: {
    color: '#4CAF50',
    backgroundColor: '#1a2020',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    borderRadius: 4,
    paddingHorizontal: 4,
  },
  fence: {
    backgroundColor: '#141a14',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e2a1e',
  },
  code_block: {
    color: '#a8d8a8',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    lineHeight: 20,
  },
  blockquote: {
    backgroundColor: '#141620',
    borderLeftColor: '#4CAF50',
    borderLeftWidth: 3,
    paddingLeft: 12,
    marginLeft: 0,
    borderRadius: 4,
  },
  link: { color: '#4CAF50' },
  bullet_list_icon: { color: '#4CAF50' },
  strong: { color: '#e8eaf0' },
  em: { color: '#c0c8d8' },
  hr: { backgroundColor: '#1e2430', height: 1 },
};

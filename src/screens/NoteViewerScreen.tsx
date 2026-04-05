import React, { useContext, useLayoutEffect } from 'react';
import {
  ScrollView, View, Text, TouchableOpacity, StyleSheet, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Markdown from 'react-native-markdown-display';
import Icon from 'react-native-vector-icons/Feather';
import { NotesContext } from '../store/NotesContext';
import { formatAbsolute, formatRelative } from '../utils/date';
import { wordCount } from '../utils/markdown';
import type { RootStackParamList } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'NoteViewer'>;

export function NoteViewerScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { getNote, deleteNote, togglePin } = useContext(NotesContext);

  const note = getNote(route.params.noteId);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={hStyles.row}>
          <TouchableOpacity
            onPress={() => note && togglePin(note.id)}
            style={hStyles.btn}>
            <Icon
              name="bookmark"
              size={18}
              color={note?.pinned ? '#4CAF50' : '#4a5268'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('NoteEditor', { noteId: route.params.noteId })}
            style={hStyles.btn}>
            <Icon name="edit-2" size={18} color="#4CAF50" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              Alert.alert('Delete Note', 'This cannot be undone.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    if (note) deleteNote(note.id);
                    navigation.goBack();
                  },
                },
              ])
            }
            style={hStyles.btn}>
            <Icon name="trash-2" size={18} color="#5a2a2a" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, note, route.params.noteId, togglePin, deleteNote]);

  if (!note) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.missing}>Note not found.</Text>
      </SafeAreaView>
    );
  }

  const words = wordCount(note.content);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Meta */}
        <View style={styles.meta}>
          <Text style={styles.metaText}>
            Updated {formatRelative(note.updatedAt)}
          </Text>
          <Text style={styles.metaText}>·</Text>
          <Text style={styles.metaText}>{words} words</Text>
        </View>

        {/* Tags */}
        {note.tags.length > 0 && (
          <View style={styles.tags}>
            {note.tags.map(tag => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Content */}
        <Markdown style={markdownStyles}>
          {note.content || '_Empty note_'}
        </Markdown>

        {/* Created */}
        <Text style={styles.createdAt}>
          Created {formatAbsolute(note.createdAt)}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const hStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
  btn: { padding: 6 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f1117' },
  content: { padding: 20, paddingBottom: 60 },
  missing: { color: '#4a5268', textAlign: 'center', marginTop: 60, fontSize: 15 },
  meta: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  metaText: {
    color: '#3a4258',
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  tag: {
    backgroundColor: 'rgba(76, 175, 80, 0.12)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.25)',
  },
  tagText: { color: '#4CAF50', fontSize: 12, fontWeight: '600' },
  createdAt: {
    color: '#252c3a',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 40,
    textAlign: 'center',
  },
});

const markdownStyles = {
  body: { color: '#d0d4e0', fontSize: 15, lineHeight: 26, backgroundColor: 'transparent' },
  heading1: { color: '#e8eaf0', fontSize: 24, fontWeight: '800' as const, marginBottom: 10, marginTop: 4 },
  heading2: { color: '#e0e4f0', fontSize: 20, fontWeight: '700' as const, marginBottom: 8, marginTop: 16 },
  heading3: { color: '#d8dcec', fontSize: 17, fontWeight: '600' as const, marginBottom: 6, marginTop: 12 },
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
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e2a1e',
    marginVertical: 10,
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
    paddingLeft: 14,
    marginLeft: 0,
    borderRadius: 4,
    paddingVertical: 6,
  },
  link: { color: '#4CAF50' },
  strong: { color: '#e8eaf0', fontWeight: '700' as const },
  em: { color: '#c0c8d8', fontStyle: 'italic' as const },
  hr: { backgroundColor: '#1e2430', height: 1, marginVertical: 16 },
  bullet_list_icon: { color: '#4CAF50' },
  ordered_list_icon: { color: '#4CAF50' },
  table: { borderWidth: 1, borderColor: '#1e2430', borderRadius: 6 },
  th: { backgroundColor: '#141820', padding: 8 },
  td: { padding: 8, borderTopWidth: 1, borderTopColor: '#1e2430' },
  tr: {},
};

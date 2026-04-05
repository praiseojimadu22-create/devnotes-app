import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import type { Note } from '../types';
import { formatRelative } from '../utils/date';
import { extractPreview } from '../utils/markdown';

interface Props {
  note: Note;
  onPress: () => void;
  onLongPress: () => void;
}

export function NoteCard({ note, onPress, onLongPress }: Props) {
  const preview = extractPreview(note.content, 100);
  const timestamp = formatRelative(note.updatedAt);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.75}>
      <View style={styles.cardHeader}>
        <Text style={styles.title} numberOfLines={1}>
          {note.title || 'Untitled'}
        </Text>
        {note.pinned && (
          <Icon name="bookmark" size={14} color="#4CAF50" style={styles.pinIcon} />
        )}
      </View>

      {preview.length > 0 && (
        <Text style={styles.preview} numberOfLines={2}>
          {preview}
        </Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.timestamp}>{timestamp}</Text>
        {note.tags.length > 0 && (
          <View style={styles.tags}>
            {note.tags.slice(0, 3).map(tag => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {note.tags.length > 3 && (
              <Text style={styles.moreTag}>+{note.tags.length - 3}</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#13171f',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e2430',
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  title: {
    color: '#e0e4f0',
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  pinIcon: { flexShrink: 0 },
  preview: {
    color: '#5a6278',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timestamp: {
    color: '#3a4258',
    fontSize: 11,
    fontFamily: 'Courier New',
  },
  tags: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  tag: {
    backgroundColor: 'rgba(76, 175, 80, 0.12)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.25)',
  },
  tagText: { color: '#4CAF50', fontSize: 10, fontWeight: '600' },
  moreTag: { color: '#3a4258', fontSize: 11 },
});

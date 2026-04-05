import React, { useCallback, useContext } from 'react';
import {
  View, FlatList, TouchableOpacity, StyleSheet,
  Alert, Text, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import { NoteCard } from '../components/NoteCard';
import { SearchBar } from '../components/SearchBar';
import { EmptyState } from '../components/EmptyState';
import { NotesContext } from '../store/NotesContext';
import type { RootStackParamList, Note } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function NotesListScreen() {
  const navigation = useNavigation<Nav>();
  const { filteredNotes, search, setSearch, deleteNote, togglePin } = useContext(NotesContext);

  const handleLongPress = useCallback((note: Note) => {
    Alert.alert(
      note.title || 'Untitled',
      undefined,
      [
        {
          text: note.pinned ? 'Unpin' : 'Pin',
          onPress: () => togglePin(note.id),
        },
        {
          text: 'Edit',
          onPress: () => navigation.navigate('NoteEditor', { noteId: note.id }),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            Alert.alert('Delete Note', 'This cannot be undone.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => deleteNote(note.id) },
            ]),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }, [navigation, togglePin, deleteNote]);

  const pinnedCount = filteredNotes.filter(n => n.pinned).length;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#0f1117" />

      <FlatList
        data={filteredNotes}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <SearchBar value={search} onChangeText={setSearch} />
            {pinnedCount > 0 && !search && (
              <Text style={styles.sectionLabel}>📌 Pinned</Text>
            )}
          </View>
        }
        ListEmptyComponent={<EmptyState isSearching={search.length > 0} />}
        renderItem={({ item, index }) => {
          const isPinnedSection = item.pinned;
          const prevItem = filteredNotes[index - 1];
          const showOtherLabel =
            !search &&
            pinnedCount > 0 &&
            !item.pinned &&
            (index === 0 || prevItem?.pinned);

          return (
            <>
              {showOtherLabel && (
                <Text style={styles.sectionLabel}>All Notes</Text>
              )}
              <NoteCard
                note={item}
                onPress={() => navigation.navigate('NoteViewer', { noteId: item.id })}
                onLongPress={() => handleLongPress(item)}
              />
            </>
          );
        }}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NoteEditor', {})}
        activeOpacity={0.85}>
        <Icon name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f1117' },
  list: { padding: 16, paddingBottom: 96, flexGrow: 1 },
  listHeader: { marginBottom: 12, gap: 14 },
  sectionLabel: {
    color: '#3a4258',
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});

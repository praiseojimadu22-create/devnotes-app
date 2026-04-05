import { useState, useCallback, useMemo, useEffect } from 'react';
import type { Note, NoteCreateInput, NoteUpdateInput } from '../types';
import {
  getAllNotes, saveNote, updateNote as storageUpdate,
  deleteNote as storageDelete, getNoteById,
} from '../storage/notes';
import { extractTitle } from '../utils/markdown';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState('');

  // Load on mount
  useEffect(() => {
    setNotes(getAllNotes());
  }, []);

  const filteredNotes = useMemo(() => {
    if (!search.trim()) return notes;
    const q = search.toLowerCase();
    return notes.filter(
      n =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some(t => t.toLowerCase().includes(q)),
    );
  }, [notes, search]);

  const createNote = useCallback(
    (input: Partial<NoteCreateInput> = {}): Note => {
      const note = saveNote({
        title: input.title ?? '',
        content: input.content ?? '',
        tags: input.tags ?? [],
        pinned: input.pinned ?? false,
      });
      setNotes(getAllNotes());
      return note;
    },
    [],
  );

  const updateNote = useCallback(
    (id: string, changes: NoteUpdateInput): Note => {
      // Auto-derive title from content if not explicitly set
      if (changes.content !== undefined && !changes.title) {
        changes.title = extractTitle(changes.content);
      }
      const updated = storageUpdate(id, changes);
      setNotes(getAllNotes());
      return updated;
    },
    [],
  );

  const deleteNote = useCallback((id: string): void => {
    storageDelete(id);
    setNotes(getAllNotes());
  }, []);

  const togglePin = useCallback((id: string): void => {
    const note = getNoteById(id);
    if (!note) return;
    storageUpdate(id, { pinned: !note.pinned });
    setNotes(getAllNotes());
  }, []);

  const getNote = useCallback((id: string): Note | null => {
    return getNoteById(id);
  }, []);

  return {
    notes,
    filteredNotes,
    search,
    setSearch,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    getNote,
  };
}

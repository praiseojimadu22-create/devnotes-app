import React, { createContext, type ReactNode } from 'react';
import { useNotes } from '../hooks/useNotes';
import type { Note, NoteCreateInput, NoteUpdateInput } from '../types';

interface NotesContextValue {
  notes: Note[];
  filteredNotes: Note[];
  search: string;
  setSearch: (s: string) => void;
  createNote: (input?: Partial<NoteCreateInput>) => Note;
  updateNote: (id: string, changes: NoteUpdateInput) => Note;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  getNote: (id: string) => Note | null;
}

export const NotesContext = createContext<NotesContextValue>({} as NotesContextValue);

export function NotesProvider({ children }: { children: ReactNode }) {
  const value = useNotes();
  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

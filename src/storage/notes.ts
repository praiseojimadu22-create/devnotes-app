import { MMKV } from 'react-native-mmkv';
import type { Note, NoteCreateInput, NoteUpdateInput } from '../types';

const storage = new MMKV({ id: 'devnotes-storage' });
const NOTES_KEY = 'notes_v1';
const INDEX_KEY = 'notes_index_v1'; // ordered list of ids

// ── Helpers ───────────────────────────────────────────────────────────────────

function readIndex(): string[] {
  const raw = storage.getString(INDEX_KEY);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

function writeIndex(ids: string[]): void {
  storage.set(INDEX_KEY, JSON.stringify(ids));
}

function readNote(id: string): Note | null {
  const raw = storage.getString(`${NOTES_KEY}:${id}`);
  return raw ? (JSON.parse(raw) as Note) : null;
}

function writeNote(note: Note): void {
  storage.set(`${NOTES_KEY}:${note.id}`, JSON.stringify(note));
}

function generateId(): string {
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function getAllNotes(): Note[] {
  const ids = readIndex();
  const notes: Note[] = [];
  for (const id of ids) {
    const note = readNote(id);
    if (note) notes.push(note);
  }
  // Sort: pinned first, then by updatedAt desc
  return notes.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

export function getNoteById(id: string): Note | null {
  return readNote(id);
}

export function saveNote(input: NoteCreateInput): Note {
  const now = Date.now();
  const note: Note = {
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    ...input,
  };
  writeNote(note);
  const ids = readIndex();
  writeIndex([note.id, ...ids]);
  return note;
}

export function updateNote(id: string, changes: NoteUpdateInput): Note {
  const existing = readNote(id);
  if (!existing) throw new Error(`Note not found: ${id}`);
  const updated: Note = {
    ...existing,
    ...changes,
    id,
    createdAt: existing.createdAt,
    updatedAt: Date.now(),
  };
  writeNote(updated);
  return updated;
}

export function deleteNote(id: string): void {
  storage.delete(`${NOTES_KEY}:${id}`);
  const ids = readIndex();
  writeIndex(ids.filter(i => i !== id));
}

export function clearAllNotes(): void {
  const ids = readIndex();
  for (const id of ids) {
    storage.delete(`${NOTES_KEY}:${id}`);
  }
  writeIndex([]);
}

// For testing — allows injecting a mock storage state
export function seedNotes(notes: Note[]): void {
  clearAllNotes();
  const ids: string[] = [];
  for (const note of notes) {
    writeNote(note);
    ids.push(note.id);
  }
  writeIndex(ids);
}

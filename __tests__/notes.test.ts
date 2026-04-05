import {
  getAllNotes,
  saveNote,
  updateNote,
  deleteNote,
  getNoteById,
  clearAllNotes,
  seedNotes,
} from '../src/storage/notes';
import type { Note } from '../src/types';
import { extractTitle, extractPreview, wordCount } from '../src/utils/markdown';
import { formatRelative } from '../src/utils/date';

// Mock react-native-mmkv
jest.mock('react-native-mmkv', () => {
  const store: Record<string, string> = {};
  return {
    MMKV: jest.fn().mockImplementation(() => ({
      getString: (key: string) => store[key] ?? undefined,
      set: (key: string, value: string) => { store[key] = value; },
      delete: (key: string) => { delete store[key]; },
    })),
  };
});

// ── Storage CRUD ──────────────────────────────────────────────────────────────

describe('saveNote', () => {
  beforeEach(() => clearAllNotes());

  test('creates a note with generated id and timestamps', () => {
    const before = Date.now();
    const note = saveNote({ title: 'Test', content: '# Hello', tags: [], pinned: false });
    const after = Date.now();

    expect(note.id).toMatch(/^note_/);
    expect(note.title).toBe('Test');
    expect(note.content).toBe('# Hello');
    expect(note.createdAt).toBeGreaterThanOrEqual(before);
    expect(note.createdAt).toBeLessThanOrEqual(after);
    expect(note.updatedAt).toBe(note.createdAt);
  });

  test('persists note retrievable by id', () => {
    const saved = saveNote({ title: 'Persist', content: 'body', tags: [], pinned: false });
    const retrieved = getNoteById(saved.id);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.title).toBe('Persist');
  });

  test('multiple notes are all retrievable', () => {
    saveNote({ title: 'A', content: '', tags: [], pinned: false });
    saveNote({ title: 'B', content: '', tags: [], pinned: false });
    saveNote({ title: 'C', content: '', tags: [], pinned: false });
    expect(getAllNotes()).toHaveLength(3);
  });
});

describe('updateNote', () => {
  beforeEach(() => clearAllNotes());

  test('updates fields and bumps updatedAt', async () => {
    const note = saveNote({ title: 'Old', content: 'old content', tags: [], pinned: false });
    await new Promise(r => setTimeout(r, 5));
    const updated = updateNote(note.id, { title: 'New', content: 'new content' });

    expect(updated.title).toBe('New');
    expect(updated.content).toBe('new content');
    expect(updated.createdAt).toBe(note.createdAt);
    expect(updated.updatedAt).toBeGreaterThan(note.updatedAt);
  });

  test('throws when note does not exist', () => {
    expect(() => updateNote('nonexistent', { title: 'x' })).toThrow('Note not found');
  });
});

describe('deleteNote', () => {
  beforeEach(() => clearAllNotes());

  test('removes note from storage', () => {
    const note = saveNote({ title: 'Del', content: '', tags: [], pinned: false });
    deleteNote(note.id);
    expect(getNoteById(note.id)).toBeNull();
    expect(getAllNotes()).toHaveLength(0);
  });

  test('does not affect other notes', () => {
    const a = saveNote({ title: 'A', content: '', tags: [], pinned: false });
    const b = saveNote({ title: 'B', content: '', tags: [], pinned: false });
    deleteNote(a.id);
    expect(getAllNotes()).toHaveLength(1);
    expect(getNoteById(b.id)).not.toBeNull();
  });
});

describe('getAllNotes sorting', () => {
  beforeEach(() => clearAllNotes());

  test('pinned notes appear before unpinned', () => {
    const now = Date.now();
    seedNotes([
      { id: '1', title: 'Unpinned', content: '', tags: [], pinned: false, createdAt: now, updatedAt: now },
      { id: '2', title: 'Pinned', content: '', tags: [], pinned: true, createdAt: now, updatedAt: now },
    ]);
    const notes = getAllNotes();
    expect(notes[0].pinned).toBe(true);
    expect(notes[1].pinned).toBe(false);
  });

  test('within same pin status, sorts by updatedAt desc', () => {
    const base = Date.now();
    seedNotes([
      { id: '1', title: 'Older', content: '', tags: [], pinned: false, createdAt: base, updatedAt: base },
      { id: '2', title: 'Newer', content: '', tags: [], pinned: false, createdAt: base, updatedAt: base + 1000 },
    ]);
    const notes = getAllNotes();
    expect(notes[0].title).toBe('Newer');
    expect(notes[1].title).toBe('Older');
  });
});

// ── Markdown Utils ────────────────────────────────────────────────────────────

describe('extractTitle', () => {
  test('extracts first h1 heading', () => {
    expect(extractTitle('# My Title\nsome content')).toBe('My Title');
  });

  test('extracts h2 if no h1', () => {
    expect(extractTitle('## Section\ntext')).toBe('Section');
  });

  test('falls back to first line stripped of markdown', () => {
    expect(extractTitle('**Bold** first line\nrest')).toBe('Bold first line');
  });

  test('returns Untitled for empty content', () => {
    expect(extractTitle('')).toBe('Untitled');
    expect(extractTitle('   ')).toBe('Untitled');
  });
});

describe('extractPreview', () => {
  test('strips markdown syntax', () => {
    const preview = extractPreview('# Heading\n**bold** and _italic_');
    expect(preview).not.toContain('#');
    expect(preview).not.toContain('**');
    expect(preview).not.toContain('_');
    expect(preview).toContain('bold');
    expect(preview).toContain('italic');
  });

  test('truncates at maxLen with ellipsis', () => {
    const long = 'word '.repeat(50);
    const preview = extractPreview(long, 30);
    expect(preview.length).toBeLessThanOrEqual(33); // 30 + '…'
    expect(preview.endsWith('…')).toBe(true);
  });

  test('does not truncate short content', () => {
    const short = 'Short note';
    expect(extractPreview(short, 100)).toBe('Short note');
  });
});

describe('wordCount', () => {
  test('counts words correctly', () => {
    expect(wordCount('one two three')).toBe(3);
  });

  test('ignores markdown syntax', () => {
    expect(wordCount('# Title\n**bold** text')).toBe(2);
  });

  test('returns 0 for empty string', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount('   ')).toBe(0);
  });
});

// ── Date Utils ────────────────────────────────────────────────────────────────

describe('formatRelative', () => {
  test('returns "just now" for very recent timestamps', () => {
    expect(formatRelative(Date.now() - 3000)).toBe('just now');
  });

  test('returns minutes ago', () => {
    expect(formatRelative(Date.now() - 5 * 60 * 1000)).toBe('5 minutes ago');
  });

  test('returns hours ago', () => {
    expect(formatRelative(Date.now() - 3 * 60 * 60 * 1000)).toBe('3 hours ago');
  });

  test('returns Yesterday for ~1 day ago', () => {
    expect(formatRelative(Date.now() - 25 * 60 * 60 * 1000)).toBe('Yesterday');
  });

  test('returns days ago for recent past', () => {
    expect(formatRelative(Date.now() - 4 * 24 * 60 * 60 * 1000)).toBe('4 days ago');
  });
});

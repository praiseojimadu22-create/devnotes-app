export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  tags: string[];
  pinned: boolean;
}

export type NoteCreateInput = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
export type NoteUpdateInput = Partial<Omit<Note, 'id' | 'createdAt'>>;

export type RootStackParamList = {
  NotesList: undefined;
  NoteEditor: { noteId?: string };
  NoteViewer: { noteId: string };
};

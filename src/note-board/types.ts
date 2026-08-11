export interface Note {
  id: string;
  title: string;
  bodyHtml: string;
  order: number;
  updatedAt: string;
}

export interface NotesApi {
  list(): Promise<Note[]>;
  create(input: Pick<Note, 'title' | 'bodyHtml'>): Promise<Note>;
  update(id: string, patch: Partial<Pick<Note, 'title' | 'bodyHtml' | 'order'>>): Promise<Note>;
  remove(id: string): Promise<void>;
}

export interface NotesStore {
  notes: Note[];
  loading: boolean;
  error: string | undefined;
  createNote(title: string, bodyHtml: string): Promise<void>;
  updateNote(id: string, patch: Partial<Pick<Note, 'title' | 'bodyHtml' | 'order'>>): Promise<void>;
  deleteNote(id: string): Promise<void>;
  reorderNotes(noteIds: string[]): Promise<void>;
}

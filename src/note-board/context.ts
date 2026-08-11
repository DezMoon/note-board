import { createContext } from '@lit/context';
import type { NotesStore } from './types.js';

export const notesStoreContext = createContext<NotesStore>('notes-store');

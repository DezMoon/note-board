import { createContext } from "@lit/context";
import type { Note } from "../types";

export type BoardStatus = 'initial' | 'loading' | 'error' | 'ready';
export interface BoardContext {
    notes: Note[];
    status: BoardStatus;
    error: unknown;
    createNote(input: Pick<Note, 'title' | 'bodyHtml'>): Promise<void>;
    updateNote(
        id: string,
        patch: Partial<Pick<Note, 'title' | 'bodyHtml' | 'order'>>,
    ): Promise<void>;
    deleteNote(id: string): Promise<void>;
    reorderNotes(orderedIds: string[]): Promise<void>;
    retry(): void;
}

export const boardContext = createContext<BoardContext>(
    Symbol.for('note-board-context'),
);
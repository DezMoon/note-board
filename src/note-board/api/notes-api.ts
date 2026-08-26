import type { Note, NotesApi } from "../types.js";

const BASE_URL = '/api/notes';

export class FetchNotesApi implements NotesApi {
    async list(): Promise<Note[]> {
        const res = await fetch(BASE_URL);
        if(!res.ok) throw new Error(`Failed to list notes: ${res.status}`);
        return res.json() as Promise<Note[]>
    }

    async create(input: Pick<Note, 'title' | 'bodyHtml'>): Promise<Note>{
        const res = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
        });
        if(!res.ok) throw new Error(`Failed to create a new note: ${res.status}`);
        return res.json() as Promise<Note>;
    }

    async update(
        id: string,
        patch: Partial<Pick<Note, 'title' | 'bodyHtml' | 'order'>>,
    ): Promise<Note> {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
        });
        if(!res.ok) throw new Error(`Failed to update the note: ${res.status}`);
        return res.json() as Promise<Note>;
    }

    async remove(id: string): Promise<void> {
        const res = await fetch(`${BASE_URL}/${id}`, { method: `DELETE` });
        if(!res.ok) throw new Error(`Failed to delete note: ${res.status}`);
    }
}
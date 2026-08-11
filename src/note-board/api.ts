import type { Note, NotesApi } from './types.js';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = response.statusText;
    try {
      const errorData = await response.json() as { error?: string, message?: string };
      message = errorData.error || errorData.message || message;
    } catch {
      // Ignore JSON parse errors for error response
    }
    throw new Error(`API Error (${response.status}): ${message}`);
  }
  
  if (response.status === 204) {
    return undefined as T;
  }
  
  return (await response.json()) as T;
}

export const notesApi: NotesApi = {
  async list(): Promise<Note[]> {
    const response = await fetch('/api/notes');
    return handleResponse<Note[]>(response);
  },

  async create(input: Pick<Note, 'title' | 'bodyHtml'>): Promise<Note> {
    const response = await fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });
    return handleResponse<Note>(response);
  },

  async update(id: string, patch: Partial<Pick<Note, 'title' | 'bodyHtml' | 'order'>>): Promise<Note> {
    const response = await fetch(`/api/notes/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(patch),
    });
    return handleResponse<Note>(response);
  },

  async remove(id: string): Promise<void> {
    const response = await fetch(`/api/notes/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },
};

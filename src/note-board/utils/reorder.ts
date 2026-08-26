import type { Note } from '../types.js';

export function computeReorder(
  notes: Note[],
  orderedIds: string[],
): Note[] {
  const idToNote = new Map(notes.map((n) => [n.id, n]));
  return orderedIds
    .map((id, i) => {
      const note = idToNote.get(id);
      if (!note) return null;
      return { ...note, order: i + 1 };
    })
    .filter((n): n is Note => n !== null);
}

import type { Note } from './types.js';

/**
 * Given the current notes array and a new ordering of IDs,
 * returns a new array of notes with updated `order` fields
 * matching the position in the newOrder array.
 */
export function computeReorder(notes: readonly Note[], newOrder: readonly string[]): Note[] {
  const noteMap = new Map(notes.map(n => [n.id, n]));
  return newOrder
    .map((id, index) => {
      const note = noteMap.get(id);
      if (!note) return undefined;
      return { ...note, order: index + 1 };
    })
    .filter((n): n is Note => n !== undefined);
}

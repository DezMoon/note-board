import { describe, expect, it } from 'vitest';
import { computeReorder } from './reorder.js';
import type { Note } from './types.js';

function makeNote(id: string, order: number): Note {
  return {
    id,
    title: `Note ${id}`,
    bodyHtml: '<p>Body</p>',
    order,
    updatedAt: new Date().toISOString(),
  };
}

describe('computeReorder', () => {
  it('reorders notes according to new ID order', () => {
    const notes = [makeNote('a', 1), makeNote('b', 2), makeNote('c', 3)];
    const result = computeReorder(notes, ['c', 'a', 'b']);
    expect(result.map(n => n.id)).toEqual(['c', 'a', 'b']);
    expect(result.map(n => n.order)).toEqual([1, 2, 3]);
  });

  it('handles empty arrays', () => {
    expect(computeReorder([], [])).toEqual([]);
  });

  it('filters out IDs not in the notes array', () => {
    const notes = [makeNote('a', 1)];
    const result = computeReorder(notes, ['a', 'nonexistent']);
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('a');
  });

  it('preserves note data other than order', () => {
    const notes = [makeNote('a', 5)];
    const result = computeReorder(notes, ['a']);
    expect(result[0]?.title).toBe('Note a');
    expect(result[0]?.bodyHtml).toBe('<p>Body</p>');
    expect(result[0]?.order).toBe(1);
  });
});

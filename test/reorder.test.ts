import { describe, expect, it } from 'vitest';
import { computeReorder } from '../src/note-board/utils/reorder';
import type { Note } from '../src/note-board/types';

function makeNote(id: string, order: number): Note {
  return {
    id,
    title: `Note ${id}`,
    bodyHtml: `<p>Body ${id}</p>`,
    order,
    updatedAt: '2025-01-01T00:00:00.000Z',
  };
}

describe('computeReorder', () => {
  it('reorders notes according to the given ID sequence', () => {
    const notes = [makeNote('a', 1), makeNote('b', 2), makeNote('c', 3)];
    const result = computeReorder(notes, ['c', 'a', 'b']);

    expect(result).toHaveLength(3);
    expect(result[0]!.id).toBe('c');
    expect(result[0]!.order).toBe(1);
    expect(result[1]!.id).toBe('a');
    expect(result[1]!.order).toBe(2);
    expect(result[2]!.id).toBe('b');
    expect(result[2]!.order).toBe(3);
  });

  it('assigns sequential order starting from 1', () => {
    const notes = [makeNote('x', 5), makeNote('y', 10)];
    const result = computeReorder(notes, ['y', 'x']);

    expect(result[0]!.order).toBe(1);
    expect(result[1]!.order).toBe(2);
  });

  it('returns empty array when orderedIds is empty', () => {
    const notes = [makeNote('a', 1)];
    const result = computeReorder(notes, []);
    expect(result).toEqual([]);
  });

  it('returns empty array when notes is empty', () => {
    const result = computeReorder([], ['a', 'b']);
    expect(result).toEqual([]);
  });

  it('does not mutate the original notes array', () => {
    const notes = [makeNote('a', 1), makeNote('b', 2)];
    computeReorder(notes, ['b', 'a']);

    expect(notes[0]!.order).toBe(1);
    expect(notes[1]!.order).toBe(2);
  });
});

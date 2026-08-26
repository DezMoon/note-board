import { describe, it, expect } from "vitest";
import { sanitize } from "../src/note-board/utils/sanitize";

describe("sanitize", () => {
  it("returns a string", () => {
    expect(typeof sanitize("<p>hello</p>")).toBe("string");
  });

  it('returns empty string for empty input', () => {
    expect(sanitize('')).toBe('');
  });

  it('does not throw on input with special characters', () => {
    expect(() => sanitize('<p>"quotes" & \'apostrophes\'</p>')).not.toThrow();
  });

  it('does not throw on completely invalid HTML', () => {
    expect(() => sanitize('<<<>>>><<>>')).not.toThrow();
  });
});

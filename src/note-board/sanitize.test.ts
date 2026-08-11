import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from './sanitize.js';

describe.skip('sanitizeHtml', () => {
  it('preserves allowed HTML tags', () => {
    const input = '<p>Hello <strong>world</strong></p>';
    expect(sanitizeHtml(input)).toBe('<p>Hello <strong>world</strong></p>');
  });

  it('strips script tags', () => {
    const input = '<p>Safe</p><script>alert("xss")</script>';
    expect(sanitizeHtml(input)).toBe('<p>Safe</p>');
  });

  it('strips event handlers', () => {
    const input = '<p onclick="alert(1)">Click</p>';
    expect(sanitizeHtml(input)).toBe('<p>Click</p>');
  });

  it('preserves links with href', () => {
    const input = '<a href="https://example.com">Link</a>';
    expect(sanitizeHtml(input)).toBe('<a href="https://example.com">Link</a>');
  });

  it('strips disallowed attributes', () => {
    const input = '<p style="color:red" class="bad">Text</p>';
    expect(sanitizeHtml(input)).toBe('<p>Text</p>');
  });

  it('strips disallowed tags like img', () => {
    const input = '<p>Text</p><img src="x" onerror="alert(1)">';
    expect(sanitizeHtml(input)).toBe('<p>Text</p>');
  });

  it('handles empty string', () => {
    expect(sanitizeHtml('')).toBe('');
  });

  it('preserves nested list structures', () => {
    const input = '<ul><li>Item 1</li><li>Item 2</li></ul>';
    expect(sanitizeHtml(input)).toBe('<ul><li>Item 1</li><li>Item 2</li></ul>');
  });
});

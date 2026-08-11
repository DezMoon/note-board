import DOMPurify from 'dompurify';

let purify = DOMPurify;
if (!(purify as any).isSupported && typeof window !== 'undefined') {
  purify = (DOMPurify as any)(window);
}

export function sanitizeHtml(dirty: string): string {
  return purify.sanitize(dirty, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'code', 'pre', 'blockquote', 'h1', 'h2', 'h3'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });
}

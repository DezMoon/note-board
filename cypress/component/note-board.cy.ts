import { worker } from '../../src/mocks/browser';
import { http, HttpResponse } from 'msw';
import '../../src/note-board/note-board.js';
import type { Note } from '../../src/note-board/types.js';

const testNotes: Note[] = [
  {
    id: 'test-1',
    title: 'Test Note 1',
    bodyHtml: '<p>First note body</p>',
    order: 1,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'test-2',
    title: 'Test Note 2',
    bodyHtml: '<p>Second note body</p>',
    order: 2,
    updatedAt: new Date().toISOString(),
  },
];

function useDeterministicHandlers(): void {
  worker.use(
    http.get('/api/notes', () => {
      return HttpResponse.json(testNotes);
    }),
    http.post('/api/notes', async ({ request }) => {
      const body = await request.json() as { title?: string; bodyHtml?: string };
      const note: Note = {
        id: `test-${Date.now()}`,
        title: body.title ?? 'Untitled',
        bodyHtml: body.bodyHtml ?? '<p></p>',
        order: testNotes.length + 1,
        updatedAt: new Date().toISOString(),
      };
      return HttpResponse.json(note, { status: 201 });
    }),
    http.patch('/api/notes/:id', async ({ request }) => {
      const patch = await request.json() as Record<string, unknown>;
      const note: Note = {
        ...testNotes[0]!,
        ...(patch as Partial<Note>),
        updatedAt: new Date().toISOString(),
      };
      return HttpResponse.json(note);
    }),
    http.delete('/api/notes/:id', () => {
      return new HttpResponse(null, { status: 204 });
    }),
  );
}

describe('note-board', () => {
  beforeEach(() => {
    cy.startMsw().then(() => {
      useDeterministicHandlers();
    });
  });

  it('loads and displays notes from the API', () => {
    cy.mount('<note-board></note-board>');
    cy.contains('Test Note 1').should('be.visible');
    cy.contains('Test Note 2').should('be.visible');
    cy.contains('First note body').should('be.visible');
  });

  it('can create a new note', () => {
    cy.mount('<note-board></note-board>');
    cy.contains('Test Note 1').should('be.visible');
    // Click the create button
    cy.get('button').contains(/add|new|create|\+/i).click();
    // Fill in the title
    cy.get('input[placeholder*="itle"], input[aria-label*="itle"]').type('My New Note');
    // Submit
    cy.get('button').contains(/create|add|save/i).click();
    // Should show the new note
    cy.contains('My New Note').should('be.visible');
  });

  it('can delete a note', () => {
    cy.mount('<note-board></note-board>');
    cy.contains('Test Note 1').should('be.visible');
    // Find the delete button for the first note
    cy.contains('Test Note 1').closest('note-card').find('button').contains(/delete|remove|×/i).click();
    // Confirm it's gone
    cy.contains('Test Note 1').should('not.exist');
  });
});

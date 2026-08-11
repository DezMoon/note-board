import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { customElement, state, query } from 'lit/decorators.js';
import { provide } from '@lit/context';
import { Task } from '@lit/task';
import Sortable from 'sortablejs';

import type { Note, NotesStore } from './types.js';
import { notesStoreContext } from './context.js';
import { notesApi } from './api.js';
import { sanitizeHtml } from './sanitize.js';
import { computeReorder } from './reorder.js';

import './note-card.js';

@customElement('note-board')
export class NoteBoard extends LitElement {
  @state()
  private _notes: Note[] = [];

  @state()
  private _loading = true;

  @state()
  private _error: string | undefined = undefined;

  @state()
  private _creating = false;

  @state()
  private _newNoteTitle = '';

  @state()
  private _createError: string | undefined = undefined;

  @provide({ context: notesStoreContext })
  private _store: NotesStore = this._buildStore();

  public get store() { return this._store; }

  private _loadTask = new Task(this, {
    task: async () => {
      this._loading = true;
      this._error = undefined;
      try {
        const notes = await notesApi.list();
        this._notes = notes.sort((a, b) => a.order - b.order);
        this._loading = false;
        return this._notes;
      } catch (err) {
        this._loading = false;
        this._error = err instanceof Error ? err.message : String(err);
        throw err;
      }
    },
    args: () => [],
  });

  @query('.notes-list')
  private _notesListElement!: HTMLElement;

  private _sortable: Sortable | undefined;

  static override styles = css`
    :host {
      display: block;
      max-width: 720px;
      margin: 0 auto;
      padding: 2rem 1rem;
      font-family: 'Pacifico', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      color: #000000;
      background-color: #ffffff;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    h1 {
      margin: 0;
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    button {
      cursor: pointer;
      font-family: inherit;
      font-size: 0.875rem;
    }

    .btn-create {
      background: #ffffff;
      color: #000000;
      border: 2px solid #000000;
      border-radius: 6px;
      padding: 0.5rem 1rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      transition: background 0.15s ease;
    }

    .btn-create:hover {
      background: #f0f0f0;
    }

    .btn-create:focus-visible {
      outline: 2px solid #000000;
      outline-offset: 2px;
    }

    .create-form {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: #ffffff;
      border: 2px solid #000000;
      border-radius: 8px;
    }

    .create-form input {
      flex: 1;
      padding: 0.5rem 0.75rem;
      border: 2px solid #000000;
      border-radius: 6px;
      font-size: 0.9375rem;
      font-family: inherit;
      color: #000000;
      background: #ffffff;
    }

    .create-form input:focus {
      outline: 2px solid #000000;
      outline-offset: -1px;
      border-color: #000000;
    }

    .create-form .btn-submit {
      background: #ffffff;
      color: #000000;
      border: 2px solid #000000;
      border-radius: 6px;
      padding: 0.5rem 1rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .create-form .btn-submit:hover:not(:disabled) {
      background: #f0f0f0;
    }

    .create-form .btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .notes-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .note-wrapper {
      display: flex;
      align-items: stretch;
    }

    .drag-handle {
      display: flex;
      align-items: center;
      padding: 0 0.5rem;
      cursor: grab;
      color: #000000;
      font-size: 1.25rem;
      user-select: none;
      border: 2px solid #000000;
      border-right: none;
      border-radius: 6px 0 0 6px;
      transition: color 0.15s;
      flex-shrink: 0;
      background: #ffffff;
    }

    .drag-handle:hover {
      color: #000000;
    }

    .drag-handle:active {
      cursor: grabbing;
    }

    .note-wrapper note-card {
      flex: 1;
      min-width: 0;
    }

    .sortable-ghost {
      opacity: 0.4;
    }

    .sortable-chosen {
      box-shadow: 0 8px 25px -5px rgb(0 0 0 / 0.15);
    }

    .empty-state {
      text-align: center;
      padding: 3rem 1.5rem;
      color: #000000;
      background: #ffffff;
      border: 2px solid #000000;
      border-radius: 8px;
    }

    .empty-state p {
      margin: 0 0 0.5rem;
    }

    .error-banner {
      background: #ffffff;
      color: #000000;
      border: 2px solid #000000;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      font-size: 0.875rem;
    }

    .error-banner button {
      background: #ffffff;
      color: #000000;
      border: 2px solid #000000;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-weight: 600;
      white-space: nowrap;
    }

    .error-banner button:hover {
      background: #f0f0f0;
    }

    .create-error {
      color: #000000;
      font-size: 0.8125rem;
      margin-top: 0.25rem;
    }

    .loading {
      text-align: center;
      padding: 3rem;
      color: #000000;
    }

    .spinner {
      display: inline-block;
      width: 28px;
      height: 28px;
      border: 3px solid #000000;
      border-top-color: #000000;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin-bottom: 0.75rem;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @media (prefers-color-scheme: dark) {
      :host {
        color: #000000;
        background-color: #ffffff;
      }

      .error-banner {
        background: #ffffff;
        color: #000000;
        border-color: #000000;
      }

      .create-error {
        color: #000000;
      }
    }

    @media (max-width: 600px) {
      :host {
        padding: 1rem 0.75rem;
      }

      .header h1 {
        font-size: 1.375rem;
      }

      .create-form {
        flex-direction: column;
      }
    }
  `;

  private _buildStore(): NotesStore {
    return {
      notes: this._notes,
      loading: this._loading,
      error: this._error,
      createNote: this._createNote.bind(this),
      updateNote: this._updateNote.bind(this),
      deleteNote: this._deleteNote.bind(this),
      reorderNotes: this._reorderNotes.bind(this),
    };
  }

  override willUpdate(_changedProps: PropertyValues): void {
    // Rebuild the store whenever state changes so context consumers re-render
    this._store = this._buildStore();
  }

  override firstUpdated(): void {
    this._initSortable();
  }

  override updated(): void {
    // Re-initialize Sortable when the notes list element re-appears
    // (e.g. after transitioning from loading → complete).
    if (!this._sortable && this._notesListElement) {
      this._initSortable();
    }
  }

  private _initSortable(): void {
    if (!this._notesListElement) return;

    this._sortable = new Sortable(this._notesListElement, {
      animation: 150,
      handle: '.drag-handle',
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      onEnd: () => {
        const wrappers = Array.from(this._notesListElement.querySelectorAll('.note-wrapper'));
        const newIds = wrappers.map(
          (el) => (el as HTMLElement).dataset['id']
        ).filter((id): id is string => id !== undefined);

        if (newIds.length > 0) {
          this._reorderNotes(newIds).catch(() => {
            // Reload if reordering failed to revert to server state
            void this._loadTask.run();
          });
        }
      },
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._sortable) {
      this._sortable.destroy();
      this._sortable = undefined;
    }
  }

  private async _createNote(title: string, bodyHtml: string): Promise<void> {
    try {
      this._createError = undefined;
      const newNote = await notesApi.create({
        title,
        bodyHtml: sanitizeHtml(bodyHtml),
      });
      this._notes = [...this._notes, newNote];
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this._createError = msg;
      this._error = msg;
      throw err;
    }
  }

  private async _updateNote(
    id: string,
    patch: Partial<Pick<Note, 'title' | 'bodyHtml' | 'order'>>,
  ): Promise<void> {
    try {
      this._error = undefined;
      const sanitizedPatch = { ...patch };
      if (sanitizedPatch.bodyHtml !== undefined) {
        sanitizedPatch.bodyHtml = sanitizeHtml(sanitizedPatch.bodyHtml);
      }
      const updatedNote = await notesApi.update(id, sanitizedPatch);
      this._notes = this._notes.map((note) =>
        note.id === id ? updatedNote : note,
      );
    } catch (err) {
      this._error = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  private async _deleteNote(id: string): Promise<void> {
    try {
      this._error = undefined;
      await notesApi.remove(id);
      this._notes = this._notes.filter((note) => note.id !== id);
    } catch (err) {
      this._error = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  private async _reorderNotes(noteIds: string[]): Promise<void> {
    try {
      this._error = undefined;

      // Update local order immediately (optimistic)
      this._notes = computeReorder(this._notes, noteIds);

      // Send to server — batched via Promise.allSettled
      const updates = noteIds.map((id, index) =>
        notesApi.update(id, { order: index + 1 }),
      );
      const results = await Promise.allSettled(updates);

      const failed = results.some((r) => r.status === 'rejected');
      if (failed) {
        // Reload from server to get consistent state
        await this._loadTask.run();
        throw new Error('Some reorder updates failed. Reloaded from server.');
      }
    } catch (err) {
      this._error = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  private _handleCreateSubmit(e: Event): void {
    e.preventDefault();
    const title = this._newNoteTitle.trim();
    if (!title) return;

    this._createNote(title, '<p></p>')
      .then(() => {
        this._creating = false;
        this._newNoteTitle = '';
        this._createError = undefined;
      })
      .catch(() => {
        // Error already stored in _createError
      });
  }

  private _handleTitleInput(e: Event): void {
    this._newNoteTitle = (e.target as HTMLInputElement).value;
  }

  override render() {
    return html`
      <div class="header">
        <h1>Note Board</h1>
        <button
          class="btn-create"
          aria-label=${this._creating ? 'Cancel creating note' : 'Create new note'}
          @click=${() => { this._creating = !this._creating; this._createError = undefined; }}
        >
          ${this._creating ? '✕ Cancel' : '+ New Note'}
        </button>
      </div>

      ${this._error
        ? html`
            <div class="error-banner" role="alert">
              <span>${this._error}</span>
              <button @click=${() => void this._loadTask.run()}>Retry</button>
            </div>
          `
        : nothing}

      ${this._creating
        ? html`
            <form class="create-form" @submit=${this._handleCreateSubmit}>
              <label>
                <span class="sr-only">Note title</span>
                <input
                  type="text"
                  placeholder="Note title…"
                  aria-label="Note title"
                  .value=${this._newNoteTitle}
                  @input=${this._handleTitleInput}
                />
              </label>
              <button
                type="submit"
                class="btn-submit"
                ?disabled=${!this._newNoteTitle.trim()}
              >
                Create
              </button>
            </form>
            ${this._createError
              ? html`<div class="create-error" role="alert">${this._createError}</div>`
              : nothing}
          `
        : nothing}

      ${this._loadTask.render({
        pending: () => html`
          <div class="loading" role="status" aria-label="Loading notes">
            <div class="spinner"></div>
            <div>Loading notes…</div>
          </div>
        `,
        error: () => html`
          <div class="error-banner" role="alert">
            <span>Failed to load notes.</span>
            <button @click=${() => void this._loadTask.run()}>Retry</button>
          </div>
        `,
        complete: () => {
          if (this._notes.length === 0) {
            return html`
              <div class="empty-state">
                <p>📝</p>
                <p>No notes yet. Create one to get started!</p>
              </div>
            `;
          }

          return html`
            <div class="notes-list">
              ${this._notes.map(
                (note) => html`
                  <div class="note-wrapper" data-id="${note.id}">
                    <div
                      class="drag-handle"
                      aria-label="Drag to reorder"
                      title="Drag to reorder"
                    >⠿</div>
                    <note-card .note=${note}></note-card>
                  </div>
                `,
              )}
            </div>
          `;
        },
      })}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'note-board': NoteBoard;
  }
}

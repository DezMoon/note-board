import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { consume } from '@lit/context';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';

import type { Note, NotesStore } from './types.js';
import { notesStoreContext } from './context.js';
import { sanitizeHtml } from './sanitize.js';

/**
 * Formats a date string as a relative time description (e.g. "today", "2 days ago").
 * Falls back to empty string on invalid dates.
 */
function formatRelativeDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    const diffMs = date.getTime() - Date.now();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
      diffDays,
      'day',
    );
  } catch {
    return '';
  }
}

@customElement('note-card')
export class NoteCard extends LitElement {
  static override styles = css`
    :host {
      display: block;
      --card-bg: #ffffff;
      --card-border: #000000;
      --card-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
      --text-main: #000000;
      --text-muted: #000000;
      --btn-bg: #ffffff;
      --btn-hover: #f0f0f0;
      --btn-text: #000000;
      --btn-primary-bg: #ffffff;
      --btn-primary-hover: #f0f0f0;
      --btn-danger-bg: #ffffff;
      --btn-danger-hover: #f0f0f0;
      --error-text: #000000;
      --radius: 8px;
      font-family: 'Pacifico', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    }

    @media (prefers-color-scheme: dark) {
      :host {
        --card-bg: #ffffff;
        --card-border: #000000;
        --card-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.3);
        --text-main: #000000;
        --text-muted: #000000;
        --btn-bg: #ffffff;
        --btn-hover: #f0f0f0;
        --btn-text: #000000;
        --error-text: #000000;
      }
    }

    .card {
      background: var(--card-bg);
      border: 2px solid var(--card-border);
      border-radius: var(--radius);
      box-shadow: var(--card-shadow);
      padding: 1rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      transition: box-shadow 0.15s ease;
    }

    .card:hover {
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .title {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-main);
      word-break: break-word;
      overflow-wrap: anywhere;
      flex: 1;
      line-height: 1.3;
    }

    .meta {
      font-size: 0.75rem;
      color: var(--text-muted);
      white-space: nowrap;
      flex-shrink: 0;
      padding-top: 0.125rem;
    }

    .body {
      color: var(--text-main);
      font-size: 0.9375rem;
      line-height: 1.6;
      max-height: 250px;
      overflow-y: auto;
      word-break: break-word;
    }

    .body p { margin: 0 0 0.5em; }
    .body p:last-child { margin-bottom: 0; }
    .body ul, .body ol { margin: 0 0 0.5em; padding-left: 1.5em; }
    .body blockquote {
      margin: 0 0 0.5em;
      padding-left: 0.75em;
      border-left: 3px solid var(--card-border);
      color: var(--text-muted);
    }
    .body code {
      background: var(--btn-bg);
      padding: 0.1em 0.3em;
      border-radius: 3px;
      font-size: 0.875em;
    }
    .body pre {
      background: var(--btn-bg);
      padding: 0.75em;
      border-radius: 4px;
      overflow-x: auto;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }

    button {
      font-family: inherit;
      font-size: 0.8125rem;
      font-weight: 500;
      padding: 0.375rem 0.75rem;
      border-radius: 4px;
      border: 2px solid #000000;
      cursor: pointer;
      background: var(--btn-bg);
      color: var(--btn-text);
      transition: background-color 0.15s;
    }

    button:hover:not(:disabled) {
      background: var(--btn-hover);
    }

    button:focus-visible {
      outline: 2px solid var(--btn-primary-bg);
      outline-offset: 1px;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    button.primary {
      background: var(--btn-primary-bg);
      color: #000000;
    }
    button.primary:hover:not(:disabled) {
      background: var(--btn-primary-hover);
    }

    button.danger {
      background: var(--btn-danger-bg);
      color: #000000;
    }
    button.danger:hover:not(:disabled) {
      background: var(--btn-danger-hover);
    }

    .error-msg {
      color: var(--error-text);
      font-size: 0.8125rem;
    }

    /* Edit Mode */
    .edit-form {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .input-group label {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    input[type="text"] {
      font-family: inherit;
      font-size: 1rem;
      padding: 0.5rem 0.625rem;
      border: 2px solid #000000;
      border-radius: 4px;
      background: var(--card-bg);
      color: var(--text-main);
    }

    input[type="text"]:focus {
      outline: 2px solid #000000;
      outline-offset: -1px;
    }

    /* TipTap Editor */
    .editor-container {
      border: 2px solid #000000;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .editor-toolbar {
      display: flex;
      gap: 2px;
      padding: 0.375rem;
      border-bottom: 2px solid #000000;
      background: var(--btn-bg);
      flex-wrap: wrap;
    }

    .editor-toolbar button {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .editor-toolbar button.is-active {
      background: var(--btn-primary-bg);
      color: #000000;
    }

    .editor-content {
      min-height: 120px;
      background: var(--card-bg);
    }

    /* ProseMirror styling inside shadow DOM */
    .editor-content .ProseMirror {
      padding: 0.75rem;
      min-height: 120px;
      outline: none;
      color: var(--text-main);
      font-size: 0.9375rem;
      line-height: 1.6;
    }

    .editor-content .ProseMirror p {
      margin: 0 0 0.5em;
    }

    .editor-content .ProseMirror p.is-editor-empty:first-child::before {
      content: attr(data-placeholder);
      float: left;
      color: var(--text-muted);
      pointer-events: none;
      height: 0;
    }

    .editor-content .ProseMirror ul,
    .editor-content .ProseMirror ol {
      padding-left: 1.25em;
    }

    .editor-content .ProseMirror blockquote {
      border-left: 3px solid #000000;
      margin-left: 0;
      padding-left: 0.75em;
      color: var(--text-muted);
    }
  `;

  @property({ type: Object })
  note!: Note;

  @consume({ context: notesStoreContext, subscribe: true })
  _store!: NotesStore;

  @state()
  private _editing = false;

  @state()
  private _editTitle = '';

  @state()
  private _saving = false;

  @state()
  private _error: string | undefined = undefined;

  @query('.editor-content')
  private _editorContainer?: HTMLElement;

  @query('input[name="title"]')
  private _titleInput?: HTMLInputElement;

  private _editor: Editor | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._destroyEditor();
  }

  protected override updated(
    _changedProperties: Map<string | number | symbol, unknown>,
  ): void {
    super.updated(_changedProperties);

    if (_changedProperties.has('_editing')) {
      if (this._editing) {
        // Use microtask to ensure the editor container is in the DOM
        void this.updateComplete.then(() => {
          this._initEditor();
          this._titleInput?.focus();
        });
      } else {
        this._destroyEditor();
      }
    }
  }

  private _initEditor(): void {
    if (this._editor || !this._editorContainer) return;

    this._editor = new Editor({
      element: this._editorContainer,
      content: this.note.bodyHtml,
      extensions: [
        StarterKit,
        Placeholder.configure({
          placeholder: 'Write something…',
        }),
        Link.configure({
          openOnClick: false,
        }),
      ],
      onUpdate: () => {
        this.requestUpdate();
      },
      onSelectionUpdate: () => {
        this.requestUpdate();
      },
    });
  }

  private _destroyEditor(): void {
    if (this._editor) {
      this._editor.destroy();
      this._editor = undefined;
    }
  }

  private _startEditing(): void {
    this._editing = true;
    this._editTitle = this.note.title;
    this._error = undefined;
  }

  private _cancelEditing(): void {
    this._editing = false;
    this._error = undefined;
  }

  private _handleTitleChange(e: Event): void {
    this._editTitle = (e.target as HTMLInputElement).value;
  }

  private async _saveNote(): Promise<void> {
    if (!this._editTitle.trim() || !this._editor) return;

    this._saving = true;
    this._error = undefined;

    try {
      const bodyHtml = this._editor.getHTML();
      const sanitizedHtml = sanitizeHtml(bodyHtml);

      await this._store.updateNote(this.note.id, {
        title: this._editTitle.trim(),
        bodyHtml: sanitizedHtml,
      });

      this._editing = false;
    } catch (err) {
      this._error =
        err instanceof Error ? err.message : 'Failed to save note';
    } finally {
      this._saving = false;
    }
  }

  private async _deleteNote(): Promise<void> {
    this._saving = true;
    this._error = undefined;

    try {
      await this._store.deleteNote(this.note.id);
    } catch (err) {
      this._error =
        err instanceof Error ? err.message : 'Failed to delete note';
      this._saving = false;
    }
  }

  private _renderToolbar() {
    if (!this._editor) return nothing;

    return html`
      <div class="editor-toolbar" role="toolbar" aria-label="Text formatting">
        <button
          type="button"
          aria-label="Bold"
          @click=${() => this._editor?.chain().focus().toggleBold().run()}
          class=${this._editor.isActive('bold') ? 'is-active' : ''}
        >B</button>
        <button
          type="button"
          aria-label="Italic"
          @click=${() => this._editor?.chain().focus().toggleItalic().run()}
          class=${this._editor.isActive('italic') ? 'is-active' : ''}
        >I</button>
        <button
          type="button"
          aria-label="Strikethrough"
          @click=${() => this._editor?.chain().focus().toggleStrike().run()}
          class=${this._editor.isActive('strike') ? 'is-active' : ''}
        >S</button>
        <button
          type="button"
          aria-label="Heading 2"
          @click=${() => this._editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          class=${this._editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}
        >H2</button>
        <button
          type="button"
          aria-label="Bullet list"
          @click=${() => this._editor?.chain().focus().toggleBulletList().run()}
          class=${this._editor.isActive('bulletList') ? 'is-active' : ''}
        >•</button>
        <button
          type="button"
          aria-label="Ordered list"
          @click=${() => this._editor?.chain().focus().toggleOrderedList().run()}
          class=${this._editor.isActive('orderedList') ? 'is-active' : ''}
        >1.</button>
        <button
          type="button"
          aria-label="Blockquote"
          @click=${() => this._editor?.chain().focus().toggleBlockquote().run()}
          class=${this._editor.isActive('blockquote') ? 'is-active' : ''}
        >"</button>
        <button
          type="button"
          aria-label="Code"
          @click=${() => this._editor?.chain().focus().toggleCode().run()}
          class=${this._editor.isActive('code') ? 'is-active' : ''}
        >&lt;/&gt;</button>
      </div>
    `;
  }

  private _renderEditMode() {
    return html`
      <div class="edit-form">
        <div class="input-group">
          <label for="title-input">Title</label>
          <input
            id="title-input"
            name="title"
            type="text"
            .value=${this._editTitle}
            @input=${this._handleTitleChange}
            ?disabled=${this._saving}
          />
        </div>

        <div class="input-group">
          <label>Body</label>
          <div class="editor-container">
            ${this._renderToolbar()}
            <div class="editor-content"></div>
          </div>
        </div>

        ${this._error
          ? html`<div class="error-msg" role="alert">${this._error}</div>`
          : nothing}

        <div class="actions">
          <button
            type="button"
            @click=${this._cancelEditing}
            ?disabled=${this._saving}
          >Cancel</button>
          <button
            type="button"
            class="primary"
            @click=${this._saveNote}
            ?disabled=${this._saving || !this._editTitle.trim()}
          >${this._saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    `;
  }

  private _renderReadMode() {
    const sanitizedBody = sanitizeHtml(this.note.bodyHtml);

    return html`
      <div class="card-header">
        <h3 class="title">${this.note.title}</h3>
        <span class="meta">${formatRelativeDate(this.note.updatedAt)}</span>
      </div>

      <div class="body">
        ${unsafeHTML(sanitizedBody)}
      </div>

      ${this._error
        ? html`<div class="error-msg" role="alert">${this._error}</div>`
        : nothing}

      <div class="actions">
        <button
          type="button"
          @click=${this._startEditing}
          ?disabled=${this._saving}
          aria-label="Edit note"
        >Edit</button>
        <button
          type="button"
          class="danger"
          @click=${this._deleteNote}
          ?disabled=${this._saving}
          aria-label="Delete note"
        >Delete</button>
      </div>
    `;
  }

  override render() {
    return html`
      <div class="card">
        ${this._editing ? this._renderEditMode() : this._renderReadMode()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'note-card': NoteCard;
  }
}

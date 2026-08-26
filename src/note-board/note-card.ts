import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { consume } from "@lit/context";
import { boardContext, type BoardContext } from "./context/notes-context.js";
import type { Note } from "./types.js";
import { sanitize } from "./utils/sanitize";
import './component/note-editor.js'

@customElement("note-card")
export class NoteCard extends LitElement {
  @property({ attribute: false }) note!: Note;

  @state() private editing = false;

  @state() private editTitle = "";

  @state() private editingBody = "";

  @consume({ context: boardContext, subscribe: true })
  private board!: BoardContext;

  static override styles = css`
    :host {
      display: block;
      background: var(--card-bg, #333);
      border: 1px solid var(--border, #d0d7de);
      border-radius: 8px;
      padding: 1rem;
      transition: box-shadow 0.15s;
      min-width: 0;
    }

    :host(:hover) {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    h3 {
      margin: 0;
      font-size: 1.05rem;
      line-height: 1.4;
      word-break: break-word;
    }

    .title-input {
      font: inherit;
      font-size: 1.05rem;
      font-weight: 600;
      border: 1px solid var(--border, #d0d7de);
      border-radius: 4px;
      padding: 0.25rem 0.5rem;
      width: 100%;
      box-sizing: border-box;
      background: var(--input-bg, #333);
      color: inherit;
    }

    .body-view {
      font-size: 0.92rem;
      line-height: 1.55;
      color: var(--body-color, #fff);
      word-break: break-word;
      overflow-wrap: break-word;
      max-height: 20rem;
      overflow-y: auto;
    }

    .body-view :first-child {
      margin-top: 0;
    }

    .body-view :last-child {
      margin-bottom: 0;
    }

    .editor-wrapper {
      margin: 0.5rem 0;
      border: 1px solid var(--border, #fff);
      border-radius: 4px;
    }

    .actions {
      display: flex;
      gap: 0.4rem;
      margin-top: 0.75rem;
      flex-wrap: wrap;
    }

    button {
      font: inherit;
      font-size: 0.82rem;
      padding: 0.3rem 0.65rem;
      border-radius: 4px;
      cursor: pointer;
      border: 1px solid var(--border, #d0d7de);
      background: var(--btn-bg, #333);
      color: inherit;
    }

    button:hover {
      background: var(--btn-hover, #e9ecef);
    }

    .btn-primary {
      background: var(--primary, #0969da);
      color: #fff;
      border-color: var(--primary, #0969da);
    }

    .btn-primary:hover {
      background: var(--primary-hover, #0757b5);
    }

    .btn-danger {
      color: #cf222e;
      border-color: #cf222e;
    }

    .btn-danger:hover {
      background: #ffebe9;
    }

    .updated {
      font-size: 0.75rem;
      color: var(--muted, #656d76);
      margin-top: 0.4rem;
    }
  `;

  private onTitleInput(e: Event): void {
    this.editTitle = (e.target as HTMLInputElement).value;
  }

  private startEdit(): void {
    this.editTitle = this.note.title;
    this.editingBody = this.note.bodyHtml;
    this.editing = true;
  }

  private cancelEdit(): void {
    this.editing = false;
  }

  private async save(): Promise<void> {
    const sanitized = sanitize(this.editingBody);
    try {
      await this.board.updateNote(this.note.id, {
        title: this.editTitle,
        bodyHtml: sanitized,
      });
      this.editing = false;
    } catch {
      this.editing = false;
    }
  }

  private async deleteNote(): Promise<void> {
    this.dispatchEvent(
      new CustomEvent('note-deleted', {
        detail: { noteId: this.note.id },
        bubbles: true,
        composed: true,
      }),
    );
    await this.board.deleteNote(this.note.id);
  }

  private onEditorChange(e: Event): void {
    this.editingBody = (e as CustomEvent<{ html: string }>).detail.html;
  }

  private formatTime(iso: string): string {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }

  override render() {
    const { note } = this;

    return html`
      <div class="card-header">
        ${this.editing
          ? html`<input
              class="title-input"
              type="text"
              .value=${this.editTitle}
              @input=${this.onTitleInput}
              aria-label="Note title"
            />`
          : html`<h3>${note.title}</h3>`}
      </div>

      ${this.editing
        ? html`
            <div class="editor-wrapper">
              <note-editor
                .content=${note.bodyHtml}
                @editor-change=${this.onEditorChange}
              ></note-editor>
            </div>
          `
        : html`<div class="body-view">${unsafeHTML(note.bodyHtml)}</div>`}

      <div class="updated">${this.formatTime(note.updatedAt)}</div>

      <div class="actions">
        ${this.editing
          ? html`
              <button class="btn-primary" @click=${this.save} aria-label="Save note">
                Save
              </button>
              <button @click=${this.cancelEdit} aria-label="Cancel editing">
                Cancel
              </button>
            `
          : html`
              <button @click=${this.startEdit} aria-label="Edit note">
                Edit
              </button>
              <button
                class="btn-danger"
                @click=${this.deleteNote}
                aria-label="Delete note"
              >
                Delete
              </button>
            `}
      </div>
    `;
  }

}

declare global {
    interface HTMLElementTagNameMap{
        'note-card': NoteCard;
    }
}

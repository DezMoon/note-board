import { LitElement, html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import { provide } from "@lit/context";
import { Task } from "@lit/task";
import { boardContext, type BoardContext } from "./context/notes-context";
import { FetchNotesApi } from "./api/notes-api";
import { computeReorder } from "./utils/reorder";
import type { Note } from "./types.js";
import "./note-card.js";
import Sortable from "sortablejs";

const api = new FetchNotesApi();

@customElement("note-board")
export class NoteBoard extends LitElement {
  static override styles = css`
    :host {
      display: block;
    }

    .board-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .board-header h2 {
      margin: 0;
    }

    .btn-add {
      font: inherit;
      font-size: 0.9rem;
      padding: 0.45rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      border: 1px solid var(--primary, #0969da);
      background: var(--primary, #0969da);
      color: #fff;
    }

    .btn-add:hover {
      background: var(--primary-hover, #0757b5);
    }

    .btn-retry {
      font: inherit;
      font-size: 0.85rem;
      padding: 0.4rem 0.8rem;
      border-radius: 4px;
      cursor: pointer;
      border: 1px solid var(--primary, #0969da);
      background: var(--primary, #0969da);
      color: #fff;
      margin-top: 0.5rem;
    }

    .btn-retry:hover {
      background: var(--primary-hover, #0757b5);
    }

    #cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }

    .status-msg {
      padding: 1.5rem;
      text-align: center;
      color: var(--muted, #656d76);
    }

    .status-msg.error {
      color: #cf222e;
    }

    .error-detail {
      font-size: 0.82rem;
      opacity: 0.7;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      color: var(--muted, #656d76);
    }

    .empty-state p {
      margin-bottom: 1rem;
    }

    .sortable-ghost {
      opacity: 0.4;
    }
  `;
  @provide({ context: boardContext })
  private board: BoardContext = {
    notes: [],
    status: "initial",
    error: undefined,
    createNote: () => Promise.resolve(),
    updateNote: () => Promise.resolve(),
    deleteNote: () => Promise.resolve(),
    reorderNotes: () => Promise.resolve(),
    retry: () => {},
  };

  @state() private notes: Note[] = [];

  @state() private boardReady = false;

  private sortableInstance: Sortable | null = null;

  private fetchTask = new Task(this, {
    task: async () => {
      this.board.status = "loading";
      this.board.error = undefined;
      const data = await api.list();
      return data;
    },
    args: () => [],
    onComplete: (notes) => {
      this.notes = notes;
      this.board.status = "ready";
      this.board.error = undefined;
      this.boardReady = true;
      this.initSortable();
    },
    onError: (err) => {
      this.board.status = "error";
      this.board.error = err;
    },
  });

  constructor() {
    super();
    this.board.createNote = this.createNote.bind(this);
    this.board.updateNote = this.updateNote.bind(this);
    this.board.deleteNote = this.deleteNote.bind(this);
    this.board.reorderNotes = this.reorderNotes.bind(this);
    this.board.retry = this.retry.bind(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("note-deleted", this.onNoteDeleted as EventListener);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.sortableInstance?.destroy();
    this.sortableInstance = null;
    this.removeEventListener(
      "note-deleted",
      this.onNoteDeleted as EventListener,
    );
  }

  override updated(): void {
    if (this.boardReady && this.notes.length > 0) {
      this.initSortable();
    }
  }

  private getCardContainer(): HTMLElement | null {
    return this.shadowRoot?.querySelector("#cards") ?? null;
  }

  private initSortable(): void {
    if (this.sortableInstance) return;
    const container = this.getCardContainer();
    if (!container || this.notes.length === 0) return;

    this.sortableInstance = Sortable.create(container, {
      animation: 150,
      ghostClass: "sortable-ghost",
      onEnd: () => {
        const cardEls = container.querySelectorAll("note-card");
        const newOrder = Array.from(cardEls).map((el) => {
          const noteId = el.getAttribute("data-note-id");
          return noteId!;
        });
        this.reorderNotes(newOrder);
      },
    });
  }

  private async createNote(
    input: Pick<Note, "title" | "bodyHtml">,
  ): Promise<void> {
    const created = await api.create(input);
    this.notes = [...this.notes, created];
    this.requestUpdate();
    await this.updateComplete;
    this.focusCard(created.id);
  }

  private async updateNote(
    id: string,
    patch: Partial<Pick<Note, "title" | "bodyHtml" | "order">>,
  ): Promise<void> {
    const updated = await api.update(id, patch);
    this.notes = this.notes.map((n) => (n.id === id ? updated : n));
  }

  private async deleteNote(id: string): Promise<void> {
    await api.remove(id);
    this.notes = this.notes.filter((n) => n.id !== id);
  }

  private reorderNotes(orderedIds: string[]): Promise<void> {
    const reordered = computeReorder(this.notes, orderedIds);
    this.notes = reordered;
    this.sortableInstance?.destroy();
    this.sortableInstance = null;

    for (const note of reordered) {
      api.update(note.id, { order: note.order }).catch(() => {});
    }

    return Promise.resolve();
  }

  private retry(): void {
    this.fetchTask.run();
  }

  private onNoteDeleted(e: Event): void {
    const { noteId } = (e as CustomEvent<{ noteId: string }>).detail;
    const cards = this.shadowRoot?.querySelectorAll("note-card");
    if (!cards) return;

    const deletedIndex = Array.from(cards).findIndex(
      (c) => c.getAttribute("data-note-id") === noteId,
    );

    requestAnimationFrame(() => {
      const updatedCards = this.shadowRoot?.querySelectorAll("note-card");
      if (!updatedCards || updatedCards.length === 0) return;
      const targetIndex = Math.min(deletedIndex, updatedCards.length - 1);
      const target = updatedCards[targetIndex];
      target?.focus();
    });
  }

  private focusCard(noteId: string): void {
    requestAnimationFrame(() => {
      const card = this.shadowRoot?.querySelector(`[data-note-id="${noteId}"]`);
      (card as HTMLElement | null)?.focus();
    });
  }

  private async handleAddNote(): Promise<void> {
    await this.createNote({ title: "Untitled note", bodyHtml: "<p></p>" });
  }

  override render() {
    return html`
      <div class="board-header">
        <h2>Notes</h2>
        <button
          class="btn-add"
          @click=${this.handleAddNote}
          aria-label="Add new note"
        >
          + Add Note
        </button>
      </div>

      ${this.fetchTask.render({
        pending: () =>
          html`<div class="status-msg" aria-live="polite">
            Loading notes...
          </div>`,
        error: (err) => html`
          <div class="status-msg error" aria-live="assertive">
            <p>Failed to load notes.</p>
            <p class="error-detail">${String(err)}</p>
            <button class="btn-retry" @click=${this.retry}>Retry</button>
          </div>
        `,
        complete: () =>
          this.notes.length === 0
            ? html`
                <div class="empty-state">
                  <p>No notes yet.</p>
                  <button class="btn-add" @click=${this.handleAddNote}>
                    Create your first note
                  </button>
                </div>
              `
            : html`<div id="cards">
                ${this.notes.map(
                  (note) => html`
                    <note-card
                      .note=${note}
                      data-note-id=${note.id}
                      tabindex="0"
                    ></note-card>
                  `,
                )}
              </div>`,
      })}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "note-board": NoteBoard;
  }
}

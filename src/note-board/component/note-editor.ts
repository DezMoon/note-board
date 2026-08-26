import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";

@customElement("note-editor")
export class NoteEditor extends LitElement {
  @property({ type: String }) content = "";

  private editor: Editor | null = null;

  static override styles = css`
    :host {
      display: block;
    }

    .ProseMirror {
      outline: none;
      min-height: 80px;
      padding: 0.5rem;
      font: inherit;
      color: inherit;
    }

    .ProseMirror p.is-editor-empty:first-child::before {
      content: attr(data-placeholder);
      float: left;
      color: #adb5bd;
      pointer-events: none;
      height: 0;
    }

    .ProseMirror h1 {
      font-size: 1.5em;
      margin: 0.5em 0;
    }
    .ProseMirror h2 {
      font-size: 1.3em;
      margin: 0.5em 0;
    }
    .ProseMirror h3 {
      font-size: 1.1em;
      margin: 0.5em 0;
    }
    .ProseMirror ul,
    .ProseMirror ol {
      padding-left: 1.5em;
    }
    .ProseMirror code {
      background: rgba(127, 127, 127, 0.15);
      border-radius: 3px;
      padding: 0.1em 0.3em;
    }
    .ProseMirror pre {
      background: #1e1e1e;
      color: #d4d4d4;
      border-radius: 4px;
      padding: 0.75em 1em;
      overflow-x: auto;
    }
    .ProseMirror pre code {
      background: none;
      padding: 0;
      color: inherit;
    }
    .ProseMirror a {
      color: #0969da;
      text-decoration: underline;
      cursor: pointer;
    }
    .ProseMirror blockquote {
      border-left: 3px solid #d0d7de;
      margin: 0.5em 0;
      padding: 0.25em 1em;
      color: #656d76;
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    requestAnimationFrame(() => this.mountEditor());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.editor?.destroy();
    this.editor = null;
  }

  private mountEditor(): void {
    const container = this.shadowRoot?.querySelector("#editor");
    if (!container || this.editor) return;

    this.editor = new Editor({
      element: container as HTMLElement,
      content: this.content,
      injectCSS: false,
      extensions: [
        StarterKit,
        Placeholder.configure({ placeholder: "Write something..." }),
        Link.configure({
          openOnClick: true,
          autolink: true,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        }),
      ],
      onUpdate: ({ editor: e }) => {
        this.dispatchEvent(
          new CustomEvent("editor-change", {
            detail: { html: e.getHTML() },
            bubbles: true,
            composed: true,
          }),
        );
      },
    });
  }

  getEditorHTML(): string {
    return this.editor?.getHTML() ?? this.content;
  }

  override render() {
    return html`<div id="editor"></div>`;
  }
}

declare global {
    interface HTMLElementTagNameMap {
        'note-editor': NoteEditor;
    }
}

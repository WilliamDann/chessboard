# API Reference

## Provider
- **`ChessCommentsProvider`** (`{ children: ReactNode }`) — Wraps `CommentComponentsProvider` from `@williamdann/chess-ui` to supply `Comment` and `CommentInput` to move tree components (`ChessCommentsProviderProps`).

## Components
- **`Comment`** (`{ text: string, onSave?: (text: string) => void }`) — Click-to-edit Markdown comment component switching between `CommentView` and `CommentInput`.
- **`CommentView`** (`{ text: string, onEdit?: () => void }`) — Renders a Markdown comment to DOM.
- **`CommentInput`** (`{ text: string, onSave: (nextText: string) => void, onCancel: () => void }`) — ProseMirror-powered Markdown editor for move comments.

## Markdown
- **`commentSchema`** — ProseMirror `Schema` exported from `prosemirror-markdown`.
- **`parseComment(text: string): Node`** — Parses a Markdown string into a ProseMirror document.
- **`serializeComment(doc: Node): string`** — Serializes a ProseMirror document back to Markdown.
- **`renderCommentDOM(text: string): HTMLElement | DocumentFragment`** — Renders a Markdown comment to DOM nodes using `commentSchema`.

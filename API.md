# API Reference

## Context & State
- **`ChessContext`** (`pgn?: string`, `children: ReactNode`) — Initializes `ChessState` via `useReducer` and provides `ChessStateContext` and `ChessDispatchContext`. Defaults to a single empty game when `pgn` is omitted or empty.

## Hooks
- **`useSelected(): Selected`** — Returns `{ game, position, node }` for the current `cursor`.
- **`useChessState(): ChessState`** — Returns the current `{ pgn, cursor }` state (must be called inside `ChessContext`).
- **`useChessDispatch(): Dispatch<ChessAction>`** — Returns the reducer `dispatch` function backed by `chessReducer(state: ChessState, action: ChessAction): ChessState` (must be called inside `ChessContext`).
- **`useChessActions()`** — Returns memoized action helpers bound to the current state and `dispatch`. Each helper dispatches a `ChessAction` (also usable directly via `useChessDispatch()` or `ChessActionOf<T>`):

| `useChessActions()`                               | `ChessAction`                                                        | Description                                                                                                                 |
| ------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `select(to: ChessPath)`                           | `{ action: 'select', to: ChessPath }`                                | Move the cursor to `to`.                                                                                                    |
| `addMove(move: Move)`                             | `{ action: 'addMove', move: Move }`                                  | Play a legal `chessops` `Move` from the selected position (or select an existing matching child move).                      |
| `addGame(game: Game<PgnNodeData>)`                | `{ action: 'addGame', game: Game<PgnNodeData> }`                     | Append a `chessops` game to `pgn`.                                                                                          |
| `addGames(games: Game<PgnNodeData>[])`            | `{ action: 'addGames', games: Game<PgnNodeData>[] }`                 | Append multiple `chessops` games to `pgn`.                                                                                  |
| `addPosition(position: Position)`                 | `{ action: 'addGame', game }`                                        | Create a new game starting from `position` and append it.                                                                   |
| `removeGame(gameIndex: number)`                   | `{ action: 'removeGame', gameIndex: number }`                        | Remove a game by index (resets to a default game if the last game is removed).                                              |
| `trim(to?: 'start' \| 'end')`                     | `{ action: 'trim', to?: 'start' \| 'end' }`                          | Trim before cursor (`'start'`, updating `FEN`/`SetUp`), after cursor (`'end'`), or delete the selected move node (omitted). |
| `trimBefore()`                                    | `{ action: 'trim', to: 'start' }`                                    | Shorthand for `trim('start')`.                                                                                              |
| `trimAfter()`                                     | `{ action: 'trim', to: 'end' }`                                      | Shorthand for `trim('end')`.                                                                                                |
| `reorder(toIndex: number)`                        | `{ action: 'reorder', toIndex: number }`                             | Move the selected variation to `toIndex` among its siblings (`0` promotes to mainline).                                     |
| `header(key: string, value: string \| undefined)` | `{ action: 'header', key: string, value: string \| undefined }`      | Set or delete a PGN header on the selected game.                                                                            |
| `update(data: Partial<PgnNodeData>)`              | `{ action: 'update', data: Partial<PgnNodeData>, path?: ChessPath }` | Merge `data` onto the selected move node (or `path` when dispatched directly).                                              |
| `comment(value: string)`                          | `{ action: 'update', data: { comments: [value] } }`                  | Replace the selected move's comments with `[value]`.                                                                        |
| `command(value: string)`                          | `{ action: 'update', data: { comments: [...] } }`                    | Append `value` to the selected move's comments.                                                                             |
| `nags(values: number[])`                          | `{ action: 'update', data: { nags: values } }`                       | Set the selected move's Numeric Annotation Glyphs.                                                                          |

## Components
- **`ChessGame`** — Prepackaged layout combining `Chessboard` and `MoveTree` (must be rendered inside a `ChessContext`).
- **`Chessboard`** — Context-connected chessboard that renders the `useSelected()` position and dispatches `addMove` on piece moves.
- **`MoveTree`** — Renders the active game's move tree, variations, comments, NAGs, and a game selector when multiple games are loaded.
	- **`Line`** / **`Move`** (`sameMoveProps`, `MoveProps`) — Memoized building blocks used by `MoveTree` to render lines, variations, and individual moves.
	- **`NAG`** (`{ symbol: number }`) — Renders a NAG symbol with its description tooltip and styling class.
	- **`Comment`** (`{ text: string, onSave?: (text: string) => void }`) — Click-to-edit Markdown comment component switching between `CommentView` and `CommentInput`.
	- **`CommentView`** (`{ text: string, onEdit?: () => void }`) — Renders a Markdown comment to DOM.
	- **`CommentInput`** (`{ text: string, onSave: (nextText: string) => void, onCancel: () => void }`) — ProseMirror-powered Markdown editor for move comments.

## Types
- **`ChessState`** — `{ pgn: Game<PgnNodeData>[], cursor: ChessPath }`
- **`ChessPath`** (`number[]`) — Addresses a specific game and move node within `ChessState`:
  - `path[0]` is the index of the game in `state.pgn`.
  - `path.slice(1)` walks `node.children[index]` from the game's root node (`0` for the mainline continuation, `1+` for variations).
- **`Selected`** — `{ game: Game<PgnNodeData>, position: Position, node: Node<PgnNodeData> }`
- **`NAGInfo`** — `{ description: string, symbol: string, className?: string }` (exported `NAG` type from `src/NAG.ts`).

For example, given two games in a PGN, a `ChessPath` resolves as follows:

```pgn
1. e4 e5 (1...c5 2. Nc3) 2. Nf3 Nc6 *

1. d4 d5 2. Nf3 Nf6 *
```

| `ChessPath`    | Position                            |
| -------------- | ----------------------------------- |
| `[0]`          | Starting position of game 1         |
| `[0, 0]`       | Game 1 after `1. e4`                |
| `[0, 0, 0]`    | Game 1 after `1. e4 e5` (mainline)  |
| `[0, 0, 1]`    | Game 1 after `1. e4 c5` (variation) |
| `[0, 0, 1, 0]` | Game 1 after `1. e4 c5 2. Nc3`      |
| `[1]`          | Starting position of game 2         |
| `[1, 0, 0]`    | Game 2 after `1. d4 d5`             |

## Configs, Annotations & Markdown
- **`DefaultConfig`** / **`AnalysisConfig`** — Default `@lichess-org/chessground` configurations (`src/Configs.ts`).
- **`NAGs`** / **`NAGInfo`** — Lookup table of standard NAG numbers to `{ description, symbol, className? }` (`src/NAG.ts`).

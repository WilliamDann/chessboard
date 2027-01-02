# API Reference

## Context
- **`ChessContext`** (`pgn?: string`, `children: ReactNode`) — Initializes `ChessState` via `useReducer` and provides `ChessStateContext` and `ChessDispatchContext`. Defaults to a single empty game when `pgn` is omitted or empty.
- **`ChessStateContext`** / **`ChessDispatchContext`** — Underlying React contexts holding `ChessState | null` and `Dispatch<ChessAction> | null`.
- **`CommentComponentsProvider`** (`{ components: CommentComponents, children: ReactNode }`) — Provides custom `Comment` and `CommentInput` components via `CommentComponentsContext` (defaults to plain-text comment rendering and a `<textarea>` editor).
- **`CommentComponentsContext`** / **`useCommentComponents(): CommentComponents`** — Context and hook for reading the active `{ Comment, CommentInput }` components (`CommentProps`, `CommentInputProps`, `CommentComponents`, `CommentComponentsProviderProps`).

## Hooks
- **`useSelected(): Selected`** — Returns `{ game, position, node }` for the current `cursor`.
- **`useChessState(): ChessState`** — Returns the current `{ pgn, cursor }` state (must be called inside `ChessContext`).
- **`useChessDispatch(): Dispatch<ChessAction>`** — Returns the reducer `dispatch` function (must be called inside `ChessContext`).
- **`useChessActions()`** — Returns memoized action helpers bound to the current state and `dispatch`:

| `useChessActions()`                               | Description                                                                                                          |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `select(to: ChessPath)`                           | Move the cursor to `to`.                                                                                             |
| `addMove(move: Move)`                             | Play a legal `chessops` `Move` from the selected position (or select an existing matching child move).               |
| `addGame(game: Game<PgnNodeData>)`                | Append a `chessops` game to `pgn`.                                                                                   |
| `addGames(games: Game<PgnNodeData>[])`            | Append multiple `chessops` games to `pgn`.                                                                           |
| `addPosition(position: Position)`                 | Create a new game starting from `position` and append it.                                                            |
| `removeGame(gameIndex: number)`                   | Remove a game by index (resets to a default game if the last game is removed).                                       |
| `trim(to?: 'start' \| 'end')`                     | Trim before cursor (`'start'`, updating `FEN`/`SetUp`), after cursor (`'end'`), or delete the selected move node.    |
| `trimBefore()`                                    | Shorthand for `trim('start')`.                                                                                       |
| `trimAfter()`                                     | Shorthand for `trim('end')`.                                                                                         |
| `reorder(toIndex: number)`                        | Move the selected variation to `toIndex` among its siblings (`0` promotes to mainline).                              |
| `header(key: string, value: string \| undefined)` | Set or delete a PGN header on the selected game.                                                                     |
| `update(data: Partial<PgnNodeData>)`              | Merge `data` onto the selected move node.                                                                            |
| `comment(value: string)`                          | Replace the selected move's comments with `[value]`.                                                                 |
| `command(value: string)`                          | Append `value` to the selected move's comments.                                                                      |
| `nags(values: number[])`                          | Set the selected move's Numeric Annotation Glyphs.                                                                   |

## Components
- **`ChessGame`** — Prepackaged layout combining `Chessboard` and `MoveTree` (must be rendered inside a `ChessContext`).
- **`Chessboard`** — Context-connected chessboard that renders the `useSelected()` position and dispatches `addMove` on piece moves.
- **`MoveTree`** — Renders the active game's move tree, variations, comments, NAGs, and a game selector when multiple games are loaded.
	- **`Line`** / **`Move`** (`sameMoveProps`, `MoveProps`) — Memoized building blocks used by `MoveTree` to render lines, variations, and individual moves.
	- **`NAG`** (`{ symbol: number, tooltip?: boolean }`) — Renders a NAG symbol (or fallback tag icon) with an optional description tooltip and styling class.

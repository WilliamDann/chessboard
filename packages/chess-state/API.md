# API Reference

## State
- **`ChessState`** — `{ pgn: Game<PgnNodeData>[], cursor: ChessPath }`
- **`createChessState(pgn?: string): ChessState`** — Parses `pgn` with `chessops/pgn` and initializes `{ pgn, cursor: [0] }`. Defaults to `[defaultGame()]` when `pgn` is omitted or empty.

## Reducer & Actions
- **`chessReducer(state: ChessState, action: ChessAction): ChessState`** — Pure reducer that applies a `ChessAction` to `ChessState`. When mutating a game's move tree, it uses `copyGamePath` so only nodes along the active path receive new object references.
- **`ChessAction`** — Discriminated union of all actions handled by `chessReducer`:

| `ChessAction`                                                        | Description                                                                                                                   |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `{ action: 'select', to: ChessPath }`                                | Move `cursor` to `to`.                                                                                                        |
| `{ action: 'addMove', move: Move }`                                  | Play a legal `chessops` `Move` from the selected position (or select an existing matching child move).                        |
| `{ action: 'addGame', game: Game<PgnNodeData> }`                     | Append a `chessops` game to `pgn`.                                                                                            |
| `{ action: 'addGames', games: Game<PgnNodeData>[] }`                 | Append multiple `chessops` games to `pgn`.                                                                                    |
| `{ action: 'removeGame', gameIndex: number }`                        | Remove a game by index and reset `cursor` to `[0]` (resets `pgn` to `[defaultGame()]` if the last game is removed).           |
| `{ action: 'trim', to?: 'start' \| 'end' }`                          | Trim before cursor (`'start'`, updating `FEN`/`SetUp`), after cursor (`'end'`), or delete the selected move node (`undefined`). |
| `{ action: 'reorder', toIndex: number }`                             | Move the selected variation to `toIndex` among its siblings (`0` promotes to mainline).                                       |
| `{ action: 'header', key: string, value: string \| undefined }`      | Set or delete a PGN header on the selected game (`undefined` deletes `key`).                                                  |
| `{ action: 'update', data: Partial<PgnNodeData>, path?: ChessPath }` | Merge `data` onto the selected move node (or `path` when provided).                                                           |

- **`ChessActionOf<T extends ChessAction['action']>`** — Extracts the member of `ChessAction` matching `action: T`.
- **`copyGamePath(state: ChessState, path: number[]): { state: ChessState, node: Node<PgnNodeData> }`** — Shallow-copies only the selected game and the move nodes along `path` from the game's root, returning the updated `ChessState` and the copied target `node`.

## Paths & Selection
- **`ChessPath`** (`number[]`) — Addresses a specific game and move node within `ChessState`:
  - `path[0]` is the index of the game in `state.pgn`.
  - `path.slice(1)` walks `node.children[index]` from the game's root node (`0` for the mainline continuation, `1+` for variations).
- **`Selected`** — `{ game: Game<PgnNodeData>, position: Position, node: Node<PgnNodeData> }`
- **`getSelectedGame(state: ChessState): { game: Game<PgnNodeData>, position: Position }`** — Returns the game at `state.cursor[0]` and its starting `Position`.
- **`getSelectedPosition(position: Position, node: Node<PgnNodeData>, path: ChessPath): { node: Node<PgnNodeData>, position: Position }`** — Walks `path` from `node` and `position`, returning the resolved move node and position.
- **`getSelected(state: ChessState): Selected`** — Resolves `{ game, position, node }` for `state.cursor`.
- **`getPath(state: ChessState, path: ChessPath): Selected`** — Resolves `{ game, position, node }` for an explicit `path`.
- **`samePath(a: ChessPath, b: ChessPath): boolean`** — Returns `true` when two `ChessPath` arrays are identical.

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

## NAGs
- **`NAGs`** — Lookup table (`Record<number, NAG>`) mapping standard Numeric Annotation Glyph numbers to `{ description, symbol, className? }`.
- **`NAG`** / **`NAGInfo`** — `{ description: string, symbol: string, className?: string }`.

# API Reference

## Exports and styles

The package root exports `Analysis`, the components, `ChessContext`, the state/action hooks, `useChessActions`, `chessReducer`, and related state/path types and helpers. See `src/index.ts` and `src/components/index.ts` for the current export lists.

The components import their styles from adjacent CSS files, and `Analysis` imports `src/components/analysis.css`. The app bundler must support CSS imports. The TypeScript build emits JavaScript and type declarations but does not copy CSS, so include the component styles in any package or build pipeline consuming the generated output.

## API reference

The following APIs are exported from the package root (`"chessboard"`), unless marked as internal. Chess-related types such as `Move`, `Position`, `Game`, and `PgnNodeData` come from `chessops`.

### Context and state hooks

#### `<ChessContext>`

```tsx
type ChessContextProps = {
  pgn?: string;
  children: React.ReactNode;
};
```

`pgn` is parsed to initialize the game list. When it is missing or parses to no games, the provider creates one default game. The initial selected path is `[0]`. This is an initialization prop, not a controlled PGN value: changing `pgn` after the provider mounts does not reset its reducer state. To load another PGN as a fresh state, remount the provider (for example, with a different React `key`).

#### `useChessState()`

Returns the current state:

```ts
type ChessState = {
  games: Game<PgnNodeData>[];
  selected: PositionPath;
};
```

Use the selection with `lookup(games, selected)` to get the current game, move node, and `chessops` position. `PositionPath` is a `number[]`: its first entry is the game index and remaining entries are child indices in that game's move tree. Child `0` is the mainline continuation; later children represent alternatives.

#### `useChessDispatch()`

Returns React's `Dispatch<ChessStateAction>` for dispatching reducer actions directly. This is the lower-level option; application components will usually find `useChessActions()` more convenient.

#### `useChessActions()`

Returns methods that dispatch the corresponding `ChessStateAction`. Each method returns `void` (dispatches an action); read the resulting state with `useChessState()`.

| Method | Signature | Effect |
| --- | --- | --- |
| `select` | `(path: PositionPath) => void` | Select a game position or move. |
| `addMove` | `(move: Move) => void` | Add a legal move from the selected position and select the resulting node. |
| `addPosition` | `(position: Position) => void` | Add a game whose starting position is the supplied position. |
| `addGame` | `(game?: Game<PgnNodeData>) => void` | Add the supplied game, or a new empty game when omitted. |
| `addGames` | `(games: Game<PgnNodeData>[]) => void` | Append games to the state. An empty array makes no change. |
| `updateNode` | `(path: PositionPath, data: Partial<PgnNodeData>) => void` | Merge metadata into a move node; at a game-root path, updates game comments. |
| `deleteGame` | `(index: number) => void` | Delete a game by index. The state keeps at least one game. |
| `deleteVariation` | `(path: PositionPath) => void` | Delete a move-tree node and its continuation at the given path. |
| `trimBefore` | `(path: PositionPath) => void` | Remove earlier moves so the selected move becomes the first move; adjusts the start position when needed. |
| `trimAfter` | `(path: PositionPath) => void` | Remove all continuations after the selected position. |
| `setHeader` | `(key: string, value: string \| null) => void` | Set a PGN header on the selected game; `null` removes it. |
| `reorderVariation` | `(path: PositionPath, toIndex: number) => void` | Move a child line among its siblings; index `0` is the mainline. |
| `promoteVariation` | `(path: PositionPath) => void` | Move the specified line to sibling index `0` (make it the mainline). |
| `moveVariationUp` | `(path: PositionPath) => void` | Move the specified line one sibling slot toward index `0`. |
| `moveVariationDown` | `(path: PositionPath) => void` | Move the specified line one sibling slot toward the end. |

`updateNode` and variation methods expect valid paths. The reducer generally leaves state unchanged for invalid operations or illegal moves rather than reporting an error to the caller.

### Reducer and path helpers

The package exports `chessReducer`, `ChessState`, and `ChessStateAction` for consumers who want to integrate or inspect the reducer directly. `ChessStateAction` is a discriminated union of:

| Action | Required fields | Purpose |
| --- | --- | --- |
| `select` | `path` | Change the selected position. |
| `add` | One of `move`, `position`, `game`, `games`, or none | Add a move, starting position, game(s), or empty game. |
| `update` | `path`, `data` | Update node metadata or game-root comments. |
| `reorder` | `path`, `toIndex` | Reorder a child line. |
| `delete` | `path` | Delete a game when path is `[gameIndex]`, otherwise delete a move-tree node. |
| `trim` | `path`, `side: "before" \| "after"` | Remove moves before or after a selected move/position. |
| `header` | `key`, `value` | Set or remove a PGN header on the selected game. |

The path utilities are exported as well:

- `gameAt(games, path)` returns the game identified by the first path index.
- `lookup(games, path)` returns `{ game, position, node }` after replaying the path's SAN moves from that game's starting position.
- `PositionPath` is the path type described above.

These helpers assume paths and PGN moves are valid; `lookup` can throw for invalid paths, starting positions, or SAN.

### Components

The components listed here are exported from the package root through `src/components/index.ts`, except `SideToMove`, which is currently an internal component used by `Analysis`.

Prop shapes below describe how to use the components. Apart from `Editor`, the component prop types are not separately exported as named types.

| Component | Props | Behavior |
| --- | --- | --- |
| `Analysis` | None | Ready-made analysis layout: board, side-to-move indicator, move tree, keyboard navigation, and editors. Requires `<ChessContext>` above it. |
| `ArrowNavigation` | `children: ReactNode`; `className?: string` | Focusable wrapper that handles arrow keys to navigate the selected line and variations. Requires context. |
| `Chessboard` | None | Reads the selected position and annotations from context, then wires them to `Chessground`. Board moves and drawing changes update the selected node. Requires context. |
| `Chessground` | See detailed props below. | Lower-level React wrapper around the Chessground API. It can be used independently when its FEN, config, shapes, and callbacks are supplied. |
| `CommentEditor` | None | Reads and edits comments on the selected move or game root. Requires context. |
| `EditorRow` | `editors: Editor[]`; `panelPlacement?: "above" \| "below"` | Renders buttons for editor panels and shows the active editor. `panelPlacement` defaults to `"below"`. |
| `GameSelector` | None | Selects games, adds an empty game, adds a game from FEN, and removes games (while retaining at least one). Requires context. |
| `HeaderEditor` | None | Adds, edits, and removes headers on the selected game. It validates starting-position headers and the move line before applying changes. Requires context. |
| `ImportExport` | None | Displays PGN for all games and FEN for the selected position; validates and appends pasted PGN games. Requires context. |
| `Move` | `path: PositionPath`; `variation?: boolean`; `onSelected?: () => void` | Displays a move, move number, NAGs, and comment. `path` must point to a move node, not the game root. Requires context. |
| `MoveTree` | None | Renders the selected game's main line and variations, wiring move selection to context. Requires context. |
| `MoveTreeNode` | `path: PositionPath`; `onSelected: (path: PositionPath) => void` | Renders one move-tree branch and its continuations. Requires context. |
| `NAGEditor` | None | Adds/removes NAG annotations on the selected move and searches the available annotations. At a game-root position there is no move to annotate. Requires context. |
| `Tray` | `children: ReactNode` | Simple layout wrapper for editor controls; it does not read chess context itself. |
| `VariationEditor` | None | Promotes, reorders, or deletes the selected variation; trims before/after the selected position; or forks it into a new game. Requires context. |
| `SideToMove` *(internal)* | None | Displays an indicator for the side to move at the selected position. Used by `Analysis`; not exported from the package root. |

#### `Editor` type

`Editor` is exported alongside `EditorRow`:

```ts
type Editor = {
  label: string;
  icon: React.ReactNode;
  editor: React.ReactNode;
};
```

#### `Chessground` props

The accepted prop shape is:

```ts
{
  fen: string;
  config: Config;
  shapes: DrawShape[];
  onShapesChange: (shapes: DrawShape[]) => void;
  onMove: (origin: Key, destination: Key, metadata: MoveMetadata) => void;
};
```

`Config`, `DrawShape`, `Key`, and `MoveMetadata` are types from `@lichess-org/chessground`. The wrapper derives side to move and legal destinations from `fen`, updates Chessground when the inputs change, and includes a board-flip button.

### Other package-root exports

- `DefaultConfig` and `AnalysisConfig`: Chessground configurations from `src/Configs.ts`.
- `NAGs` and the `NAG` type: standard annotation symbols/descriptions from `src/NAG.ts`.
- The package's default export is `Analysis`.

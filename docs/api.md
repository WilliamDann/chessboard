# API Reference

Public exports are available from the package root, `"@williamdann/chessboard"`. Chess types such as `Move`, `Position`, `Game`, and `PgnNodeData` come from `chessops`.

## Context and hooks

### `<ChessContext>`

| Prop | Type | Description |
| --- | --- | --- |
| `pgn` | `string` (optional) | PGN used to initialize the game list. If omitted or no games parse, a default game is created. |
| `children` | `ReactNode` | Components that use the chess context. |

The initial selection is `[0]`. `pgn` is an initialization value, not a controlled prop; changing it does not reset mounted state. Remount the provider to start from new PGN.

### Hooks

| Export | Returns | Use |
| --- | --- | --- |
| `useChessState()` | `ChessState` | Read the current games and selected path. |
| `useChessDispatch()` | `Dispatch<ChessStateAction>` | Dispatch raw reducer actions. |
| `useChessActions()` | Action methods | Dispatch common operations with named helpers. |

All hooks require a `<ChessContext>` ancestor.

## State and actions

```ts
type ChessState = {
  games: Game<PgnNodeData>[];
  selected: PositionPath;
};

type PositionPath = number[];
```

The first path index selects a game; remaining indices select child moves. Child `0` is the main line. An array containing only the game index selects its starting position.

### `useChessActions()` methods

Each method dispatches an action and returns `void`.

| Method | Effect |
| --- | --- |
| `select(path: PositionPath)` | Select a game position or move. |
| `addMove(move: Move)` | Add a legal move from the selection and select the new node. |
| `addPosition(position: Position)` | Add a game starting at the given position. |
| `addGame(game?: Game<PgnNodeData>)` | Add a supplied game or an empty game. |
| `addGames(games: Game<PgnNodeData>[])` | Append games; an empty list does nothing. |
| `updateNode(path: PositionPath, data: Partial<PgnNodeData>)` | Merge PGN node data; at `[gameIndex]`, updates game comments. |
| `setHeader(key: string, value: string \| null)` | Set a header on the selected game; `null` removes it. |
| `deleteGame(index: number)` | Delete a game, retaining at least one game. |
| `deleteVariation(path: PositionPath)` | Delete a move-tree node and its continuation. |
| `trimBefore(path: PositionPath)` | Make the selected move the first move, updating the start position if needed. |
| `trimAfter(path: PositionPath)` | Remove continuations after the selected position. |
| `reorderVariation(path: PositionPath, toIndex: number)` | Move a child line among siblings; index `0` is the main line. |
| `promoteVariation(path: PositionPath)` | Move a line to sibling index `0`. |
| `moveVariationUp(path: PositionPath)` / `moveVariationDown(path: PositionPath)` | Move a line one sibling slot toward the start or end. |

Illegal moves and some invalid move-tree paths leave state unchanged. Paths are not uniformly validated: `select(path)` stores the path as given, while operations that resolve a game may throw for an invalid game index. `lookup()` throws for invalid paths, starting positions, or SAN, so callers should pass valid paths.

### Reducer and path helpers

- `chessReducer(state, action)` is the exported reducer.
- `ChessStateAction` is the action union: `select`, `add`, `update`, `reorder`, `delete`, `trim`, and `header`.
- `gameAt(games, path)` returns the game at the first path index.
- `lookup(games, path)` returns `{ game, position, node }` for a path. It can throw for invalid paths, starting positions, or SAN.

`add` accepts one of `move`, `position`, `game`, or `games`; with none of those fields, it adds an empty game. `delete` removes a game for a one-entry path, otherwise it removes a move-tree node.

## Components

All components below are exported from the package root, except `SideToMove`, which is internal to `Analysis`. Unless noted, components that show or edit game data require `<ChessContext>` and accept no props.

| Component | Purpose / props |
| --- | --- |
| `Analysis` | Ready-made analysis layout: board, move tree, navigation, and editors. |
| `ArrowNavigation` | Adds arrow-key move navigation. Props: `children`, optional `className`. |
| `Chessboard` | Context-connected board with move and drawing updates. |
| `Chessground` | Lower-level board wrapper; see its props below. Does not use context. |
| `CommentEditor` | Edit comments on the selected move or game. |
| `EditorRow` | Editor panel buttons. Props: `editors`, optional `panelPlacement` (`"above"` or `"below"`, default `"below"`). |
| `GameSelector` | Select, add, or remove games; create a game from FEN. |
| `HeaderEditor` | Add, edit, and remove selected-game PGN headers. |
| `ImportExport` | Show PGN and current FEN; validate and append imported PGN games. |
| `Move` | Display one move and its NAGs/comments. Props: required `path`, optional `variation`, optional `onSelected`. Path must point to a move. |
| `MoveTree` | Render the selected game's main line and variations. |
| `MoveTreeNode` | Render a move branch. Props: required `path` and `onSelected(path)`. |
| `NAGEditor` | Search and toggle NAG annotations on the selected move. |
| `Tray` | Layout wrapper. Prop: `children`; no context required. |
| `VariationEditor` | Promote/reorder/delete variations, trim a line, or fork a position into a game. |
| `SideToMove` *(internal)* | Side-to-move indicator used by `Analysis`; not exported. |

### `EditorRow` item type

`Editor` is exported with `EditorRow`:

```ts
type Editor = {
  label: string;
  icon: ReactNode;
  editor: ReactNode;
};
```

### `Chessground` props

| Prop | Type | Purpose |
| --- | --- | --- |
| `fen` | `string` | Current position. |
| `config` | `Config` | Chessground configuration. |
| `shapes` | `DrawShape[]` | Current board arrows and shapes. |
| `onShapesChange` | `(shapes: DrawShape[]) => void` | Called when drawings change. |
| `onMove` | `(origin: Key, destination: Key, metadata: MoveMetadata) => void` | Called after a board move. |

`Config`, `DrawShape`, `Key`, and `MoveMetadata` are types from `@lichess-org/chessground`. The wrapper derives legal destinations and side to move from FEN, and includes a flip-board button.

## Other exports

- `DefaultConfig` and `AnalysisConfig`: Chessground configurations.
- `NAGs` and type `NAG`: annotation symbols and descriptions.
- The package's default export is `Analysis`.

Components import CSS files from source. Ensure your app bundler supports CSS imports and that your package pipeline includes those files; the TypeScript build does not copy CSS to `dist`.

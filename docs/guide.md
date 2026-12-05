# Developer Guide

This guide explains the main concepts behind the library and the role each one plays. For exact exports, signatures, and props, see the [API Reference](api.md).

## The pieces at a glance

The library separates chess data, state management, and presentation:

| Piece | Role |
| --- | --- |
| `chessops` | Represents chess positions and PGN games, parses moves, and checks legality. |
| `ChessContext` | Makes the current games and selected position available to React components. |
| `chessReducer` | Applies requested changes to games, move trees, and selection. |
| `Chessboard` and `MoveTree` | Present and interact with the current game state. |
| `Chessground` | Draws and handles interaction with the board; it does not use the chess context. |
| `Analysis` | Combines the board, move tree, navigation, and editors into a ready-made interface. |

The intended flow is: a component reads the current state, requests a change through an action, the reducer updates the state, and React renders the result.

## 1. Games and move trees are the data model

The `games` field is an array of `chessops` PGN games. A game contains headers, comments, and a move tree. Each move-tree node stores move data such as SAN, comments, and NAG annotations; its children are the possible next moves.

The first child (`children[0]`) is treated as the main line. Additional children are variations. This is why the library can represent several games and multiple continuations without flattening the PGN into a move list.

## 2. `ChessState` tracks the games and current position

The shared state has two fields:

```ts
type ChessState = {
  games: Game<PgnNodeData>[];
  selected: PositionPath;
};
```

`games` holds the data model. `selected` identifies which game and position the UI should show. A `PositionPath` is an array of child indices: the first number is the game index, and each following number selects a child in the move tree.

- `[0]` selects the starting position of the first game.
- `[0, 0]` selects the position after the first child move in that game.
- `[0, 1]` selects the position after the first variation at that point.

`lookup(games, path)` resolves a path to its game, move-tree node, and chess position. It starts from the game's PGN starting position and replays the moves along the path. Paths passed to state-aware components and actions should therefore refer to real games and nodes.

## 3. `ChessContext` provides shared state

`ChessContext` owns the state and makes it available to descendant components. It parses optional PGN when the provider is first mounted; if no games are parsed, it creates an empty game. The initial selection is `[0]`.

```tsx
import { Analysis, ChessContext } from "chessboard";

export function ChessApp() {
  return (
    <ChessContext>
      <Analysis />
    </ChessContext>
  );
}
```

The `pgn` prop is an initialization value, not a controlled value. Changing it after mount does not replace the current games. Remount the provider to initialize from different PGN. Hooks and state-aware components must be descendants of the same provider.

## 4. Hooks read state and request changes

`useChessState()` lets a component read `games` and `selected`. `useChessActions()` provides named methods for common changes, such as selecting a position, adding a move, editing a node, managing variations, or updating headers.

For example, a control can return to the selected game's starting position:

```tsx
import { useChessActions, useChessState } from "chessboard";

function StartButton() {
  const { selected } = useChessState();
  const actions = useChessActions();

  return <button onClick={() => actions.select([selected[0]])}>Start</button>;
}
```

Components request changes rather than editing PGN nodes directly. The named actions dispatch to `chessReducer`; `useChessDispatch()` is available when you need to dispatch a raw action instead. See [State and actions](api.md#state-and-actions) for the full list.

## 5. The reducer applies changes to the game data

`chessReducer` is the state transition point. It handles selection, adding games or moves, updating node data, editing headers, deleting games or variations, trimming lines, and reordering variations.

For a move, the reducer resolves the selected position, checks that the move is legal, and adds or reuses the corresponding child node. It then updates `selected` to point to that node. Other context consumers rerender from the updated state.

## 6. The board and move tree are views of the same selection

`Chessboard` uses `lookup()` to get the selected position, converts it to FEN, and passes it to `Chessground`. A move made on the board is sent through `useChessActions().addMove()`, so it follows the same reducer path as other state changes.

`Chessground` is the lower-level board wrapper. It receives FEN, configuration, shapes, and callbacks as props; it can be used without `ChessContext` if you connect it to your own state.

The board's drawn arrows and square markers are stored in PGN comment directives on the selected game or move. `MoveTree` and its `MoveTreeNode` and `Move` components render the selected game's main line and variations. Selecting a move updates the same `selected` path that drives the board.

## 7. Compose the ready-made interface or build your own

`Analysis` is a composition of reusable pieces:

- `Chessboard`, `SideToMove`, and `MoveTree` present the position and game line.
- `ArrowNavigation` adds keyboard navigation around its children.
- `GameSelector`, `CommentEditor`, `NAGEditor`, `VariationEditor`, `HeaderEditor`, and `ImportExport` provide editing tools.
- `EditorRow` and `Tray` arrange editor panels and layout.

Use only the pieces you need for a smaller custom interface:

```tsx
import { ChessContext, Chessboard, MoveTree } from "chessboard";

function CompactChessUI() {
  return (
    <ChessContext>
      <Chessboard />
      <MoveTree />
    </ChessContext>
  );
}
```

The import/export editor serializes the current games to PGN and appends valid imported games to the state. The TypeScript build does not copy CSS to `dist`; ensure your app's bundler supports the CSS imports used by the components and includes the required styles.

For component props, reducer action types, and every public export, continue to the [API Reference](api.md).

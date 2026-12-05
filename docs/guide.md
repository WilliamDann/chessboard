# Developer Guide

This guide explains how the chess components share state, how moves flow from the board into the game tree, and how to compose a chess UI from the provided components. The examples follow the implementation in `src/components` and `src/context`.

## Architecture at a glance

The main data flow is:

1. `ChessContext` initializes state from PGN (or creates an empty game) and provides it to its descendants.
2. UI components read the current games and selected position with `useChessState()`.
3. Components request changes through `useChessActions()`.
4. `chessReducer` applies each action and returns the next state.
5. React renders the board, move tree, and editors from that updated state.

`Analysis` is one complete layout using this system. It is not the state provider: wrap it, or your own component composition, in `ChessContext`.

## Start with the shared context

The components that show or edit a game need to live under `ChessContext`:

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

`ChessContext` accepts optional PGN text. It uses that text to initialize the game list; when no games are loaded, it starts with one empty game:

```tsx
<ChessContext pgn={initialPgn}>
  <Analysis />
</ChessContext>
```

The provider is separate from the UI so that it can also wrap a custom layout. The `pgn` prop seeds state during initialization; it is not a controlled value that automatically replaces state on every prop change.

## Understand the state: games and a selected path

The shared `ChessState` is:

```ts
type ChessState = {
  games: Game<PgnNodeData>[];
  selected: PositionPath;
};
```

- `games` is an array of `chessops` PGN games. Moves are represented as a tree, so alternate lines are stored alongside the main line.
- `selected` is a path into that tree. Its first number is the game index; each following number selects a child move. `[0]` selects the starting position of the first game, and `[0, 0, 0]` follows the first child twice.

Use `lookup` to resolve a path into its game, move-tree node, and chess position. `SideToMove.tsx` follows this pattern:

```tsx
import { lookup, useChessState } from "chessboard";

function SideToMove() {
  const { games, selected } = useChessState();
  const { position } = lookup(games, selected);

  return <span>{position.turn} to move</span>;
}
```

Deriving the current position from the shared path avoids separate, potentially out-of-sync state for the board, move list, and editors.

## The reducer is the state transition layer

`src/context/ChessReducer.ts` defines the action types and routes each action to a focused helper. Actions cover selecting a path, adding moves/games/positions, updating node data, reordering or deleting a variation, trimming a line, and editing a PGN header.

Examples of reducer actions are:

```ts
{ type: "select", path: [0, 0] }
{ type: "add", move }
{ type: "update", path: [0, 0], data: { comments: [] } }
```

For example, `src/context/add.ts` looks up the current position when adding a move, rejects illegal moves, converts a legal move to SAN, and adds or reuses the corresponding child in the move tree. The `select` helper changes the selected path. Other helpers make their specific tree or metadata changes.

This centralizes the game mutations: UI components request changes rather than directly editing PGN nodes.

## Context hooks and action helpers

`src/context/ChessContext.tsx` uses React's `useReducer` with `chessReducer`. It provides state and dispatch through separate React contexts:

- `useChessState()` reads the current `ChessState`.
- `useChessDispatch()` exposes the raw reducer dispatch function.
- `useChessActions()` wraps dispatch in named methods for common UI operations.

The context hooks throw an error if used outside `<ChessContext>`. Most UI components should use `useChessActions()` rather than dispatching raw action objects:

```tsx
import { useChessActions, useChessState } from "chessboard";

function GameControls() {
  const { selected } = useChessState();
  const actions = useChessActions();

  return (
    <button onClick={() => actions.select([selected[0]])}>
      Go to the start of this game
    </button>
  );
}
```

Action helpers include `select`, `addMove`, `addPosition`, `addGame`, `addGames`, `updateNode`, `setHeader`, `deleteGame`, `deleteVariation`, `trimBefore`, `trimAfter`, `reorderVariation`, `promoteVariation`, `moveVariationUp`, and `moveVariationDown`.

## Connect a board gesture to the game tree

`src/components/Chessboard.tsx` resolves the selected position, converts it to FEN, and passes it to the lower-level `Chessground` wrapper. When Chessground reports a move, the component converts its square names into a `chessops` move and calls `actions.addMove`:

```tsx
const state = useChessState();
const actions = useChessActions();
const { game, node, position } = lookup(state.games, state.selected);
const fen = makeFen(position.toSetup());

return (
  <Chessground
    fen={fen}
    config={AnalysisConfig}
    shapes={shapes}
    onShapesChange={handleShapesChange}
    onMove={(origin, destination) => {
      actions.addMove({
        from: parseSquare(origin),
        to: parseSquare(destination),
      } as Move);
    }}
  />
);
```

The reducer validates and records the move. The updated state then causes the board and other subscribed components to render from the new selection. `Chessground.tsx` wraps the Chessground API and handles FEN, legal destinations, board configuration, and drawing callbacks; `Chessboard.tsx` connects those callbacks to the chess context.

## Build a move tree and editors from the same state

`src/components/MoveTree.tsx` reads `games` and `selected` from context and renders `MoveTreeNode` components for the game's main line and variations. Selecting a move calls `actions.select(path)`. `ArrowNavigation.tsx` uses the same path and `lookup` helpers to provide keyboard navigation.

Editors follow the same read-and-dispatch pattern:

- `CommentEditor.tsx` resolves the selected node's comments and calls `actions.updateNode(...)` when submitted.
- `VariationEditor.tsx` uses the selected path to identify a branch to promote, reorder, delete, or trim.
- `GameSelector.tsx` selects, adds, and removes games.
- `HeaderEditor.tsx` edits PGN headers.
- `ImportExport.tsx` reads and applies PGN text.
- `NAGEditor.tsx` edits move annotations.

You can use these components directly or use the hooks and helpers in custom components. Keep the provider above every component that uses one of the context hooks.

## Use `Analysis` as a complete example

`src/components/Analysis.tsx` composes reusable pieces into a complete analysis interface. It puts the board and move tree into an arrow-key navigation region, then places game, comment, annotation, variation, header, and PGN editors in a tray:

```tsx
import { MessageCircle, Clipboard, Tags, GitBranch, ListChevronsDownUp } from "lucide-react";

<ArrowNavigation className="analysis-panel">
  <div className="analysis-board">
    <Chessboard />
    <SideToMove />
  </div>
  <MoveTree />
</ArrowNavigation>

<Tray>
  <EditorRow panelPlacement="above" editors={[
    { label: "Games", icon: <ListChevronsDownUp />, editor: <GameSelector /> },
    { label: "Comment", icon: <MessageCircle />, editor: <CommentEditor /> },
    { label: "Annotation", icon: <span aria-hidden="true">!?</span>, editor: <NAGEditor /> },
    { label: "Variations", icon: <GitBranch />, editor: <VariationEditor /> },
    { label: "Headers", icon: <Tags />, editor: <HeaderEditor /> },
    { label: "Import/Export", icon: <Clipboard />, editor: <ImportExport /> },
  ]} />
</Tray>
```

The complete component wraps this in a `<main>` and imports `analysis.css`. Since all these parts read or update the same context, selecting a move updates the board, move tree, side-to-move indicator, and editor contents together.

## Compose a custom layout

Only use the pieces your UI needs. All state-aware pieces must remain under the same provider:

```tsx
import { ChessContext, Chessboard, MoveTree } from "chessboard";

function CompactChessUI() {
  return (
    <ChessContext>
      <div className="chess-layout">
        <Chessboard />
        <MoveTree />
      </div>
    </ChessContext>
  );
}
```

## API reference

For provider props, hooks, reducer actions, path helpers, and component props, see the separate [API Reference](api.md).

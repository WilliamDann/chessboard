# Developer Guide

This guide shows how the chess state, reducer, and UI components fit together. For signatures and the full component list, see the [API Reference](api.md).

## Wrap your UI in `ChessContext`

`ChessContext` owns the shared game state. Pass optional PGN to seed it; otherwise it creates one empty game.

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

`Analysis` is a ready-made UI, not a provider. You can wrap your own components instead. The `pgn` prop initializes the state; changing it later does not reset the game.

## How state flows

1. `ChessContext` initializes `{ games, selected }` and provides it to descendants.
2. Components read it with `useChessState()`.
3. Components request changes with `useChessActions()` (or raw `useChessDispatch()`).
4. `chessReducer` applies each action; React renders the updated state.

The reducer centralizes changes to games and move trees. Components do not edit PGN nodes directly.

## State and position paths

```ts
type ChessState = {
  games: Game<PgnNodeData>[];
  selected: PositionPath;
};
```

`selected` is a path: the first number is the game index; each remaining number selects a child move. `[0]` means the first game's starting position; `[0, 0]` means its first move. Child index `0` is the main line; later indices are variations.

Use `lookup` to get the position at a path:

```tsx
const { games, selected } = useChessState();
const { game, node, position } = lookup(games, selected);
```

## Read and update state

Use `useChessActions()` for common operations:

```tsx
function StartButton() {
  const { selected } = useChessState();
  const actions = useChessActions();

  return <button onClick={() => actions.select([selected[0]])}>Start</button>;
}
```

The actions cover selecting moves, adding games and moves, editing comments or headers, and managing variations. See the [API Reference](api.md#state-and-actions) for all methods. Context hooks must be called inside `<ChessContext>`.

## How a board move is recorded

`Chessboard.tsx` looks up the selected position, converts it to FEN, and passes it to `Chessground`. On a board move, it converts the source and destination squares to a `chessops` move and calls `actions.addMove(...)`.

The reducer checks that the move is legal, stores it in the PGN move tree, and updates the selection. The board and other context consumers then render the new position. `Chessground` is the lower-level board wrapper; `Chessboard` connects it to chess state.

## Compose the interface

`Analysis.tsx` combines:

- `Chessboard` and `SideToMove` for the current position
- `MoveTree` and `ArrowNavigation` for move selection and keyboard navigation
- `GameSelector`, `CommentEditor`, `NAGEditor`, `VariationEditor`, `HeaderEditor`, and `ImportExport` for editing

For a smaller UI, use only the components you need:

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

All state-aware components must be descendants of the same provider. For component props, reducer actions, and other exports, continue to the [API Reference](api.md).

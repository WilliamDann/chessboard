# Developer Guide

This guide focuses on the library's state model: what `ChessContext` owns, how actions describe changes, and how the reducer applies them. The UI components are consumers of that model, not the center of it. For exact exports and signatures, see the [API Reference](api.md).

## The mental model

The library has three main parts:

1. **Game data** is represented by `chessops` PGN games and their move trees.
2. **`ChessState`** holds the games and identifies the currently selected position.
3. **`ChessContext` and `chessReducer`** make that state available to React and apply requested changes.

The flow is: a caller reads state, dispatches an action, the reducer returns the next state, and consumers render from it. The model can be used through the React context, or the exported reducer can be called directly by code that manages state another way.

## Game data: games contain move trees

The state stores an array of `chessops` PGN games. Each game has headers, comments, and a move tree. Nodes store move data such as SAN, comments, and NAG annotations. A node's children represent the possible continuations from that move.

The first child (`children[0]`) is the main line; later children are variations. This tree structure preserves alternate lines as part of the game data rather than treating a game as one flat sequence.

## State: games plus a selected path

The central state shape is:

```ts
import type { Game, PgnNodeData } from "chessops/pgn";
import type { PositionPath } from "@williamdann/chessboard";

type ChessState = {
  games: Game<PgnNodeData>[];
  selected: PositionPath;
};
```

`games` is the data being edited. `selected` is a path to the current game position. A `PositionPath` begins with a game index; each remaining number selects a child in that game's move tree:

- `[0]` selects the starting position of the first game.
- `[0, 0]` selects the position after the main-line first move.
- `[0, 1]` selects the position after the first variation at the game's start.

The path points to the position *after* the moves it contains. `lookup(games, path)` resolves it to `{ game, node, position }`: it starts at the game's PGN starting position and replays each selected move. This helper is how consumers translate a compact selection into the chess data they need.

## `ChessContext`: React access to state and dispatch

`ChessContext` owns a `useReducer` instance and provides its state and dispatch function to descendants. `useChessState()` reads the state; `useChessDispatch()` exposes raw reducer dispatch. These hooks must be called below the provider.

The optional `pgn` prop initializes the game list when the provider mounts. If it is omitted or yields no games, the provider creates one empty game. The initial selection is `[0]`. `pgn` is not a controlled prop: changing it later does not replace mounted state. Remount the provider to initialize from different PGN.

```tsx
import { Analysis, ChessContext } from "@williamdann/chessboard";

export function ChessApp() {
  return (
    <ChessContext>
      <Analysis />
    </ChessContext>
  );
}
```

`Analysis` in this example is just a consumer of the provider; it does not own or create the shared state.

## Actions: describe the requested change

`useChessActions()` is a convenience layer over raw dispatch. Its methods turn common operations into reducer actions: select a path, add a move or game, update node data, change headers, delete or trim a line, and reorder variations.

For example, selecting the start of the current game changes only the selection:

```tsx
import { useChessActions, useChessState } from "@williamdann/chessboard";

function StartButton() {
  const { selected } = useChessState();
  const actions = useChessActions();

  return <button onClick={() => actions.select([selected[0]])}>Start</button>;
}
```

Actions return `void`; the new state is observed through `useChessState()` on render. Components should request changes through actions rather than editing game nodes directly. Use raw `useChessDispatch()` when you need an action that the convenience methods do not provide. See [State and actions](api.md#state-and-actions) for the action types and full method list.

## Reducer: apply actions to the model

`chessReducer(state, action)` is the transition point for changes. It routes the action to the relevant operation and returns the next `ChessState`. The reducer handles selection, adding games and moves, updating node data, editing headers, deleting games or variations, trimming lines, and reordering variations.

For example, adding a move follows this path:

1. Resolve `state.selected` to the current game and chess position.
2. Check that the requested move is legal in that position.
3. Convert the move to SAN and add or reuse a matching child in the move tree.
4. Return a state whose selection points to the resulting node.

The board does not maintain a separate authoritative position. It displays the position derived from the state, so after the reducer returns the new state, every consumer of the context can render consistently.

Reducer operations generally return new state and replace updated game/tree structures rather than having UI components mutate PGN nodes. Invalid paths are not uniformly handled: some operations no-op, while others can throw when resolving a game or position. Callers should use valid paths; see the [path helper details](api.md#reducer-and-path-helpers).

## UI components: one set of consumers

The supplied React components demonstrate one way to build an interface over this state model:

- `Chessboard` resolves the selected position, passes its FEN to `Chessground`, and sends board moves back through `addMove()`.
- `MoveTree` renders the game's main line and variations; selecting a move dispatches a selection action.
- Editors dispatch actions to update comments, NAGs, headers, games, or variations.
- `Analysis` composes those pieces into a ready-made interface.

These components are optional. You can use the context and reducer with your own UI, or use individual state-aware components beneath `ChessContext`. `Chessground` is a lower-level board wrapper that accepts FEN and callbacks directly and does not depend on the context.

The board's arrows and square markers are stored in PGN comment directives on the selected game or move. The import/export editor serializes the current games to PGN and appends valid imported games to the state. Components import CSS alongside their source; the TypeScript build does not copy CSS to `dist`, so your app's bundler must support those imports and include the styles.

For component props, all public exports, and detailed action signatures, continue to the [API Reference](api.md).

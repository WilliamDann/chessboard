# @williamdann/chess-state

## Installation

`npm i @williamdann/chess-state`

This package is part of a larger library `@williamdann/chessboard`

## Why

`chessops` and `chessground` are used by [lichess](https://github.com/lichess-org) for chess game state and board rendering.

This library exists because I found myself re-implementing a few patterns using `chessops` and `chessground` in tandem:

1. **Putting board & game state in `useContext`** (called a [ChessContext](../chess-ui/src/Context.tsx) in `@williamdann/chess-ui`). Additional components like a [Move Tree](../chess-ui/src/components/MoveTree.tsx) or [Chessboard](../chess-ui/src/components/Chessboard.tsx) can simply use a hook ([`useChessState`](../chess-ui/src/hooks/useChessState.tsx)) to get the state they need, rather than passing it through props.

2. **Driving `chessops` via `useReducer`.** `chessops` mutates game state in-place, which can be tricky in React. Replacing too much data can cause excess re-renders and too little data can cause react to skip re-rendering changed data. Moving that logic to a reducer avoids code duplication and mistakes based on in-place updates.

## How

State is stored in [`ChessContext`](../chess-ui/src/Context.tsx) as a [`ChessState`](./src/State.ts) object (`{ pgn, cursor }`), where `pgn` is an array of `chessops` `Game<PgnNodeData>` objects and `cursor` is a [`ChessPath`](./src/Path.ts) (`number[]`):

- `cursor[0]` selects the active game in `pgn`.
- `cursor.slice(1)` selects a move node by child index from the game's root (e.g. `[0, 0, 1]` selects the first variation after `1. e4`, since `0` is the mainline).

When [`chessReducer`](./src/reducer/Reducer.ts) mutates the move tree, [`copyGamePath`](./src/reducer/copyGamePath.ts) copies only the nodes along the active path so React sees new object references for changed branches while memoized move components skip unchanged siblings.

![React Profiler showing memoized MoveTreeLine components skipping re-renders](../../assets/move-tree-memoization.jpeg)
## API Reference
See [API.md](./API.md) for the full API reference.

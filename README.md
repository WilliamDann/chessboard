# Chessboard

![Chessboard and annotated move tree](./assets/preview.png)

Library for using [`chessops`](https://github.com/niklasf/chessops) and [`chessground`](https://github.com/lichess-org/chessground) in React.

See a live example at [https://williamdann.github.io/analysis](https://williamdann.github.io/analysis).

## Installation 

You can install this library via NPM.

`npm i @williamdann/chessboard`

## Why

`chessops` and `chessground` are used by [lichess](https://github.com/lichess-org) for chess game state and board rendering.

This library exists because I found myself re-implementing a few patterns using `chessops` and `chessground` in tandem:

1. **Putting board & game state in `useContext`** (called a [ChessContext](./src/Context.tsx) here). Additional components like a [Move Tree](./src/components/MoveTree.tsx) or [Chessboard](./src/components/Chessboard.tsx) can simply use a hook ([`useChessState`](./src/hooks/useChessState.tsx)) to get the state they need, rather than passing it through props.

2. **Driving `chessops` via `useReducer`.** `chessops` mutates game state in-place, which can be tricky in React. Replacing too much data can cause excess re-renders and too little data can cause react to skip re-rendering changed data. Moving that logic to a reducer avoids code duplication and mistakes based on in-place updates.

## How

State is stored in [`ChessContext`](./src/Context.tsx) as a [`ChessState`](./src/State.ts) object (`{ pgn, cursor }`), where `pgn` is an array of `chessops` `Game<PgnNodeData>` objects and `cursor` is a [`ChessPath`](./src/Path.ts) (`number[]`):

- `cursor[0]` selects the active game in `pgn`.
- `cursor.slice(1)` selects a move node by child index from the game's root (e.g. `[0, 0, 1]` selects the first variation after `1. e4`, since `0` is the mainline).

When [`chessReducer`](./src/reducer/Reducer.ts) mutates the move tree, [`copyGamePath`](./src/reducer/copyGamePath.ts) copies only the nodes along the active path so React sees new object references for changed branches while memoized move components skip unchanged siblings.

![React Profiler showing memoized MoveTreeLine components skipping re-renders](./assets/move-tree-memoization.jpeg)

## Usage
Below are a few examples of using this library.

### Basic ChessGame
Simply import `ChessContext`, and include any UI components you wish to use inside it:

```tsx
import { ChessContext, ChessGame } from '@williamdann/chessboard'
import '@williamdann/chessboard/style.css'

export function App() {
  return (
    <ChessContext>
      <ChessGame />
    </ChessContext>
  )
}
```

![ChessGame example](./assets/example.png)

The library ships with a [Chessboard](./src/components/Chessboard.tsx) and [MoveTree](./src/components/MoveTree.tsx) that are packaged in the [ChessGame](./src/components/ChessGame.tsx) component.

An example project can be seen [here](./examples/basic/).

### Building a Component
You can use the `useSelected` hook, for example, to get the currently selected position:

```tsx
import { ChessContext, ChessGame, useSelected } from '@williamdann/chessboard'
import '@williamdann/chessboard/style.css'

function SideToMove() {
  const { position } = useSelected()
  return <p>Side to move: {position.turn}</p>
}

export function App() {
  return (
    <ChessContext>
      <SideToMove />
      <ChessGame />
    </ChessContext>
  )
}
```

An example project of this can be seen [here](./examples/side-to-move/).

## API Reference
See [API.md](./API.md) for the full API reference.

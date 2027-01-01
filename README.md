# Chessboard

![Chessboard and annotated move tree](./assets/preview.png)

Library for using [`chessops`](https://github.com/niklasf/chessops) and [`chessground`](https://github.com/lichess-org/chessground) in React.

See a live example at [https://williamdann.github.io/analysis](https://williamdann.github.io/analysis).

## Installation 

You can install this library via NPM.

`npm i @williamdann/chessboard`

## Packages

`@williamdann/chessboard` combines and re-exports four workspace packages:

- [`@williamdann/chess-state`](./packages/chess-state/) — Headless game state, PGN path addressing, reducer actions, and NAGs built on `chessops`.
- [`@williamdann/chess-board`](./packages/chess-board/) — React wrapper and default configs for `chessground`.
- [`@williamdann/chess-ui`](./packages/chess-ui/) — React `ChessContext`, hooks, move tree, and prebuilt chess UI components.
- [`@williamdann/chess-comments`](./packages/chess-comments/) — ProseMirror-powered Markdown comment editor and renderer.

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

The library ships with a [Chessboard](./packages/chess-ui/src/components/Chessboard.tsx) and [MoveTree](./packages/chess-ui/src/components/MoveTree.tsx) that are packaged in the [ChessGame](./packages/chess-ui/src/components/ChessGame.tsx) component.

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


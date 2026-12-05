# Chessboard

Reusable React components for interactive chess UIs. The project combines [Chessground](https://github.com/lichess-org/chessground) for the board with [`chessops`](https://github.com/niklasf/chessops) for positions and PGN game data.

## Features

- Interactive chessboard connected to a shared game state.
- React context and reducer for selecting positions and editing games.
- Reusable board, move-tree, navigation, and editor components.
- A ready-made analysis interface.

## Quick start

React 19 is a peer dependency. For local development, install dependencies and build the package:

```sh
npm install
npm run build
```

Wrap the provided UI in `ChessContext`. Optionally pass PGN to seed the initial game state:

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

`ChessContext` creates an empty game if no PGN games are loaded; pass a `pgn` prop to initialize it from PGN text. You can also compose a custom layout from exported components such as `Chessboard` and `MoveTree`.

## Documentation

See the [Developer Guide](docs/guide.md) for the state model, reducer and context flow, and examples for building a custom chess UI. The separate [API Reference](docs/api.md) documents context hooks, reducer actions, path helpers, and component props.

## Development

```sh
npm run build
npm test
```

The build emits JavaScript and type declarations to `dist/`. The test script runs the build and Node's test runner over `test/*.test.mjs` (add tests at that path to use it).

Components import CSS alongside their source files, and `Analysis` imports its own layout stylesheet. The TypeScript build does not copy CSS, so make sure your app or package pipeline includes the required styles and supports CSS imports.

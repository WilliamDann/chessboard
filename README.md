# Chessboard

Reusable React components for interactive chess UIs. The project combines [`chessground`](https://github.com/lichess-org/chessground) for the board with [`chessops`](https://github.com/niklasf/chessops) for positions and PGN game data.

![Analysis component demo](docs/analysis-demo.png)

## Features

- Interactive chessboard connected to a shared game state.
- React context and reducer for selecting positions and editing games.
- Reusable board, move-tree, navigation, and editor components.
- A ready-made analysis interface.

## Install

React 19 is a peer dependency. In a React 19 project, install the package with:

```sh
npm install chessboard
```

If you are starting a new React app, install React and React DOM as well:

```sh
npm install chessboard react@^19 react-dom@^19
```

## Quick start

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
```

The build emits JavaScript and type declarations to `dist/`, and copies the component styles alongside the compiled files. `npm pack` and `npm publish` run this build automatically.

The components import CSS from the package, including Chessground's board styles. Use an app bundler that supports CSS imports (such as Vite) so these styles and the referenced Chessground assets are included in your app.

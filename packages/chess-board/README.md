# @williamdann/chess-board

## Installation

`npm i @williamdann/chess-board`

## Why

React Wrapper for [`chessground`](https://github.com/lichess-org/chessground).

Exists as part of a larger library `@williamdann/chessboard`.

## Props

`Chessground` accepts `ChessgroundProps`:

- **`fen: string`** — FEN string of the position to render.
- **`config: Config`** — `@lichess-org/chessground` configuration.
- **`onMove: (origin: Key, dest: Key, meta: MoveMetadata) => void`** — Callback invoked after a move is played.

## Configs

- **`DefaultConfig`** / **`AnalysisConfig`** — Default `@lichess-org/chessground` configurations (`src/Configs.ts`).

import { ChessContext, ChessGame } from "@williamdann/chessboard";
import SideToMove from "./SideToMove";

const pgn = `[Event "Scholar's Mate"]
[White "Example White"]
[Black "Example Black"]
[Result "1-0"]

1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0

[Event "Italian Game"]
[White "Gioachino Greco"]
[Black "NN"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 *`;

export default function App() {
  return (
    <ChessContext pgn={pgn}>
      <div className="app">
        <header className="app__toolbar">
          <SideToMove />
        </header>
        <ChessGame />
      </div>
    </ChessContext>
  );
}

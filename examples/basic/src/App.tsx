import { ChessContext, ChessGame } from "@williamdann/chessboard";

const pgn = `[Event "Italian Game"]
[White "Gioachino Greco"]
[Black "NN"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 { A classic gambit line. } Nxe4 8. O-O Bxc3 (8... Nxc3 9. bxc3 Bxc3 10. Qb3 $1) 9. d5 $1 *

[Event "Queen's Gambit"]
[White "Example White"]
[Black "Example Black"]
[Result "*"]

1. d4 d5 2. c4 e6 3. Nc3 Nf6 *`;

export default function App() {
  return (
    <ChessContext pgn={pgn}>
      <ChessGame />
    </ChessContext>
  );
}

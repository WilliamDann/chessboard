import Chessboard from "./Chessboard";
import MoveTree from "./MoveTree";

import "./font.css";
import "./ChessGame.css";

/** Displays a chessboard and its synchronized move tree inside a ChessContext. */
export default function ChessGame() {
  return (
    <div className="chess-game">
      <main className="chess-game__layout">
        <section className="chess-game__board" aria-label="Chess board">
          <Chessboard />
        </section>
        <aside className="chess-game__move-tree" aria-label="Move tree">
          <MoveTree />
        </aside>
      </main>
    </div>
  );
}

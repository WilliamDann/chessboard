import type { Game, PgnNodeData } from "chessops/pgn";

import { startingPosition } from "chessops/pgn";

import useSelected from "../hooks/useSelected";

import { MemoComments } from "./Comments";
import { MemoMoveTreeLine } from "./Line";
import { useChessDispatch } from "../hooks/useChessDispatch";
import { useChessState } from "../hooks/useChessState";

import './tree.css'

function formatGameLabel(game: Game<PgnNodeData>, index: number): string {
  const white = game.headers.get("White")?.trim();
  const black = game.headers.get("Black")?.trim();
  const chapter = game.headers.get("ChapterName")?.trim();
  const event = game.headers.get("Event")?.trim();

  if (white && black && white !== "?" && black !== "?")
    return `${index + 1}. ${white} – ${black}`;
  if (chapter && chapter !== "?")
    return `${index + 1}. ${chapter}`;
  if (event && event !== "?")
    return `${index + 1}. ${event}`;
  return `Game ${index + 1}`;
}

export default function MoveTree() {
  const { pgn, cursor } = useChessState();
  const dispatch = useChessDispatch();
  const { game } = useSelected();
  const [mainline, ...variations] = game.moves.children;
  const initialPosition = startingPosition(game.headers);
  if (initialPosition.isErr)
    throw initialPosition.error;

  const initialMove = {
    moveNumber: initialPosition.value.fullmoves,
    turn: initialPosition.value.turn,
    showMoveNumber: true,
  };

  return (
    <div className='move-tree'>
      {pgn.length > 1 && (
        <div className='move-tree__games'>
          <select
            className='move-tree__game-select'
            aria-label='Active game'
            value={cursor[0]}
            onChange={(e) => dispatch({ action: 'select', to: [Number(e.target.value)] })}
          >
            {pgn.map((item, index) => (
              <option key={index} value={index}>
                {formatGameLabel(item, index)}
              </option>
            ))}
          </select>
        </div>
      )}
      <MemoComments
        key={cursor[0]}
        path={[cursor[0]!]}
        comments={game.comments}
        addLabel='Add comment at start of game'
      />
      {mainline && <MemoMoveTreeLine
        path={[cursor[0], 0]}
        node={mainline}
        {...initialMove}
        variations={variations.map((node, index) => ({
          node,
          path: [cursor[0], index + 1],
          ...initialMove,
        }))}
      />}
    </div>
  )
}

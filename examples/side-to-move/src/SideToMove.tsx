import { useSelected } from "@williamdann/chessboard";
import "./SideToMove.css";

export default function SideToMove() {
  const { position } = useSelected();

  const turn = position.turn;
  const sideLabel = turn === "white" ? "White" : "Black";
  const winnerLabel = turn === "white" ? "Black" : "White";

  const isCheckmate = position.isCheckmate();
  const isStalemate = position.isStalemate();
  const isInsufficient = position.isInsufficientMaterial();
  const isCheck = position.isCheck();

  let statusText = `${sideLabel} to move`;
  let badge: string | null = null;
  let badgeTone: "check" | "over" | null = null;

  if (isCheckmate) {
    statusText = `${winnerLabel} wins by checkmate`;
    badge = "Checkmate";
    badgeTone = "over";
  } else if (isStalemate) {
    statusText = "Draw by stalemate";
    badge = "Stalemate";
    badgeTone = "over";
  } else if (isInsufficient) {
    statusText = "Draw — insufficient material";
    badge = "Draw";
    badgeTone = "over";
  } else if (isCheck) {
    badge = "Check";
    badgeTone = "check";
  }

  return (
    <div
      className={`side-to-move side-to-move--${turn}`}
      role="status"
      aria-live="polite"
    >
      <span className="side-to-move__swatch" aria-hidden="true" />
      <span className="side-to-move__label">{statusText}</span>
      <span className="side-to-move__move">Move {position.fullmoves}</span>
      {badge && (
        <span className={`side-to-move__badge side-to-move__badge--${badgeTone}`}>
          {badge}
        </span>
      )}
    </div>
  );
}

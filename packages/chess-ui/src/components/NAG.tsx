import { NAGs } from "@williamdann/chess-state";

import "./move.css";
import { Tooltip } from "./Tooltip";

type Props = {
  symbol: number
  tooltip?: boolean
}

function TagIcon({ label }: { label: string }) {
  return (
    <svg
      className="nag-tag-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <path d="M8.2 2H3.2A1.2 1.2 0 0 0 2 3.2v5a1.2 1.2 0 0 0 .35.85l4.95 4.95a1.2 1.2 0 0 0 1.7 0l5-5a1.2 1.2 0 0 0 0-1.7L9.05 2.35A1.2 1.2 0 0 0 8.2 2Z" />
      <circle cx="5.25" cy="5.25" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function NAG({ symbol, tooltip = true }: Props) {
  const nag = NAGs[symbol];
  const label = nag?.description ?? `NAG $${symbol}`;

  if (!nag || !nag.symbol) {
    const className = nag?.className ? `${nag.className} nag-tag` : "nag nag-tag";

    return (
      <Tooltip info={label} disabled={!tooltip}>
        <span className={className}>
          <TagIcon label={label} />
        </span>
      </Tooltip>
    );
  }

  return (
    <Tooltip info={label} disabled={!tooltip}>
      <span className={nag.className}>{nag.symbol}</span>
    </Tooltip>
  );
}

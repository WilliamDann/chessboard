import { NAGs } from "@williamdann/chess-state";

import "./move.css";
import { Tooltip } from "./Tooltip";

type Props = {
  symbol: number
}

export function NAG({ symbol }: Props) {
  const nag = NAGs[symbol];

  if (!nag)
    return <></>

  return (
    <Tooltip info={nag.description}>
      <span className={nag.className}>{nag.symbol}</span>
    </Tooltip>
  )
}

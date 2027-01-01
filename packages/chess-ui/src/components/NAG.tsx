import { NAGs } from "@williamdann/chess-state";

import "./move.css";

type Props = {
  symbol: number
}

export function NAG({ symbol }: Props) {
  const nag = NAGs[symbol];

  if (!nag)
    return <></>

  return (
    <span className={nag.className} title={nag.description}>{nag.symbol}</span>
  )
}

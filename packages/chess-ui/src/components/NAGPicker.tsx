import type { ReactNode } from "react";

import { useState, useMemo } from "react";

import { NAG } from "./NAG"
import { NAG as NAGType, NAGs } from "@williamdann/chess-state";

import './nag-picker.css'


type Props = {
  onSelect: (symbol: number) => void;
}

type RowProps = {
  number: number
  data: NAGType
  component: ReactNode
  onSelect: (symbol: number) => void;
}

/** row props for each NAGRow */
const NAG_ROWS: Omit<RowProps, 'onSelect'>[] = Object.entries(NAGs).map(([key, val]) => {
  const num = Number(key);
  return {
    number: num,
    data: val,
    component: <NAG symbol={num} tooltip={false} />,
  };
})

/** list row for NAG Picker */
function NAGRow({ number, data, component, onSelect }: RowProps) {
  return (
    <li className="nag-item">
      <button type="button" className="nag-row" onClick={() => onSelect(number)}>
        <span className="nag-number">{number}</span>
        <span className="nag-symbol">{component}</span>
        <span className="nag-desc">{data.description}</span>
      </button>
    </li>
  );
}

/** select a NAG Symbol from a list of options */
export function NAGPicker({ onSelect }: Props) {
  const [query, setQuery] = useState<string>("");
  const queried = useMemo(() => NAG_ROWS.filter(row => {
    if (!query) return true;

    const hasNum = row.number.toString().includes(query)
    const hasText = row.data.description.toLowerCase().includes(query.toLowerCase())
    const hasSymbol = row.data.symbol.includes(query)

    return hasNum || hasText || hasSymbol
  }), [query])

  return (
    <div className="nag-picker">
      <input
        type='search'
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search NAGs..."
        aria-label="Search NAGs"
      />
      <ul className="nag-list">
        {queried.length > 0 ? (
          queried.map((row) => (
            <NAGRow key={row.number} onSelect={onSelect} {...row} />
          ))
        ) : (
          <li className="nag-empty">No matching NAGs</li>
        )}
      </ul>
    </div>
  );
}

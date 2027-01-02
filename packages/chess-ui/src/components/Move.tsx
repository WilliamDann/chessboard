import type { ChildNode, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from '@williamdann/chess-state';

import { memo } from 'react'
import { NAGs, samePath } from '@williamdann/chess-state';
import { useChessDispatch } from '../hooks/useChessDispatch';

import { MemoComments } from './Comments';
import { NAG } from './NAG';
import { Tooltip } from './Tooltip'

import './move.css'

export type MoveProps = {
  node: ChildNode<PgnNodeData>
  path: ChessPath
  moveNumber: number
  turn: 'white' | 'black'
  showMoveNumber: boolean
}

export function sameProps(a: MoveProps, b: MoveProps) {
  return a.node === b.node &&
    samePath(a.path, b.path) &&
    a.moveNumber === b.moveNumber &&
    a.turn === b.turn &&
    a.showMoveNumber === b.showMoveNumber
}

function Move({ node, path, moveNumber, turn, showMoveNumber }: MoveProps) {
  const dispatch = useChessDispatch();
  const moveLabel = turn === 'white' ? `${moveNumber}.` : `${moveNumber}...`;

  return (
    <>
      <button type='button' className='move' onClick={() => dispatch({ action: 'select', to: path })}>
        {showMoveNumber && <span className='move-number'>{moveLabel}</span>} {node.data.san}
        {node.data.nags?.map(nag => <Tooltip info={NAGs[nag].description}> <NAG key={nag} symbol={nag} /> </Tooltip>)}
      </button>
      <MemoComments
        path={path}
        comments={node.data.comments}
        addLabel={`Add comment after ${node.data.san}`}
      />
    </>
  )
}

export const MemoMove = memo(Move, sameProps);

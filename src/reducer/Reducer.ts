import type { Move } from 'chessops'
import type { Game, PgnNodeData } from 'chessops/pgn'

import type { ChessState } from '../State';
import type { ChessPath } from '../Path';

import select from './select'
import addMove from './addMove';
import { addGame, addGames } from './addGame';
import removeGame from './removeGame';
import trim from './trim';
import reorder from './reorder';
import header from './header';
import update from './update';

export type ChessAction =
  | { action: 'select', to: ChessPath }

  | { action: 'addMove', move: Move }
  | { action: 'addGame', game: Game<PgnNodeData> }
  | { action: 'addGames', games: Game<PgnNodeData>[] }
  | { action: 'removeGame', gameIndex: number }

  | { action: 'trim', to?: 'start' | 'end' }
  | { action: 'reorder', toIndex: number }

  | { action: 'header', key: string, value: string | undefined }
  | { action: 'update', data: Partial<PgnNodeData>, path?: ChessPath }

export type ChessActionOf<T extends ChessAction['action']> =
  Extract<ChessAction, { action: T }>;

export function chessReducer(state: ChessState, action: ChessAction): ChessState {
  switch (action.action) {
    case 'select': return select(state, action);

    case 'addMove': return addMove(state, action);
    case 'addGame': return addGame(state, action);
    case 'addGames': return addGames(state, action);
    case 'removeGame': return removeGame(state, action);

    case 'trim': return trim(state, action);
    case 'reorder': return reorder(state, action);

    case 'header': return header(state, action);
    case 'update': return update(state, action);
  }
}

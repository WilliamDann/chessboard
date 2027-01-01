import { createElement } from 'react'
import {
  ChessContext as BaseChessContext,
  type ChessContextProps,
} from '@williamdann/chess-ui'
import { ChessCommentsProvider } from '@williamdann/chess-comments'

import '@williamdann/chess-ui/style.css'
import '@williamdann/chess-ui/font.css'
import '@williamdann/chess-comments/style.css'

export {
  ChessGame,
  Chessboard,
  MoveTree,
  Move,
  sameMoveProps,
  Line,
  NAG,
  ChessStateContext,
  ChessDispatchContext,
  CommentComponentsContext,
  CommentComponentsProvider,
  useCommentComponents,
  useChessState,
  useChessDispatch,
  useChessActions,
  useSelected,
} from '@williamdann/chess-ui'
export type {
  MoveProps,
  ChessContextProps,
  CommentProps,
  CommentInputProps,
  CommentComponents,
  CommentComponentsProviderProps,
} from '@williamdann/chess-ui'

export function ChessContext({ children, ...props }: ChessContextProps) {
  return createElement(
    ChessCommentsProvider,
    {
      children: createElement(BaseChessContext, { ...props, children }),
    },
  )
}

export {
  Chessground,
  DefaultConfig,
  AnalysisConfig,
} from '@williamdann/chess-board'
export type { ChessgroundProps } from '@williamdann/chess-board'

export {
  createChessState,
  getSelectedGame,
  getSelectedPosition,
  getSelected,
  getPath,
  samePath,
  chessReducer,
  copyGamePath,
  NAGs,
} from '@williamdann/chess-state'
export type {
  ChessState,
  ChessPath,
  Selected,
  ChessAction,
  ChessActionOf,
  NAGInfo,
} from '@williamdann/chess-state'

export {
  Comment,
  CommentView,
  CommentInput,
  ChessCommentsProvider,
  commentSchema,
  parseComment,
  serializeComment,
  renderCommentDOM,
} from '@williamdann/chess-comments'
export type { ChessCommentsProviderProps } from '@williamdann/chess-comments'

import type { ReactNode } from 'react'
import { CommentComponentsProvider } from '@williamdann/chess-ui'

import Comment from './Comment'
import CommentInput from './CommentInput'

export type ChessCommentsProviderProps = {
  children: ReactNode
}

/** Provides ProseMirror Markdown comment viewing and editing to chess-ui components. */
export function ChessCommentsProvider({ children }: ChessCommentsProviderProps) {
  return (
    <CommentComponentsProvider components={{ Comment, CommentInput }}>
      {children}
    </CommentComponentsProvider>
  )
}

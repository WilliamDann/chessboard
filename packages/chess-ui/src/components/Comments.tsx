import type { ChessPath } from '@williamdann/chess-state'

import { memo, useState } from 'react'
import { samePath } from '@williamdann/chess-state'
import { useChessDispatch } from '../hooks/useChessDispatch'
import { useCommentComponents } from '../CommentSlot'

export type CommentsProps = {
  comments?: string[]
  path: ChessPath
  addLabel: string
}

function sameProps(a: CommentsProps, b: CommentsProps) {
  return a.comments === b.comments &&
    a.addLabel === b.addLabel &&
    samePath(a.path, b.path)
}

function Comments({ comments, path, addLabel }: CommentsProps) {
  const dispatch = useChessDispatch()
  const { Comment, CommentInput } = useCommentComponents()
  const [addingComment, setAddingComment] = useState(false)

  const updateComment = (nextText: string, idx?: number) => {
    const nextComments = [...(comments ?? [])]

    if (idx === undefined) {
      setAddingComment(false)
      if (!nextText) return
      nextComments.unshift(nextText)
    } else if (nextText) {
      nextComments[idx] = nextText
    } else {
      nextComments.splice(idx, 1)
    }

    dispatch({
      action: 'update',
      path,
      data: { comments: nextComments.length ? nextComments : undefined },
    })
  }

  return (
    <>
      {!addingComment && (
        <button
          type='button'
          className='move-comment-cursor'
          aria-label={addLabel}
          title='Add comment'
          onClick={() => setAddingComment(true)}
        />
      )}
      {addingComment && (
        <CommentInput
          text=''
          onSave={(text) => updateComment(text)}
          onCancel={() => setAddingComment(false)}
        />
      )}
      {comments?.map((text, idx) => (
        <Comment
          key={`${idx}`}
          text={text}
          onSave={(text) => updateComment(text, idx)}
        />
      ))}
    </>
  )
}

export const MemoComments = memo(Comments, sameProps)

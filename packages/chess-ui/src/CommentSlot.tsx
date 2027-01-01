import type { ComponentType, ReactNode } from 'react'
import { createContext, memo, useContext, useState } from 'react'

export type CommentProps = {
  text: string
  onSave?: (text: string) => void
}

export type CommentInputProps = {
  text: string
  onSave: (nextText: string) => void
  onCancel: () => void
}

export type CommentComponents = {
  Comment: ComponentType<CommentProps>
  CommentInput: ComponentType<CommentInputProps>
}

function DefaultCommentInput({ text, onSave, onCancel }: CommentInputProps) {
  const [draft, setDraft] = useState(text)

  return (
    <div className="comment-editor">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        autoFocus
      />
      <div className="comment-editor__actions">
        <button type="button" className="comment-editor__button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="comment-editor__button" onClick={() => onSave(draft.trim())}>
          Save
        </button>
      </div>
    </div>
  )
}

const DefaultComment = memo(function DefaultComment({ text, onSave }: CommentProps) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <DefaultCommentInput
        text={text}
        onCancel={() => setEditing(false)}
        onSave={(nextText) => {
          onSave?.(nextText)
          setEditing(false)
        }}
      />
    )
  }

  return (
    <div className="comment" onClick={() => setEditing(true)}>
      {text}
    </div>
  )
})

const defaultCommentComponents: CommentComponents = {
  Comment: DefaultComment,
  CommentInput: DefaultCommentInput,
}

export const CommentComponentsContext = createContext<CommentComponents>(defaultCommentComponents)

export type CommentComponentsProviderProps = {
  components: CommentComponents
  children: ReactNode
}

export function CommentComponentsProvider({ components, children }: CommentComponentsProviderProps) {
  return (
    <CommentComponentsContext.Provider value={components}>
      {children}
    </CommentComponentsContext.Provider>
  )
}

export function useCommentComponents(): CommentComponents {
  return useContext(CommentComponentsContext)
}

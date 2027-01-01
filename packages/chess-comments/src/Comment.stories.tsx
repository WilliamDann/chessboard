import type { Meta, StoryObj } from '@storybook/react-vite'
import { parsePgn } from 'chessops/pgn'
import { expect, fireEvent } from 'storybook/test'
import { ChessContext, Move } from '@williamdann/chess-ui'
import '@williamdann/chess-ui/style.css'

import { ChessCommentsProvider } from './ChessCommentsProvider'

const pgn = `[Event "ProseMirror comment example"]
[Result "*"]

1. e4 {King's **pawn** opening} *`

const game = parsePgn(pgn)[0]
if (!game) throw new Error('Expected Comment story PGN to parse')

const e4 = game.moves.children[0]
if (!e4) throw new Error('Expected e4 in Comment story PGN')

const meta = {
  title: 'Comments/ProseMirror Comment',
  component: ChessCommentsProvider,
  tags: ['autodocs'],
  args: { children: null },
  render: () => (
    <ChessCommentsProvider>
      <ChessContext pgn={pgn}>
        <div style={{ padding: '1rem' }}>
          <Move node={e4} path={[0, 0]} moveNumber={1} turn="white" showMoveNumber />
        </div>
      </ChessContext>
    </ChessCommentsProvider>
  ),
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ChessCommentsProvider>

export default meta
type Story = StoryObj<typeof meta>

export const RenderedMarkdown: Story = {
  play: async ({ canvasElement }) => {
    const comment = canvasElement.querySelector('.comment')
    if (!comment) throw new Error('Expected Markdown comment to render')
    await expect(comment.querySelector('strong')).toHaveTextContent('pawn')
  },
}

export const ProseMirrorEditor: Story = {
  play: async ({ canvasElement }) => {
    const cursor = canvasElement.querySelector('.move-comment-cursor')
    if (!cursor) throw new Error('Expected comment cursor control to render')

    fireEvent.click(cursor)

    const editor = canvasElement.querySelector('.comment-editor .ProseMirror')
    if (!editor) throw new Error('Expected ProseMirror comment editor to open')
    await expect(editor).toHaveTextContent('')
  },
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'
import { Comment, CommentInput } from '@williamdann/chess-comments'
import '@williamdann/chess-comments/style.css'

import { CommentComponentsProvider } from '../CommentSlot'
import { ChessContext } from '../Context'
import { samplePgn } from './samplePgn'
import ChessGame from './ChessGame'

type ChessGameStoryArgs = { pgn?: string }

const meta = {
  title: 'Chess/Chess Game',
  component: ChessGame,
  render: ({ pgn }) => (
    <CommentComponentsProvider components={{ Comment, CommentInput }}>
      <ChessContext key={pgn ?? ''} pgn={pgn}>
        <ChessGame />
      </ChessContext>
    </CommentComponentsProvider>
  ),
  tags: ['autodocs'],
  args: { pgn: samplePgn },
  argTypes: {
    pgn: {
      control: 'text',
      description: 'PGN loaded into the board and move tree.',
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Combines a chessboard and synchronized move tree in a responsive two-column layout. Selecting a move in the tree updates the board.',
      },
    },
  },
} satisfies Meta<ChessGameStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

const multiGamePgn = `[Event "Game One"]
[White "Anderssen"]
[Black "Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 *

[Event "Game Two"]
[White "Morphy"]
[Black "Duke Karl"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 *

[Event "Study Chapter"]
[Result "*"]

1. d4 d5 2. c4 *`

export const OregonOpen2026: Story = {
  play: async ({ canvasElement }) => {
    const cursor = canvasElement.querySelector('button[aria-label="Add comment at start of game"]')
    if (!cursor)
      throw new Error('Expected the start-of-game comment cursor')

    fireEvent.click(cursor)

    const editor = canvasElement.querySelector('.comment-editor .ProseMirror')
    if (!editor)
      throw new Error('Expected ProseMirror comment editor to open')
    await expect(editor).toBeVisible()

    const cancel = Array.from(canvasElement.querySelectorAll('.comment-editor button')).find(btn => btn.textContent === 'Cancel')
    if (!cancel)
      throw new Error('Expected Cancel button')
    fireEvent.click(cancel)
  },
}

export const MultipleGames: Story = {
  args: { pgn: multiGamePgn },
  parameters: {
    docs: {
      description: {
        story: 'When the PGN contains multiple games, switching the active game in the move tree updates both the tree and the chessboard.',
      },
    },
  },
}

export const BlankEditor: Story = {
  args: { pgn: '' },
  parameters: {
    docs: {
      description: {
        story: 'Starts with an empty game at the starting position so you can enter moves on the board, branch variations, and add annotations.',
      },
    },
  },
}

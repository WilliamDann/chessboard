import type { Meta, StoryObj } from '@storybook/react-vite'

import { ChessContext } from '../Context'
import { samplePgn } from '../samplePgn'
import ChessGame from './ChessGame'

type ChessGameStoryArgs = { pgn?: string }

const meta = {
  title: 'Chess/Chess Game',
  component: ChessGame,
  render: ({ pgn }) => (
    <ChessContext pgn={pgn}>
      <ChessGame />
    </ChessContext>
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

export const OregonOpen2026: Story = {}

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

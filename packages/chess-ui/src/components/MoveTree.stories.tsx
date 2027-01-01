import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'

import { ChessContext } from '../Context'
import { useChessState } from '../hooks/useChessState'
import MoveTree from './MoveTree'

type MoveTreeStoryArgs = { pgn?: string }

const mainlinePgn = `[Event "Italian Game"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *`

const variationsPgn = `[Event "Lines and Variations"]
[Result "*"]

1. e4 e5 (1... c5 2. Nf3 d6) 2. Nf3 Nc6 (2... Nf6 3. Nxe5 d6) 3. Bb5 a6 *`

const blackToMovePgn = `[Event "Black to move"]
[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]
[Result "*"]

1... e5 2. Nf3 *`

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

function MoveTreeExample() {
  const { cursor } = useChessState()

  return (
    <div style={{ maxWidth: 'min(48rem, 90vw)' }}>
      <MoveTree />
      <div
        aria-live="polite"
        style={{ borderTop: '1px solid color-mix(in srgb, CanvasText 18%, transparent)', padding: '0.75rem 1rem' }}
      >
        Selected path: {cursor.join(' → ')}
      </div>
    </div>
  )
}

const meta = {
  title: 'Chess/Move Tree',
  component: MoveTree,
  tags: ['autodocs'],
  render: ({ pgn }) => (
    <ChessContext pgn={pgn}>
      <MoveTreeExample />
    </ChessContext>
  ),
  argTypes: {
    pgn: {
      control: 'text',
      description: 'PGN loaded into the surrounding ChessContext for this example.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Renders the selected game's moves as a clickable tree. The component reads the current game and cursor from ChessContext; render it inside a ChessContext provider.

MoveTree establishes the initial move number and side to move, Line recursively lays out the main line and branches, and Move renders a numbered SAN move and handles selection.

The tree follows the PGN's main line and displays alternate moves as indented variations. Move numbers account for the game's starting position, including PGNs that begin with Black to move. Clicking a move dispatches its path as the current selection, so other context-connected chess components can follow along.

 The story's pgn control is provided by its wrapper; it is not a prop on MoveTree itself. The tree currently displays the first game in the context.
        `,
      },
    },
  },
} satisfies Meta<MoveTreeStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const StartingPosition: Story = {
  args: { pgn: undefined },
  parameters: {
    docs: { description: { story: 'An empty game has no moves to display.' } },
  },
}

export const Mainline: Story = {
  args: { pgn: mainlinePgn },
  parameters: {
    docs: { description: { story: 'A straightforward game renders its main line in move order.' } },
  },
}

export const WithVariations: Story = {
  args: { pgn: variationsPgn },
  parameters: {
    docs: {
      description: {
        story: 'Alternate moves are indented beneath the position where they branch. Click a move to see its selected path update below the tree.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const moves = Array.from(canvasElement.querySelectorAll('.move'))
    const e5 = moves.find(move =>
      move.textContent?.trim().endsWith('e5'),
    )
    const c5 = moves.find(move =>
      move.textContent?.includes('c5'),
    )
    const c5Line = c5?.closest('.variation')
    if (!e5 || !c5 || !c5Line)
      throw new Error('Expected the mainline e5 move and Sicilian variation')

    await expect(c5Line).toHaveTextContent('Nf3')
    await expect(c5Line).toHaveTextContent('d6')
    expect(c5Line.parentElement).toBe(e5.parentElement)
    expect(e5.compareDocumentPosition(c5Line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(c5)

    await expect(canvasElement.querySelector('[aria-live="polite"]'))
      .toHaveTextContent('Selected path: 0 → 0 → 1')
  },
}

export const BlackToMove: Story = {
  args: { pgn: blackToMovePgn },
  parameters: {
    docs: { description: { story: 'Move numbering follows the PGN FEN when the game starts with Black to move.' } },
  },
}

export const MultipleGames: Story = {
  args: { pgn: multiGamePgn },
  parameters: {
    docs: {
      description: {
        story: 'When the PGN contains multiple games, a game selector appears at the top of the move tree.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const select = canvasElement.querySelector<HTMLSelectElement>('select[aria-label="Active game"]')
    if (!select)
      throw new Error('Expected the active game selector')

    await expect(select.options).toHaveLength(3)
    await expect(select.options[0].textContent).toBe('1. Anderssen – Kieseritzky')
    await expect(select.options[1].textContent).toBe('2. Morphy – Duke Karl')
    await expect(select.options[2].textContent).toBe('3. Study Chapter')

    fireEvent.change(select, { target: { value: '2' } })

    await expect(canvasElement.querySelector('[aria-live="polite"]'))
      .toHaveTextContent('Selected path: 2')
    await expect(canvasElement.querySelector('.move-tree'))
      .toHaveTextContent('c4')
  },
}

export const GameComment: Story = {
  args: {
    pgn: `[Event "Annotated Start"]
[Result "*"]

{Opening introduction.} 1. e4 e5 *`,
  },
  parameters: {
    docs: {
      description: {
        story: 'Comments at the start of a game render before the first move and can be added or edited there.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const comment = canvasElement.querySelector('.comment')
    const firstMove = canvasElement.querySelector('.move')
    if (!comment || !firstMove)
      throw new Error('Expected opening comment and first move to render')

    await expect(comment).toHaveTextContent('Opening introduction.')
    expect(comment.compareDocumentPosition(firstMove) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    const addStartCursor = canvasElement.querySelector('button[aria-label="Add comment at start of game"]')
    if (!addStartCursor)
      throw new Error('Expected the start-of-game comment cursor')

    fireEvent.click(addStartCursor)
    const textarea = canvasElement.querySelector<HTMLTextAreaElement>('.comment-editor textarea')
    if (!textarea)
      throw new Error('Expected the comment editor textarea')

    fireEvent.change(textarea, { target: { value: 'Preface' } })
    const save = Array.from(canvasElement.querySelectorAll('button')).find(btn => btn.textContent === 'Save')
    if (!save)
      throw new Error('Expected Save button')
    fireEvent.click(save)

    const comments = Array.from(canvasElement.querySelectorAll('.comment'))
    await expect(comments[0]).toHaveTextContent('Preface')
    await expect(comments[1]).toHaveTextContent('Opening introduction.')
  },
}

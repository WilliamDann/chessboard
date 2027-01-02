import type { Dispatch } from 'react';
import type { ChessAction } from '@williamdann/chess-state';

import preview from '../../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';
import { parsePgn } from 'chessops/pgn';

import { ChessDispatchContext } from '../Context';
import { MemoMoveTreeLine as Line } from './Line';
import './tree.css';

const mockDispatch = fn<Dispatch<ChessAction>>();

function parseLineArgs(pgn: string, moveNumber = 1, turn: 'white' | 'black' = 'white') {
  const [game] = parsePgn(pgn);
  const [mainline, ...variations] = game!.moves.children;

  return {
    node: mainline!,
    path: [0, 0],
    moveNumber,
    turn,
    showMoveNumber: true,
    variations: variations.map((variation, index) => ({
      node: variation,
      path: [0, index + 1],
      moveNumber,
      turn,
      showMoveNumber: true,
    })),
  };
}

const meta = preview.meta({
  component: Line,
  title: "Move Tree/Line",
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <ChessDispatchContext.Provider value={mockDispatch}>
        <div className="move-tree">
          <Story />
        </div>
      </ChessDispatchContext.Provider>
    ),
  ],
  argTypes: {
    node: { control: false },
    path: { control: false },
    variations: { control: false },
  },
  beforeEach: () => {
    mockDispatch.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component: "Recursively renders a mainline sequence of moves together with any branching variations."
      }
    }
  }
});

export const Primary = meta.story({
  args: parseLineArgs('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5'),
  parameters: {
    docs: {
      description: {
        story: "A mainline sequence of moves with automatic move numbering."
      }
    }
  }
});

export const WithVariations = meta.story({
  args: parseLineArgs('1. e4 e5 ( 1... c5 2. Nf3 d6 ) ( 1... e6 2. d4 d5 ) 2. Nf3 Nc6'),
  parameters: {
    docs: {
      description: {
        story: "Renders child variations in indented variation blocks while continuing the mainline."
      }
    }
  }
});

export const WithRootVariations = meta.story({
  args: parseLineArgs('1. e4 ( 1. d4 d5 2. c4 ) 1... e5 2. Nf3'),
  parameters: {
    docs: {
      description: {
        story: "Renders sibling variations passed through the top-level variations prop."
      }
    }
  }
});

export const AnnotatedLine = meta.story({
  args: parseLineArgs(
    '1. e4 { Best by test. } e5 2. Nf3 Nc6 3. Bc4 Bc5 $5 ( 3... Nf6 4. Ng5 $1 { Attacking f7. } ) 4. c3'
  ),
  parameters: {
    docs: {
      description: {
        story: "Combines inline comments, NAG glyphs, and branching variations."
      }
    }
  }
});

export const StartingFromBlackMove = meta.story({
  args: parseLineArgs('6... d5 7. Bb5 Ne4 8. cxd4 Bb6', 6, 'black'),
  parameters: {
    docs: {
      description: {
        story: "A line starting mid-game on Black's turn with an ellipsis move number."
      }
    }
  }
});

export const SelectMainlineAndVariationMove = meta.story({
  tags: ['!autodocs'],
  args: parseLineArgs('1. e4 e5 ( 1... c5 2. d4 ) 2. Nf3 Nc6'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /1\.\.\. c5/ }));
    await expect(mockDispatch).toHaveBeenLastCalledWith({
      action: 'select',
      to: [0, 0, 1],
    });

    await userEvent.click(canvas.getByRole('button', { name: /2\. d4/ }));
    await expect(mockDispatch).toHaveBeenLastCalledWith({
      action: 'select',
      to: [0, 0, 1, 0],
    });

    await userEvent.click(canvas.getByRole('button', { name: /2\. Nf3/ }));
    await expect(mockDispatch).toHaveBeenLastCalledWith({
      action: 'select',
      to: [0, 0, 0, 0],
    });
  },
  parameters: {
    docs: {
      description: {
        story: "Verifies recursive path computation when selecting moves in both variations and the mainline."
      }
    }
  }
});

export const AddCommentInVariation = meta.story({
  tags: ['!autodocs'],
  args: parseLineArgs('1. e4 e5 ( 1... c5 2. d4 ) 2. Nf3'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Add comment after c5' }));

    const input = canvas.getByRole('textbox');
    await userEvent.type(input, 'Sicilian Defense');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(mockDispatch).toHaveBeenCalledWith({
      action: 'update',
      path: [0, 0, 1],
      data: { comments: ['Sicilian Defense'] },
    });
  },
  parameters: {
    docs: {
      description: {
        story: "Verifies adding a comment on a move inside a variation dispatches an update for that variation's path."
      }
    }
  }
});

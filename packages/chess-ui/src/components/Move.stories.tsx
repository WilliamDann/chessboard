import type { Dispatch } from 'react';
import type { ChessAction } from '@williamdann/chess-state';

import preview from '../../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ChildNode, type PgnNodeData } from 'chessops/pgn';

import { ChessDispatchContext } from '../Context';
import { MemoMove as Move } from './Move';

const mockDispatch = fn<Dispatch<ChessAction>>();

function makeMoveNode(data: PgnNodeData): ChildNode<PgnNodeData> {
  return new ChildNode<PgnNodeData>(data);
}

const meta = preview.meta({
  component: Move,
  title: "Move Tree/Move",
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <ChessDispatchContext.Provider value={mockDispatch}>
        <Story />
      </ChessDispatchContext.Provider>
    ),
  ],
  argTypes: {
    node: { control: false },
    path: { control: false },
  },
  beforeEach: () => {
    mockDispatch.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component: "Displays a chess move inside the move tree."
      }
    }
  }
});

export const Primary = meta.story({
  args: {
    node: makeMoveNode({ san: 'e4' }),
    path: [0, 0],
    moveNumber: 1,
    turn: 'white',
    showMoveNumber: true,
  },
  parameters: {
    docs: {
      description: {
        story: "A white move displayed with its move number."
      }
    }
  }
});

export const BlackMoveWithNumber = meta.story({
  args: {
    node: makeMoveNode({ san: 'c5' }),
    path: [0, 0, 0],
    moveNumber: 1,
    turn: 'black',
    showMoveNumber: true,
  },
  parameters: {
    docs: {
      description: {
        story: "A black move prefixed with an ellipsis move number (e.g. at the start of a variation or after a comment)."
      }
    }
  }
});

export const BlackMoveInline = meta.story({
  args: {
    node: makeMoveNode({ san: 'e5' }),
    path: [0, 0, 0],
    moveNumber: 1,
    turn: 'black',
    showMoveNumber: false,
  },
  parameters: {
    docs: {
      description: {
        story: "A black move rendered immediately after white's move without repeating the move number."
      }
    }
  }
});

export const WithNAGs = meta.story({
  args: {
    node: makeMoveNode({ san: 'Nxd4', nags: [5] }),
    path: [0, 0, 0, 0],
    moveNumber: 7,
    turn: 'black',
    showMoveNumber: true,
  },
  parameters: {
    docs: {
      description: {
        story: "Renders inline numeric annotation glyphs (NAGs) alongside the move text."
      }
    }
  }
});

export const WithComments = meta.story({
  args: {
    node: makeMoveNode({
      san: 'e4',
      comments: ['Controls the center immediately.'],
    }),
    path: [0, 0],
    moveNumber: 1,
    turn: 'white',
    showMoveNumber: true,
  },
  parameters: {
    docs: {
      description: {
        story: "Displays move comments after the move button."
      }
    }
  }
});

export const SelectMove = meta.story({
  tags: ['!autodocs'],
  args: {
    node: makeMoveNode({ san: 'e4' }),
    path: [0, 0],
    moveNumber: 1,
    turn: 'white',
    showMoveNumber: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const moveButton = canvas.getByRole('button', { name: /1\. e4/ });

    await userEvent.click(moveButton);

    await expect(mockDispatch).toHaveBeenCalledWith({
      action: 'select',
      to: [0, 0],
    });
  },
  parameters: {
    docs: {
      description: {
        story: "Clicking the move dispatches a select action for its path."
      }
    }
  }
});

export const AddComment = meta.story({
  tags: ['!autodocs'],
  args: {
    node: makeMoveNode({ san: 'e4' }),
    path: [0, 0],
    moveNumber: 1,
    turn: 'white',
    showMoveNumber: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const addButton = canvas.getByRole('button', { name: 'Add comment after e4' });

    await userEvent.click(addButton);

    const input = canvas.getByRole('textbox');
    await userEvent.type(input, 'Strong opening move.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(mockDispatch).toHaveBeenCalledWith({
      action: 'update',
      path: [0, 0],
      data: { comments: ['Strong opening move.'] },
    });
  },
  parameters: {
    docs: {
      description: {
        story: "Clicking the comment cursor opens the comment input and dispatches an update action on save."
      }
    }
  }
});

export const CancelAddComment = meta.story({
  tags: ['!autodocs'],
  args: {
    node: makeMoveNode({ san: 'e4' }),
    path: [0, 0],
    moveNumber: 1,
    turn: 'white',
    showMoveNumber: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const addButton = canvas.getByRole('button', { name: 'Add comment after e4' });

    await userEvent.click(addButton);
    await expect(canvas.getByRole('textbox')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(canvas.queryByRole('textbox')).toBeNull();
    await expect(mockDispatch).not.toHaveBeenCalled();
  },
  parameters: {
    docs: {
      description: {
        story: "Canceling the comment input closes it without dispatching an update."
      }
    }
  }
});

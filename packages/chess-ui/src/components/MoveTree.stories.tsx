import '@williamdann/chess-comments/style.css';
import { Comment, CommentInput } from '@williamdann/chess-comments';

import preview from '../../../../.storybook/preview';
import { expect, userEvent, within } from 'storybook/test';

import { CommentComponentsProvider } from '../CommentSlot';
import { ChessContext } from '../Context';
import ChessGame from './ChessGame';
import MoveTree from './MoveTree';

const demoPgn = `[White "White"]
[Black "Black"]

{ Explore the Italian Game by clicking moves or playing new ones on the board. }
1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 ( 3... Nf6 { Two Knights Defense } 4. Ng5 $5 d5 5. exd5 Na5 ) 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 $1 { Equalizing immediately in the center. } *`;

const typographyPgn = `{ # The Italian Game

## Classical Variation

--- }
1. e4 { Controls the center and opens lines for the bishop and queen. } e5 2. Nf3 Nc6 3. Bc4 Bc5 $1 ( 3... Nf6 { Two Knights Defense } 4. Ng5 $5 d5 ) 4. c3 Nf6 5. d4 $1 exd4 6. cxd4 { White builds a classic pawn center. } *`;

const multiGamePgn = `[White "Kasparov, Garry"]
[Black "Topalov, Veselin"]

1. e4 d6 2. d4 Nf6 3. Nc3 g6 *

[White "Morphy, Paul"]
[Black "Duke Karl / Count Isouard"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 *`;

const meta = preview.meta({
  component: MoveTree,
  title: "Move Tree/MoveTree",
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <CommentComponentsProvider components={{ Comment, CommentInput }}>
        <Story />
      </CommentComponentsProvider>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: "Displays the active game's PGN move tree, game selector, and comments inside a ChessContext."
      }
    }
  }
});

export const Default = meta.story({
  render: () => (
    <ChessContext pgn={demoPgn}>
      <MoveTree />
    </ChessContext>
  ),
  parameters: {
    docs: {
      description: {
        story: "Renders a move tree with a start-of-game comment, variations, NAGs, and move comments."
      }
    }
  }
});

export const WithBoard = meta.story({
  render: () => (
    <ChessContext pgn={demoPgn}>
      <ChessGame />
    </ChessContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('region', { name: 'Chess board' })).toBeVisible();
    await expect(canvas.getByRole('complementary', { name: 'Move tree' })).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: /3\.\.\. Nf6/ }));
    await expect(canvas.getByText('Two Knights Defense')).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "Interactive Chessboard beside MoveTree synchronized through ChessContext. Click moves to jump to any position, play moves on the board to extend or branch lines, or click the cursor after a move to add comments."
      }
    }
  }
});

export const MultiGame = meta.story({
  render: () => (
    <ChessContext pgn={multiGamePgn}>
      <MoveTree />
    </ChessContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('combobox', { name: 'Active game' });

    await expect(canvas.getByRole('button', { name: 'd6' })).toBeVisible();
    await userEvent.selectOptions(select, '1');
    await expect(canvas.getByRole('button', { name: 'e5' })).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "When a PGN contains multiple games, MoveTree renders a selector to switch between them."
      }
    }
  }
});

export const Typography = meta.story({
  render: () => (
    <ChessContext pgn={typographyPgn}>
      <ChessGame />
    </ChessContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('region', { name: 'Chess board' })).toBeVisible();
    await expect(canvas.getByRole('complementary', { name: 'Move tree' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 1, name: 'The Italian Game' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Classical Variation' })).toBeVisible();
    await expect(canvas.getByRole('separator')).toBeVisible();
    await expect(canvas.getByText('Controls the center and opens lines for the bishop and queen.')).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "Demonstrates Markdown typography in the opening comment (`h1`, `h2`, and a `---` horizontal rule) beside the chessboard, followed by annotated moves, NAGs, and a variation."
      }
    }
  }
});

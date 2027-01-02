import preview from '../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';

import { CommentView } from './CommentView';

const mockEdit = fn<() => void>();

const meta = preview.meta({
  component: CommentView,
  title: 'Comments/CommentView',
  tags: ['autodocs'],
  args: {
    text: 'Controls the center immediately.',
    onEdit: mockEdit,
  },
  argTypes: {
    onEdit: { control: false },
  },
  beforeEach: () => {
    mockEdit.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component:
          'Renders a Markdown comment to DOM nodes and triggers editing when clicked.',
      },
    },
  },
});

export const Primary = meta.story({
  parameters: {
    docs: {
      description: {
        story: 'A single-paragraph comment rendered inline.',
      },
    },
  },
});

export const InlineFormatting = meta.story({
  args: {
    text: 'Plays **1. e4** with *tempo*; see [reference](#theory) for `mainline` notes.',
  },
  parameters: {
    docs: {
      description: {
        story: 'Supports bold, emphasis, inline code, and links.',
      },
    },
  },
});

export const MarkdownBlocks = meta.story({
  args: {
    text: [
      '# The Italian Game',
      '',
      '## Classical Variation',
      '',
      '---',
      '',
      '> White fights for d4 and eyes f7.',
      '',
      '* `3... Bc5` leads to quiet maneuvering',
      '* `3... Nf6` invites the Two Knights Defense',
    ].join('\n'),
  },
  parameters: {
    docs: {
      description: {
        story: 'Renders headings, horizontal rules, blockquotes, and lists.',
      },
    },
  },
});

export const ClickToEdit = meta.story({
  tags: ['!autodocs'],
  args: {
    text: 'Click to edit this note.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByText('Click to edit this note.'));
    await expect(mockEdit).toHaveBeenCalledOnce();
  },
  parameters: {
    docs: {
      description: {
        story: 'Clicking the rendered comment invokes onEdit.',
      },
    },
  },
});

export const LinkClickDoesNotEdit = meta.story({
  tags: ['!autodocs'],
  args: {
    text: 'Check [opening notes](#opening-notes) for details.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'opening notes' });
    link.addEventListener('click', (event) => event.preventDefault(), { once: true });

    await userEvent.click(link);
    await expect(mockEdit).not.toHaveBeenCalled();
  },
  parameters: {
    docs: {
      description: {
        story: 'Clicking a link inside a comment does not trigger edit mode.',
      },
    },
  },
});

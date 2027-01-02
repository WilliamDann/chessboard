import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Comment } from './Comment';

const mockSave = fn<(text: string) => void>();

const meta = preview.meta({
  component: Comment,
  title: 'Comments/Comment',
  tags: ['autodocs'],
  args: {
    text: 'Click this comment to edit it in **ProseMirror**.',
    onSave: mockSave,
  },
  argTypes: {
    onSave: { control: false },
  },
  beforeEach: () => {
    mockSave.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component:
          'Click-to-edit Markdown comment component that switches between CommentView and CommentInput.',
      },
    },
  },
});

export const Primary = meta.story({
  parameters: {
    docs: {
      description: {
        story: 'Displays the comment in read mode until clicked.',
      },
    },
  },
});

export const Interactive = meta.story({
  render: (args) => {
    const [text, setText] = useState(args.text);
    return (
      <Comment
        text={text}
        onSave={(nextText) => {
          setText(nextText);
          args.onSave?.(nextText);
        }}
      />
    );
  },
  args: {
    text: 'Click to edit this **live** comment and save your changes.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByText(/live/));

    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;
    await expect(editor).toBeVisible();

    await userEvent.type(editor, ' Updated.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(canvasElement.querySelector('.ProseMirror')).toBeNull();
    await expect(canvas.getByText(/Updated\./)).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: 'Stateful comment demonstrating the full click-to-edit, ProseMirror editing, and save cycle.',
      },
    },
  },
});

export const EditAndSave = meta.story({
  tags: ['!autodocs'],
  args: {
    text: 'Original comment.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByText('Original comment.'));

    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;
    await userEvent.type(editor, ' More detail.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(mockSave).toHaveBeenCalledWith('Original comment. More detail.');
    await expect(canvasElement.querySelector('.ProseMirror')).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story: 'Clicking the comment opens the ProseMirror editor and saving calls onSave and returns to view mode.',
      },
    },
  },
});

export const EditAndCancel = meta.story({
  tags: ['!autodocs'],
  args: {
    text: 'Unchanged comment.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByText('Unchanged comment.'));

    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;
    await userEvent.type(editor, 'Ignored ');
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));

    await expect(mockSave).not.toHaveBeenCalled();
    await expect(canvasElement.querySelector('.ProseMirror')).toBeNull();
    await expect(canvas.getByText('Unchanged comment.')).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: 'Canceling edit mode discards changes and returns to CommentView without calling onSave.',
      },
    },
  },
});

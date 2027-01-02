import preview from '../../../.storybook/preview';
import { expect, fn, userEvent, within } from 'storybook/test';

import { CommentInput } from './CommentInput';

const mockSave = fn<(nextText: string) => void>();
const mockCancel = fn<() => void>();

const meta = preview.meta({
  component: CommentInput,
  title: 'Comments/CommentInput',
  tags: ['autodocs'],
  args: {
    text: '',
    onSave: mockSave,
    onCancel: mockCancel,
  },
  argTypes: {
    onSave: { control: false },
    onCancel: { control: false },
  },
  beforeEach: () => {
    mockSave.mockClear();
    mockCancel.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component:
          'ProseMirror-powered Markdown editor for creating and editing move comments.',
      },
    },
  },
});

export const Primary = meta.story({
  parameters: {
    docs: {
      description: {
        story: 'Empty comment editor ready for typing.',
      },
    },
  },
});

export const WithInitialContent = meta.story({
  args: {
    text: 'Controls the **center** and opens lines for the *bishop* and `queen`.',
  },
  parameters: {
    docs: {
      description: {
        story: 'Pre-populated with inline Markdown formatting parsed into ProseMirror.',
      },
    },
  },
});

export const WithBlocksAndFormatting = meta.story({
  args: {
    text: [
      '# Opening Notes',
      '',
      '> Control the center before developing the flanks.',
      '',
      '* `1. e4` opens the kingside diagonal',
      '* `1. d4` claims central space',
    ].join('\n'),
  },
  parameters: {
    docs: {
      description: {
        story: 'Renders headings, blockquotes, lists, and inline code inside the editor.',
      },
    },
  },
});

export const TypeAndSave = meta.story({
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;

    await userEvent.type(editor, 'Strong central push.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(mockSave).toHaveBeenCalledWith('Strong central push.');
    await expect(mockCancel).not.toHaveBeenCalled();
  },
  parameters: {
    docs: {
      description: {
        story: 'Typing into the editor and clicking Save serializes the ProseMirror document to Markdown.',
      },
    },
  },
});

export const EditExistingAndSave = meta.story({
  tags: ['!autodocs'],
  args: {
    text: 'Initial note.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;

    await userEvent.type(editor, ' Updated.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(mockSave).toHaveBeenCalledWith('Initial note. Updated.');
  },
  parameters: {
    docs: {
      description: {
        story: 'Edits an existing comment and verifies the updated Markdown is saved.',
      },
    },
  },
});

export const ToolbarFormatting = meta.story({
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;

    await userEvent.click(canvasElement.querySelector('[title="Toggle strong style"]')!);
    await userEvent.type(editor, 'Sharp');
    await userEvent.click(canvasElement.querySelector('[title="Toggle strong style"]')!);
    await userEvent.type(editor, ' tactical line.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(mockSave).toHaveBeenCalledWith('**Sharp** tactical line.');
  },
  parameters: {
    docs: {
      description: {
        story: 'Toggles formatting from the ProseMirror toolbar and serializes to Markdown on save.',
      },
    },
  },
});

export const CancelEditing = meta.story({
  tags: ['!autodocs'],
  args: {
    text: 'Keep this comment.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector<HTMLElement>('.ProseMirror')!;

    await userEvent.type(editor, 'Discarded ');
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));

    await expect(mockCancel).toHaveBeenCalledOnce();
    await expect(mockSave).not.toHaveBeenCalled();
  },
  parameters: {
    docs: {
      description: {
        story: 'Clicking Cancel invokes onCancel without calling onSave.',
      },
    },
  },
});

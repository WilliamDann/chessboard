import preview from '../../../../.storybook/preview';
import { expect, within } from 'storybook/test';

import { NAG } from './NAG'

const meta = preview.meta({
  component: NAG,
  title: "Annotation/Glyphs/NAG",
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: "Displays a single numberic annotation glyphs (NAG)."
      }
    }
  }
});


export const Primary = meta.story({
  args: { symbol: 1 },
})

export const NoSymbol = meta.story({
  args: { symbol: 8 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: /singular move/i })).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "Renders a tag icon when a known NAG has no display symbol."
      }
    }
  }
})

export const Unknown = meta.story({
  args: { symbol: 999 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: /NAG \$999/i })).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "Renders a tag icon when the NAG number is not in the lookup table."
      }
    }
  }
})

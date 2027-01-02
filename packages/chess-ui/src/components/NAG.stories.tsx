import preview from '../../../../.storybook/preview';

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

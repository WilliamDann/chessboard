import preview from '../../../../.storybook/preview';

import { NAG } from './NAG'

const meta = preview.meta({
  component: NAG
});


export const Primary = meta.story({
  args: { symbol: 1 },
})

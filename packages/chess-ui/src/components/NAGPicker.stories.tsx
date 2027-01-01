import preview from '../../../../.storybook/preview';

import { NAGPicker } from './NAGPicker'

const meta = preview.meta({
  component: NAGPicker
});


export const Primary = meta.story({
  args: {
    onSelect: (symbol: number) => alert(symbol)
  }
})

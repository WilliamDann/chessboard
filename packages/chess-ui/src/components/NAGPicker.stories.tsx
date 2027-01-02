import preview from '../../../../.storybook/preview';
import { expect, fn, within, userEvent } from 'storybook/test'

import { NAGPicker } from './NAGPicker'

const NagPickerData = {
  onSelect: fn()
}

const meta = preview.meta({
  component: NAGPicker,
  title: "Annotation/Glyphs/NAGPicker",
  tags: ['autodocs'],
  args: {
    ...NagPickerData
  },
  parameters: {
    docs: {
      description: {
        component: "Searchable list for numberic annotation glyphs (NAGs)."
      }
    }
  }
});

export const Default = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Allows user to search for and select a valid NAG Symbol."
      }
    }
  }
})

export const NumberQuery = meta.story({
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("searchbox", { name: "Search NAGs" });

    await userEvent.type(search, "1");

    await expect(canvas.getByRole('button', { name: /good move/i })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /poor move/i })).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story: "Users can search for the number associated with a NAG Symbol"
      }
    }
  }
})

export const DescQuery = meta.story({
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("searchbox", { name: "Search NAGs" });

    await userEvent.type(search, "good");

    await expect(canvas.getByRole('button', { name: /good move/i })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /poor move/i })).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story: "Users can search for the text in the description of a NAG Symbol"
      }
    }
  }
})

export const SymbolQuery = meta.story({
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole("searchbox", { name: "Search NAGs" });

    await userEvent.type(search, "!");

    await expect(canvas.getByRole('button', { name: /good move/i })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /poor move/i })).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story: "Users can search for the text symbol (?, !, +, -, etc) of a NAG Symbol"
      }
    }
  }
})

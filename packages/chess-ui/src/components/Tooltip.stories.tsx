import preview from '../../../../.storybook/preview';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Tooltip } from './Tooltip';

const meta = preview.meta({
  component: Tooltip,
  title: "Tooltip",
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ padding: '3rem 6rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: "Renders info elements in tooltip-style UI when children elements are hovered, focused, long-pressed, or clicked to pin."
      }
    }
  }
});

export const Primary = meta.story({
  args: {
    children: "Child Node",
    info: "Info Node"
  },
  parameters: {
    docs: {
      description: {
        story: "Default top-placed tooltip shown after a short hover delay."
      }
    }
  }
});

export const BottomPlacement = meta.story({
  args: {
    children: "Hover below",
    info: "Shown below the anchor",
    placement: "bottom"
  },
  parameters: {
    docs: {
      description: {
        story: "Prefers placing the tooltip below the anchor when space allows."
      }
    }
  }
});

export const PinOnClick = meta.story({
  args: {
    children: "Click to pin",
    info: "Pinned until clicked again, Escape, or outside click",
    pinOnClick: true
  },
  parameters: {
    docs: {
      description: {
        story: "Clicking or tapping the anchor pins the tooltip open."
      }
    }
  }
});

export const CustomStyled = meta.story({
  args: {
    children: "Styled anchor",
    info: (
      <span>
        <strong>Custom</strong> tooltip with JSX
      </span>
    ),
    delay: 0
  },
  argTypes: {
    info: { control: false }
  },
  decorators: [
    (Story) => (
      <div
        style={{
          ['--chess-tooltip-bg' as string]: '#1e293b',
          ['--chess-tooltip-color' as string]: '#f8fafc',
          ['--chess-tooltip-anchor-bg' as string]: 'color-mix(in srgb, #10b981 10%, transparent)',
          ['--chess-tooltip-anchor-hover-bg' as string]: 'color-mix(in srgb, #10b981 18%, transparent)',
          ['--chess-tooltip-font-size' as string]: '0.95rem'
        }}
      >
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: "Supports JSX info content and CSS custom property theming."
      }
    }
  }
});

export const Disabled = meta.story({
  args: {
    children: "Plain text without tooltip",
    info: "Will not appear",
    disabled: true
  },
  parameters: {
    docs: {
      description: {
        story: "Renders children directly without an anchor highlight or tooltip when disabled."
      }
    }
  }
});

export const HoverInteraction = meta.story({
  tags: ['!autodocs'],
  args: {
    children: "Instant hover target",
    info: "Visible on hover",
    delay: 0
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByText("Instant hover target");

    await userEvent.hover(trigger);
    await waitFor(() => {
      expect(body.getByRole("tooltip")).toBeVisible();
    });
    await expect(body.getByRole("tooltip")).toHaveTextContent("Visible on hover");

    await userEvent.unhover(trigger);
    await expect(body.queryByRole("tooltip")).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story: "Verifies hover shows and unhover hides the tooltip."
      }
    }
  }
});

export const PinInteraction = meta.story({
  tags: ['!autodocs'],
  args: {
    children: "Pin toggle target",
    info: "Pinned tooltip",
    pinOnClick: true
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByText("Pin toggle target");

    await userEvent.click(trigger);
    await expect(body.getByRole("tooltip")).toHaveTextContent("Pinned tooltip");

    await userEvent.unhover(trigger);
    await waitFor(() => {
      expect(body.getByRole("tooltip")).toBeVisible();
    });
    await expect(body.getByRole("tooltip")).toHaveAttribute("data-pinned", "true");

    await userEvent.click(trigger);
    await expect(body.queryByRole("tooltip")).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story: "Verifies clicking pins the tooltip across unhover and clicking again closes it."
      }
    }
  }
});

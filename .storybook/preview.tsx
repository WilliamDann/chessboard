import { definePreview } from "@storybook/react-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";

import "../packages/chess-ui/src/styles/font.css";
import "./preview.css";

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    options: {
      storySort: {
        order: [
          "Move Tree",
          ["Overview", "MoveTree", "Line", "Move"],
          "Comments",
          ["Overview", "CommentInput", "Comment", "CommentView"],
          "Annotation",
          ["Glyphs", ["Overview", "NAG", "NAGPicker"]],
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});

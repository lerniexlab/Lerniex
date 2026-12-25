import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { TableNodeView } from "../node-views";

export const TableBlock = Node.create({
  name: "tableBlock",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      rows: {
        default: [
          ["Column 1", "Column 2"],
          ["", ""],
        ],
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-type="table-block"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "table-block" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(TableNodeView, {
      stopEvent: ({ event }) => {
        const target = event.target;
        return target instanceof Element && Boolean(target.closest("textarea, input, button"));
      },
      ignoreMutation: () => true,
    });
  },
});

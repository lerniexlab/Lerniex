import { Node, mergeAttributes, nodeInputRule } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { ChecklistNodeView } from "../node-views";

export const Checklist = Node.create({
  name: "checklist",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      items: {
        default: [{ text: "", done: false }],
      },
    };
  },
  parseHTML() {
    return [{ tag: 'ul[data-type="checklist"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["ul", mergeAttributes(HTMLAttributes, { "data-type": "checklist" })];
  },
  addInputRules() {
    return [
      nodeInputRule({
        find: /^\[(?: |x|X)?\]\s$/,
        type: this.type,
        getAttributes: (match) => ({
          items: [{ text: "", done: /x/i.test(match[0]) }],
        }),
      }),
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ChecklistNodeView, {
      stopEvent: ({ event }) => {
        const target = event.target;
        return target instanceof Element && Boolean(target.closest("input, button"));
      },
      ignoreMutation: () => true,
    });
  },
});

import { Node, mergeAttributes, nodeInputRule } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { ToggleNodeView } from "../node-views";

export const ToggleBlock = Node.create({
  name: "toggleBlock",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      title: {
        default: "",
      },
      body: {
        default: "",
      },
    };
  },
  parseHTML() {
    return [{ tag: 'details[data-type="toggle-block"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "details",
      mergeAttributes(HTMLAttributes, { "data-type": "toggle-block" }),
      ["summary", {}, String(node.attrs.title ?? "Details")],
      ["div", {}, String(node.attrs.body ?? "")],
    ];
  },
  addInputRules() {
    return [
      nodeInputRule({
        find: /^>>\s$/,
        type: this.type,
        getAttributes: () => ({ title: "", body: "" }),
      }),
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ToggleNodeView, {
      stopEvent: ({ event }) => {
        const target = event.target;
        return target instanceof Element && Boolean(target.closest("input, textarea, button"));
      },
      ignoreMutation: () => true,
    });
  },
});

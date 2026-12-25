import { Node, mergeAttributes, nodeInputRule } from "@tiptap/core";

export const Divider = Node.create({
  name: "divider",
  group: "block",
  atom: true,
  selectable: true,
  parseHTML() {
    return [{ tag: 'hr[data-type="divider"]' }, { tag: "hr" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["hr", mergeAttributes(HTMLAttributes, { "data-type": "divider" })];
  },
  addInputRules() {
    return [
      nodeInputRule({
        find: /^(?:---|\*\*\*|___)$/,
        type: this.type,
      }),
    ];
  },
});

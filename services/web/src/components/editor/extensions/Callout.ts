import { Node, mergeAttributes } from "@tiptap/core";

export const Callout = Node.create({
  name: "callout",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      kind: {
        default: "info",
        parseHTML: (element: HTMLElement) => element.getAttribute("data-kind") ?? "info",
      },
      text: {
        default: "",
        parseHTML: (element: HTMLElement) => element.querySelector("p")?.textContent ?? "",
      },
    };
  },
  parseHTML() {
    return [{ tag: 'aside[data-type="callout"]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    const kind = String(node.attrs.kind);
    const labels: Record<string, string> = { info: "Info", warning: "Warning", tip: "Tip" };
    return [
      "aside",
      mergeAttributes(HTMLAttributes, { "data-type": "callout", "data-kind": kind }),
      ["strong", { class: "lerniex-callout-label" }, labels[kind] ?? "Info"],
      ["p", {}, String(node.attrs.text)],
    ];
  },
});

import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { CodeBlockNodeView } from "../node-views";

export const CodeBlock = Node.create({
  name: "codeBlock",
  group: "block",
  content: "text*",
  marks: "",
  code: true,
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      language: {
        default: "typescript",
        parseHTML: (element: HTMLElement) => element.getAttribute("data-language") ?? "text",
        renderHTML: (attributes: { language: string }) => ({
          "data-language": attributes.language,
        }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "pre" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["pre", mergeAttributes(HTMLAttributes), ["code", 0]];
  },
  addNodeView() {
    const renderer = ReactNodeViewRenderer(CodeBlockNodeView, {
      stopEvent: ({ event }) => {
        const target = event.target;
        return (
          target instanceof Element &&
          Boolean(target.closest(".cm-editor, .lerniex-codeblock-header"))
        );
      },
      ignoreMutation: () => true,
    });

    return (props) => {
      const nodeView = renderer(props);
      // CodeMirror owns rendering/selection inside CodeBlockView, so remove
      // Tiptap's auto-injected contentDOM node and expose contentDOM = null.
      nodeView.dom.querySelector("[data-node-view-content-react]")?.remove();
      Object.defineProperty(nodeView, "contentDOM", {
        get: () => null,
        configurable: true,
      });
      return nodeView;
    };
  },
});

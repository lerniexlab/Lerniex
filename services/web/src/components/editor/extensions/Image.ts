import { Node, mergeAttributes } from "@tiptap/core";

export const Image = Node.create({
  name: "imageBlock",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return {
      src: {
        default: "",
        parseHTML: (element: HTMLElement) =>
          element.querySelector("img")?.getAttribute("src") ?? element.getAttribute("src") ?? "",
      },
      alt: {
        default: "",
        parseHTML: (element: HTMLElement) =>
          element.querySelector("img")?.getAttribute("alt") ?? element.getAttribute("alt") ?? "",
      },
      caption: {
        default: "",
        parseHTML: (element: HTMLElement) => element.querySelector("figcaption")?.textContent ?? "",
      },
    };
  },
  parseHTML() {
    return [
      { tag: 'figure[data-type="image-block"]' },
      {
        tag: "img[src]",
        getAttrs: (element) => ({ src: (element as HTMLElement).getAttribute("src") }),
      },
    ];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "figure",
      mergeAttributes(HTMLAttributes, { "data-type": "image-block" }),
      [
        "img",
        {
          src: String(node.attrs.src),
          alt: String(node.attrs.alt),
        },
      ],
      ...(node.attrs.caption ? [["figcaption", {}, String(node.attrs.caption)] as const] : []),
    ];
  },
});

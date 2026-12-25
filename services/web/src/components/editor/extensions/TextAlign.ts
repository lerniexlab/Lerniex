import { Extension } from "@tiptap/core";

export type TextAlignment = "left" | "center" | "right";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textAlign: {
      setTextAlign: (alignment: TextAlignment) => ReturnType;
      unsetTextAlign: () => ReturnType;
    };
  }
}

export const TextAlign = Extension.create({
  name: "textAlign",
  addGlobalAttributes() {
    return [
      {
        types: ["heading", "paragraph"],
        attributes: {
          textAlign: {
            default: "left",
            parseHTML: (element: HTMLElement) => {
              const align = element.style.textAlign;
              return align === "center" || align === "right" ? align : "left";
            },
            renderHTML: (attributes: { textAlign?: TextAlignment }) => {
              if (!attributes.textAlign || attributes.textAlign === "left") {
                return {};
              }
              return { style: `text-align: ${attributes.textAlign}` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setTextAlign:
        (alignment: TextAlignment) =>
        ({ commands }) => {
          const updatedParagraph = commands.updateAttributes("paragraph", { textAlign: alignment });
          const updatedHeading = commands.updateAttributes("heading", { textAlign: alignment });
          return updatedParagraph || updatedHeading;
        },
      unsetTextAlign:
        () =>
        ({ commands }) => {
          const resetParagraph = commands.resetAttributes("paragraph", "textAlign");
          const resetHeading = commands.resetAttributes("heading", "textAlign");
          return resetParagraph || resetHeading;
        },
    };
  },
});

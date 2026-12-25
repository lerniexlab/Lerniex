import { Mark, mergeAttributes } from "@tiptap/core";

export type HighlightTone =
  | "gray"
  | "brown"
  | "orange"
  | "amber"
  | "mint"
  | "teal"
  | "sky"
  | "indigo"
  | "plum"
  | "rose";

export const HIGHLIGHT_TONES: ReadonlyArray<{ id: HighlightTone; label: string }> = [
  { id: "gray", label: "Neutral" },
  { id: "brown", label: "Warm Earth" },
  { id: "orange", label: "Tangerine" },
  { id: "amber", label: "Amber" },
  { id: "mint", label: "Mint" },
  { id: "teal", label: "Teal" },
  { id: "sky", label: "Sky" },
  { id: "indigo", label: "Indigo" },
  { id: "plum", label: "Plum" },
  { id: "rose", label: "Rose" },
];

const VALID_TONES = new Set<HighlightTone>(HIGHLIGHT_TONES.map((tone) => tone.id));

export function normalizeHighlightTone(value: unknown): HighlightTone {
  if (typeof value === "string" && VALID_TONES.has(value as HighlightTone)) {
    return value as HighlightTone;
  }
  return "amber";
}

export const Highlight = Mark.create({
  name: "highlight",
  inclusive: true,
  exitable: true,
  addKeyboardShortcuts() {
    return {
      "Mod-Shift-h": () => {
        if (this.editor.isActive(this.name)) {
          return this.editor.chain().unsetMark(this.name).run();
        }
        return this.editor.chain().setMark(this.name, { tone: "amber" }).run();
      },
    };
  },
  addAttributes() {
    return {
      tone: {
        default: "amber",
        parseHTML: (element: HTMLElement) =>
          normalizeHighlightTone(element.getAttribute("data-tone")),
        renderHTML: (attributes: { tone?: HighlightTone }) => {
          const tone = normalizeHighlightTone(attributes.tone);
          return tone === "amber" ? {} : { "data-tone": tone };
        },
      },
    };
  },
  parseHTML() {
    return [{ tag: "mark" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["mark", mergeAttributes(HTMLAttributes), 0];
  },
});

import { Mark, mergeAttributes } from "@tiptap/core";

export type TextColorTone =
  | "gray"
  | "brown"
  | "orange"
  | "amber"
  | "green"
  | "teal"
  | "blue"
  | "indigo"
  | "purple"
  | "red";

export const TEXT_COLOR_TONES: ReadonlyArray<{ id: TextColorTone; label: string }> = [
  { id: "gray", label: "Gray" },
  { id: "brown", label: "Brown" },
  { id: "orange", label: "Orange" },
  { id: "amber", label: "Amber" },
  { id: "green", label: "Green" },
  { id: "teal", label: "Teal" },
  { id: "blue", label: "Blue" },
  { id: "indigo", label: "Indigo" },
  { id: "purple", label: "Purple" },
  { id: "red", label: "Red" },
];

const VALID_TEXT_COLORS = new Set<TextColorTone>(TEXT_COLOR_TONES.map((tone) => tone.id));

export function normalizeTextColorTone(value: unknown): TextColorTone {
  if (typeof value === "string" && VALID_TEXT_COLORS.has(value as TextColorTone)) {
    return value as TextColorTone;
  }
  return "blue";
}

export const TextColor = Mark.create({
  name: "textColor",
  inclusive: true,
  exitable: true,
  addAttributes() {
    return {
      tone: {
        default: "blue",
        parseHTML: (element: HTMLElement) =>
          normalizeTextColorTone(element.getAttribute("data-text-color")),
        renderHTML: (attributes: { tone?: TextColorTone }) => ({
          "data-text-color": normalizeTextColorTone(attributes.tone),
        }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "span[data-text-color]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes), 0];
  },
});

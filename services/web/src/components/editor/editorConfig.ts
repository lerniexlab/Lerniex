import type { Editor as TiptapEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Callout,
  Checklist,
  CodeBlock,
  Divider,
  Highlight,
  Image,
  TableBlock,
  TextAlign,
  TextColor,
  ToggleBlock,
  Underline,
} from "./extensions";

export type EditorMode = "edit" | "preview";
export type PreviewThemeMode = "auto" | "light" | "dark";
export type PreviewDeviceMode = "desktop" | "tablet" | "mobile";
export type PreviewScaleMode = "compact" | "default" | "comfortable";

export interface EditBlockRequest {
  type: "image" | "callout" | "code";
  pos: number;
  seq: number;
}

export const DRAFT_STORAGE_KEY = "lerniex-editor-document";

export const EDITOR_EXTENSIONS = [
  StarterKit.configure({
    codeBlock: false,
    horizontalRule: false,
  }),
  CodeBlock,
  Callout,
  Checklist,
  ToggleBlock,
  TableBlock,
  Image,
  Divider,
  Highlight,
  TextColor,
  Underline,
  TextAlign,
];

/**
 * Returns true when the ProseMirror document has only a single empty paragraph.
 */
export function isEditorEmpty(editor: TiptapEditor): boolean {
  const { doc } = editor.state;
  return (
    doc.childCount === 1 &&
    doc.firstChild?.type.name === "paragraph" &&
    doc.firstChild.content.size === 0
  );
}

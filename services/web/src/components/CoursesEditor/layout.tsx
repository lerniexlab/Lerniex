"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import { EDITOR_EXTENSIONS } from "../editor/editorConfig";
export function Editor() {
  const editor = useEditor({
    autofocus: true,
    content: "Welcome",
    extensions: EDITOR_EXTENSIONS,
  });
  return <EditorContent editor={editor} />;
}

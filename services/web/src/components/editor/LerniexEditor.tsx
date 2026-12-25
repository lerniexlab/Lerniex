"use client";

import { useTheme } from "@/components/theme-provider";
import type { JSONContent } from "@tiptap/core";
import { EditorContent, type Editor as TiptapEditor, useEditor } from "@tiptap/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { EditorContextMenu } from "./components/EditorContextMenu";
import { EditorFooter } from "./components/EditorFooter";
import { EditorToolbar } from "./components/EditorToolbar";
import { PreviewRenderer } from "./components/PreviewRenderer";
import {
  DRAFT_STORAGE_KEY,
  EDITOR_EXTENSIONS,
  type EditBlockRequest,
  type EditorMode,
  type PreviewDeviceMode,
  type PreviewScaleMode,
  type PreviewThemeMode,
  isEditorEmpty,
} from "./editorConfig";
import {
  type LerniexDocument,
  decodeToTiptap,
  encodeFromTiptap,
  parseSourceOfTruth,
  serializeSourceOfTruth,
} from "./engine";
import "./styles/editor.css";

export type {
  EditorMode,
  PreviewDeviceMode,
  PreviewScaleMode,
  PreviewThemeMode,
} from "./editorConfig";

export interface LerniexEditorProps {
  initialContent?: LerniexDocument | JSONContent;
  onChange?: (content: LerniexDocument) => void;
  embedded?: boolean;
}

/**
 * Rich course-content editor with canonical LerniexDocument serialization,
 * interactive blocks, right-click actions, and inline Student Preview mode.
 */
export function LerniexEditor({
  initialContent,
  onChange,
  embedded = false,
}: LerniexEditorProps) {
  const { resolvedTheme } = useTheme();
  const [mode, setMode] = useState<EditorMode>("edit");
  const [previewTheme, setPreviewTheme] = useState<PreviewThemeMode>("auto");
  const [previewDevice, setPreviewDevice] = useState<PreviewDeviceMode>("desktop");
  const [previewScale, setPreviewScale] = useState<PreviewScaleMode>("default");
  const [editRequest, setEditRequest] = useState<EditBlockRequest | null>(null);
  const editSeqRef = useRef(0);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const resolvedInitialContent = useMemo<JSONContent>(() => {
    if (!initialContent) {
      return { type: "doc", content: [{ type: "paragraph" }] };
    }
    try {
      return decodeToTiptap(parseSourceOfTruth(initialContent));
    } catch {
      return { type: "doc", content: [{ type: "paragraph" }] };
    }
  }, [initialContent]);

  const editor = useEditor({
    extensions: EDITOR_EXTENSIONS,
    content: resolvedInitialContent,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      onChangeRef.current?.(encodeFromTiptap(currentEditor.getJSON()));
    },
    editorProps: {
      attributes: {
        class: "lerniex-editor lerniex-prose",
        "data-placeholder": "Write lesson content here… Type / for blocks, or click Insert",
        "aria-label": "Course content editor",
        "aria-multiline": "true",
      },
    },
  });

  const requestEditBlock = useCallback((target: Omit<EditBlockRequest, "seq">) => {
    editSeqRef.current += 1;
    setEditRequest({ ...target, seq: editSeqRef.current });
  }, []);

  useEffect(() => {
    if (!editor) return;

    const dom = editor.view.dom;

    const handleDoubleClick = () => {
      if (editor.isActive("imageBlock")) {
        requestEditBlock({ type: "image", pos: editor.state.selection.from });
      } else if (editor.isActive("callout")) {
        requestEditBlock({ type: "callout", pos: editor.state.selection.from });
      }
    };

    dom.addEventListener("dblclick", handleDoubleClick);
    return () => {
      dom.removeEventListener("dblclick", handleDoubleClick);
    };
    
  }, [editor, requestEditBlock]);

  if (!editor) return null;

  const effectivePreviewTheme: "light" | "dark" =
    previewTheme === "auto" ? (resolvedTheme === "dark" ? "dark" : "light") : previewTheme;

  const previewDocument = mode === "preview" ? encodeFromTiptap(editor.getJSON()) : null;
  const emptyEditor = isEditorEmpty(editor);

  return (
    <div
      className={`lerniex-editor-container${embedded ? " lerniex-editor-embedded" : ""}`}
      data-mode={mode}
    >
      <EditorToolbar
        editor={editor}
        editRequest={editRequest}
        mode={mode}
        onModeChange={setMode}
        previewTheme={previewTheme}
        onPreviewThemeChange={setPreviewTheme}
        previewDevice={previewDevice}
        onPreviewDeviceChange={setPreviewDevice}
        previewScale={previewScale}
        onPreviewScaleChange={setPreviewScale}
      />

      <div className="lerniex-editor-stage" hidden={mode === "preview"}>
        <div
          className="lerniex-editor-surface"
          data-empty={emptyEditor ? "true" : undefined}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              event.preventDefault();
              editor.commands.focus("end");
            }
          }}
        >
          <EditorContent editor={editor} className="lerniex-editor-mount" />
        </div>
      </div>

      {mode === "preview" && previewDocument && (
        <section
          className="lerniex-preview-surface"
          data-preview-theme={effectivePreviewTheme}
          aria-label="Student lesson preview"
        >
          <div
            className="lerniex-preview-viewport"
            data-preview-theme={effectivePreviewTheme}
            data-preview-device={previewDevice}
            data-preview-scale={previewScale}
          >
            <PreviewRenderer document={previewDocument} theme={effectivePreviewTheme} />
          </div>
        </section>
      )}
      <EditorFooter
        editor={editor}
        mode={mode}
        onModeChange={setMode}
        previewTheme={effectivePreviewTheme}
        previewDevice={previewDevice}
      />

      {mode === "edit" && <EditorContextMenu editor={editor} onEditBlock={requestEditBlock} />}
    </div>
  );
}

export default LerniexEditor;

"use client";

import { type Editor, useEditorState } from "@tiptap/react";
import {
  ChevronRightSquare,
  Code2,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Info,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  PencilLine,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Table2,
  Undo2,
} from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import type { EditorMode, PreviewDeviceMode } from "../editorConfig";
import { encodeFromTiptap, getDocumentStats } from "../engine";

interface EditorFooterProps {
  editor: Editor;
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  previewTheme: "light" | "dark";
  previewDevice: PreviewDeviceMode;
}

function keepSelection(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

function getActiveBlockDescriptor(editor: Editor): { label: string; icon: ReactNode } {
  if (editor.isActive("heading", { level: 1 })) {
    return { label: "Heading 1", icon: <Heading1 aria-hidden="true" /> };
  }
  if (editor.isActive("heading", { level: 2 })) {
    return { label: "Heading 2", icon: <Heading2 aria-hidden="true" /> };
  }
  if (editor.isActive("heading", { level: 3 })) {
    return { label: "Heading 3", icon: <Heading3 aria-hidden="true" /> };
  }
  if (editor.isActive("codeBlock")) {
    const lang = String(editor.getAttributes("codeBlock")?.language || "text");
    return { label: `Code · ${lang}`, icon: <Code2 aria-hidden="true" /> };
  }
  if (editor.isActive("blockquote")) {
    return { label: "Quote", icon: <Quote aria-hidden="true" /> };
  }
  if (editor.isActive("bulletList")) {
    return { label: "Bullet list", icon: <List aria-hidden="true" /> };
  }
  if (editor.isActive("orderedList")) {
    return { label: "Numbered list", icon: <ListOrdered aria-hidden="true" /> };
  }
  if (editor.isActive("checklist")) {
    return { label: "Checklist", icon: <ListChecks aria-hidden="true" /> };
  }
  if (editor.isActive("toggleBlock")) {
    return { label: "Collapsible toggle", icon: <ChevronRightSquare aria-hidden="true" /> };
  }
  if (editor.isActive("tableBlock")) {
    return { label: "Table", icon: <Table2 aria-hidden="true" /> };
  }
  if (editor.isActive("callout")) {
    const kind = String(editor.getAttributes("callout")?.kind || "info");
    const capitalized = `${kind[0]?.toUpperCase() ?? "I"}${kind.slice(1)}`;
    return { label: `${capitalized} callout`, icon: <Info aria-hidden="true" /> };
  }
  if (editor.isActive("imageBlock")) {
    return { label: "Image", icon: <ImageIcon aria-hidden="true" /> };
  }
  if (editor.isActive("divider")) {
    return { label: "Divider", icon: <Minus aria-hidden="true" /> };
  }
  return { label: "Paragraph", icon: <Pilcrow aria-hidden="true" /> };
}

const DEVICE_LABELS: Record<PreviewDeviceMode, string> = {
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Mobile",
};

export function EditorFooter({
  editor,
  mode,
  onModeChange,
  previewTheme,
  previewDevice,
}: EditorFooterProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      const activeBlock = getActiveBlockDescriptor(currentEditor);
      const stats = getDocumentStats(encodeFromTiptap(currentEditor.getJSON()));
      return {
        canUndo: currentEditor.can().undo(),
        canRedo: currentEditor.can().redo(),
        canClearMarks:
          currentEditor.isActive("bold") ||
          currentEditor.isActive("italic") ||
          currentEditor.isActive("underline") ||
          currentEditor.isActive("strike") ||
          currentEditor.isActive("code") ||
          currentEditor.isActive("textColor") ||
          currentEditor.isActive("highlight"),
        blockLabel: activeBlock.label,
        blockIcon: activeBlock.icon,
        words: stats.words,
        chars: stats.chars,
        blocks: stats.blocks,
      };
    },
  });

  if (mode === "preview") {
    return (
      <footer className="lerniex-editor-footer" aria-label="Preview status">
        <div className="lerniex-footer-actions">
          <output className="lerniex-active-block-pill">
            <Eye aria-hidden="true" />
            <span>
              Student view · {previewTheme === "dark" ? "Dark" : "Light"} ·{" "}
              {DEVICE_LABELS[previewDevice]}
            </span>
          </output>
        </div>

        <div className="lerniex-footer-meta">
          <button
            className="lerniex-footer-utility-btn"
            type="button"
            data-tooltip="Return to editor"
            data-tooltip-pos="top"
            onClick={() => onModeChange("edit")}
          >
            <PencilLine aria-hidden="true" />
            <span>Edit lesson</span>
          </button>
        </div>
      </footer>
    );
  }

  const readMinutes = state.words > 0 ? Math.max(1, Math.ceil(state.words / 200)) : 0;
  const statsTooltip =
    state.words > 0
      ? `${state.chars} characters · ${state.blocks} ${state.blocks === 1 ? "block" : "blocks"} · ~${readMinutes} min read`
      : `${state.blocks} ${state.blocks === 1 ? "block" : "blocks"}`;

  return (
    <footer className="lerniex-editor-footer" aria-label="Editor status and history">
      <div
        className="lerniex-footer-actions"
        role="toolbar"
        aria-label="History and formatting utilities"
        onMouseDown={(event) => {
          if (event.target instanceof HTMLButtonElement) event.preventDefault();
        }}
      >
        <button
          className="lerniex-toolbar-button"
          type="button"
          aria-label="Undo"
          aria-keyshortcuts="Control+Z"
          data-tooltip="Undo (Ctrl+Z)"
          data-tooltip-pos="top"
          disabled={!state.canUndo}
          onMouseDown={keepSelection}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 aria-hidden="true" />
        </button>
        <button
          className="lerniex-toolbar-button"
          type="button"
          aria-label="Redo"
          aria-keyshortcuts="Control+Y"
          data-tooltip="Redo (Ctrl+Y)"
          data-tooltip-pos="top"
          disabled={!state.canRedo}
          onMouseDown={keepSelection}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 aria-hidden="true" />
        </button>

        {state.canClearMarks && (
          <>
            <span className="lerniex-toolbar-sep" aria-hidden="true" />
            <button
              className="lerniex-footer-utility-btn"
              type="button"
              aria-label="Clear inline formatting"
              data-tooltip="Clear inline formatting"
              data-tooltip-pos="top"
              onMouseDown={keepSelection}
              onClick={() => editor.chain().focus().unsetAllMarks().run()}
            >
              <RemoveFormatting aria-hidden="true" />
              <span>Clear format</span>
            </button>
          </>
        )}
      </div>

      <div className="lerniex-footer-meta">
        <div
          className="lerniex-footer-shortcuts"
          data-tooltip="Type / at the start of a line to insert blocks"
          data-tooltip-pos="top"
        >
          <span>
            <kbd>/</kbd> blocks
          </span>
        </div>
        <span
          className="lerniex-footer-stat"
          data-tooltip={statsTooltip}
          data-tooltip-pos="top"
        >
          {state.words} {state.words === 1 ? "word" : "words"}
        </span>
        <output
          className="lerniex-active-block-pill"
          aria-label={`Active block: ${state.blockLabel}`}
          data-tooltip={`Active block: ${state.blockLabel}`}
          data-tooltip-pos="top"
        >
          {state.blockIcon}
          <span>{state.blockLabel}</span>
        </output>
      </div>
    </footer>
  );
}

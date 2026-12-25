"use client";

import type { Editor } from "@tiptap/react";
import { Bold, Code, Eraser, Italic, RotateCcw, Strikethrough, Underline } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  HIGHLIGHT_TONES,
  TEXT_COLOR_TONES,
  type HighlightTone,
  type TextColorTone,
} from "../extensions";
import { ToolbarButton, useToolbarEditorState } from "./ToolbarButton";

const QUICK_TEXT_COLORS: ReadonlyArray<TextColorTone> = ["blue", "green", "red"];
const QUICK_BUBBLE_TONES: ReadonlyArray<HighlightTone> = ["amber", "sky"];

interface SelectionBubbleProps {
  editor: Editor;
  suspended: boolean;
  onSelectTone: (tone: HighlightTone) => void;
  onClearHighlight: () => void;
  onSelectTextColor: (tone: TextColorTone) => void;
  onClearTextColor: () => void;
}

/**
 * Floating inline formatting toolbar anchored above/below active non-code text selections.
 */
export function SelectionBubble({
  editor,
  suspended,
  onSelectTone,
  onClearHighlight,
  onSelectTextColor,
  onClearTextColor,
}: SelectionBubbleProps) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const state = useToolbarEditorState(editor);

  useEffect(() => {
    const updateBubble = () => {
      if (suspended) {
        setPosition(null);
        return;
      }

      const { selection } = editor.state;
      const { empty, from, to } = selection;
      if (
        empty ||
        !editor.isFocused ||
        editor.isActive("codeBlock") ||
        !selection.$from.parent.isTextblock
      ) {
        setPosition(null);
        return;
      }

      const container = editor.view.dom.closest(".lerniex-editor-container");
      const surface = container?.querySelector(".lerniex-editor-surface");
      if (!container || !surface) {
        setPosition(null);
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const surfaceRect = surface.getBoundingClientRect();
      const startCoords = editor.view.coordsAtPos(from);
      const endCoords = editor.view.coordsAtPos(to);

      if (endCoords.bottom < surfaceRect.top || startCoords.top > surfaceRect.bottom) {
        setPosition(null);
        return;
      }

      const bubbleWidth = bubbleRef.current?.getBoundingClientRect().width ?? 380;
      const bubbleHeight = bubbleRef.current?.getBoundingClientRect().height ?? 42;
      const centerX = (startCoords.left + endCoords.right) / 2 - containerRect.left;
      const left = Math.max(
        8,
        Math.min(centerX - bubbleWidth / 2, containerRect.width - bubbleWidth - 8),
      );
      const minTop = surfaceRect.top - containerRect.top + 6;
      const aboveTop = startCoords.top - containerRect.top - bubbleHeight - 10;
      const belowTop = endCoords.bottom - containerRect.top + 10;
      const top = aboveTop >= minTop ? aboveTop : belowTop;

      setPosition({ top, left });
    };

    const handleBlur = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (next && bubbleRef.current?.contains(next)) return;
      setPosition(null);
    };

    const containerElement = editor.view.dom.closest(".lerniex-editor-container");
    editor.on("selectionUpdate", updateBubble);
    editor.on("transaction", updateBubble);
    editor.view.dom.addEventListener("blur", handleBlur);
    containerElement?.addEventListener("scroll", updateBubble, true);
    window.addEventListener("resize", updateBubble);
    updateBubble();
    return () => {
      editor.off("selectionUpdate", updateBubble);
      editor.off("transaction", updateBubble);
      editor.view.dom.removeEventListener("blur", handleBlur);
      containerElement?.removeEventListener("scroll", updateBubble, true);
      window.removeEventListener("resize", updateBubble);
    };
  }, [editor, suspended]);

  if (!position) return null;

  return (
    <div
      ref={bubbleRef}
      className="lerniex-selection-bubble"
      style={{ left: position.left, top: position.top }}
      role="toolbar"
      aria-label="Selection formatting"
      onMouseDown={(event) => event.preventDefault()}
    >
      <ToolbarButton
        label="Bold (Ctrl+B)"
        shortcut="Control+B"
        tooltipPos="top"
        active={state.bold}
        disabled={!state.canBold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Italic (Ctrl+I)"
        shortcut="Control+I"
        tooltipPos="top"
        active={state.italic}
        disabled={!state.canItalic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Underline (Ctrl+U)"
        shortcut="Control+U"
        tooltipPos="top"
        active={state.underline}
        disabled={!state.canUnderline}
        onClick={() => editor.chain().focus().toggleMark("underline").run()}
      >
        <Underline aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Strikethrough"
        shortcut="Control+Shift+S"
        tooltipPos="top"
        active={state.strike}
        disabled={!state.canStrike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough aria-hidden="true" />
      </ToolbarButton>
      <ToolbarButton
        label="Inline code (Ctrl+E)"
        shortcut="Control+E"
        tooltipPos="top"
        active={state.code}
        disabled={!state.canCode}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <Code aria-hidden="true" />
      </ToolbarButton>

      <span className="lerniex-bubble-divider" aria-hidden="true" />

      <div className="lerniex-bubble-swatches">
        {QUICK_TEXT_COLORS.map((colorId) => {
          const item = TEXT_COLOR_TONES.find((c) => c.id === colorId);
          if (!item) return null;
          const isSelected = state.textColor && state.textColorTone === item.id;
          return (
            <button
              key={`tc-${item.id}`}
              type="button"
              aria-label={`Text color ${item.label}`}
              data-tooltip={`Text ${item.label}`}
              data-tooltip-pos="top"
              aria-pressed={isSelected}
              className={`lerniex-text-color-swatch is-compact is-${item.id}${isSelected ? " is-selected" : ""}`}
              onClick={() => onSelectTextColor(item.id)}
            >
              <span aria-hidden="true">A</span>
            </button>
          );
        })}
        {state.textColor && (
          <button
            type="button"
            className="lerniex-highlight-clear is-compact"
            aria-label="Reset text color"
            data-tooltip="Default text color"
            data-tooltip-pos="top"
            onClick={onClearTextColor}
          >
            <RotateCcw aria-hidden="true" />
          </button>
        )}
      </div>

      <span className="lerniex-bubble-divider" aria-hidden="true" />

      <div className="lerniex-bubble-swatches">
        {QUICK_BUBBLE_TONES.map((toneId) => {
          const tone = HIGHLIGHT_TONES.find((item) => item.id === toneId);
          if (!tone) return null;
          const isSelected = state.highlight && state.highlightTone === tone.id;
          return (
            <button
              key={tone.id}
              type="button"
              aria-label={`Highlight ${tone.label}`}
              data-tooltip={`Highlight ${tone.label}`}
              data-tooltip-pos="top"
              aria-pressed={isSelected}
              className={`lerniex-highlight-swatch is-compact is-${tone.id}${isSelected ? " is-selected" : ""}`}
              onClick={() => onSelectTone(tone.id)}
            />
          );
        })}
        {state.highlight && (
          <button
            type="button"
            className="lerniex-highlight-clear is-compact"
            aria-label="Remove highlight"
            data-tooltip="Remove highlight"
            data-tooltip-pos="top"
            onClick={onClearHighlight}
          >
            <Eraser aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

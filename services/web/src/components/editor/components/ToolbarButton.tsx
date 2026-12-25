"use client";

import { type Editor, useEditorState } from "@tiptap/react";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { normalizeHighlightTone, normalizeTextColorTone } from "../extensions";

export interface ToolbarButtonProps {
  label: string;
  shortcut?: string;
  tooltipPos?: "top" | "bottom" | "left" | "right";
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/**
 * Prevents toolbar/menu button clicks from stealing ProseMirror selection focus.
 */
export function keepSelection(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

export function ToolbarButton({
  label,
  shortcut,
  tooltipPos = "top",
  active,
  disabled = false,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      className="lerniex-toolbar-button"
      type="button"
      aria-label={label}
      aria-keyshortcuts={shortcut}
      data-tooltip={label}
      data-tooltip-pos={tooltipPos}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={keepSelection}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/**
 * Shared portal-popover positioning, outside-click, and Escape handling for toolbar pickers.
 */
export function useAnchoredPopover() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const updatePosition = () => {
      const trigger = triggerRef.current;
      const pop = popoverRef.current;
      if (!trigger || !pop) return;
      const triggerRect = trigger.getBoundingClientRect();
      const popRect = pop.getBoundingClientRect();
      const left = Math.max(
        8,
        Math.min(
          triggerRect.left - popRect.width / 2 + triggerRect.width / 2,
          window.innerWidth - popRect.width - 8,
        ),
      );
      const top = Math.min(triggerRect.bottom + 8, window.innerHeight - popRect.height - 8);
      setMenuPosition({ top, left });
    };

    const closeOnOutside = (event: PointerEvent) => {
      if (
        !triggerRef.current?.contains(event.target as Node) &&
        !popoverRef.current?.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    updatePosition();
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [menuOpen]);

  return { menuOpen, setMenuOpen, menuPosition, triggerRef, popoverRef };
}

/**
 * Subscribes to active formatting and block capabilities across toolbar controls.
 */
export function useToolbarEditorState(editor: Editor) {
  return useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      const highlightAttrs = currentEditor.getAttributes("highlight");
      const textColorAttrs = currentEditor.getAttributes("textColor");
      return {
        bold: currentEditor.isActive("bold"),
        italic: currentEditor.isActive("italic"),
        underline: currentEditor.isActive("underline"),
        strike: currentEditor.isActive("strike"),
        code: currentEditor.isActive("code"),
        textColor: currentEditor.isActive("textColor"),
        textColorTone: currentEditor.isActive("textColor")
          ? normalizeTextColorTone(textColorAttrs?.tone)
          : null,
        highlight: currentEditor.isActive("highlight"),
        highlightTone: currentEditor.isActive("highlight")
          ? normalizeHighlightTone(highlightAttrs?.tone)
          : null,
        heading1: currentEditor.isActive("heading", { level: 1 }),
        heading2: currentEditor.isActive("heading", { level: 2 }),
        heading3: currentEditor.isActive("heading", { level: 3 }),
        alignCenter:
          currentEditor.isActive("paragraph", { textAlign: "center" }) ||
          currentEditor.isActive("heading", { textAlign: "center" }),
        alignRight:
          currentEditor.isActive("paragraph", { textAlign: "right" }) ||
          currentEditor.isActive("heading", { textAlign: "right" }),
        alignLeft:
          (currentEditor.isActive("paragraph") || currentEditor.isActive("heading")) &&
          !currentEditor.isActive({ textAlign: "center" }) &&
          !currentEditor.isActive({ textAlign: "right" }),
        bulletList: currentEditor.isActive("bulletList"),
        orderedList: currentEditor.isActive("orderedList"),
        blockquote: currentEditor.isActive("blockquote"),
        checklist: currentEditor.isActive("checklist"),
        canBold: currentEditor.can().toggleBold(),
        canItalic: currentEditor.can().toggleItalic(),
        canUnderline: currentEditor.can().toggleMark("underline"),
        canStrike: currentEditor.can().toggleStrike(),
        canCode: currentEditor.can().toggleCode(),
        canTextColor: currentEditor.can().toggleMark("textColor"),
        canHighlight: currentEditor.can().toggleMark("highlight"),
        canHeading: currentEditor.can().toggleHeading({ level: 1 }),
        canAlign: currentEditor.isActive("paragraph") || currentEditor.isActive("heading"),
        canList: currentEditor.can().toggleBulletList(),
        canOrderedList: currentEditor.can().toggleOrderedList(),
        canBlockquote: currentEditor.can().toggleBlockquote(),
        canClearMarks: [
          "bold",
          "italic",
          "underline",
          "strike",
          "code",
          "textColor",
          "highlight",
        ].some((mark) => currentEditor.isActive(mark)),
      };
    },
  });
}

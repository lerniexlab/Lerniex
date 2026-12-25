"use client";

import type { Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CheckSquare,
  Code,
  Eye,
  Italic,
  List,
  ListOrdered,
  Plus,
  Strikethrough,
  Underline,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type {
  EditBlockRequest,
  EditorMode,
  PreviewDeviceMode,
  PreviewScaleMode,
  PreviewThemeMode,
} from "../editorConfig";
import type { HighlightTone, TextColorTone } from "../extensions";
import {
  BLOCK_COMMANDS,
  type BlockCommandItem,
  BlockCommandMenu,
  filterBlockCommands,
} from "./BlockCommandMenu";
import {
  type BlockDialogFields,
  type BlockDialogSpec,
  BlockEditorDialog,
  EMPTY_BLOCK_DIALOG_FIELDS,
} from "./BlockEditorDialog";
import { HighlightColorPicker } from "./HighlightColorPicker";
import { PreviewControlsBar } from "./PreviewControlsBar";
import { SelectionBubble } from "./SelectionBubble";
import { TextColorPicker } from "./TextColorPicker";
import { ToolbarButton, useToolbarEditorState } from "./ToolbarButton";

interface EditorToolbarProps {
  editor: Editor;
  editRequest?: EditBlockRequest | null;
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  previewTheme: PreviewThemeMode;
  onPreviewThemeChange: (theme: PreviewThemeMode) => void;
  previewDevice: PreviewDeviceMode;
  onPreviewDeviceChange: (device: PreviewDeviceMode) => void;
  previewScale: PreviewScaleMode;
  onPreviewScaleChange: (scale: PreviewScaleMode) => void;
}

interface SlashMenuState {
  from: number;
  to: number;
  query: string;
  anchorTop: number;
  anchorBottom: number;
  anchorLeft: number;
}

interface FloatingMenuPosition {
  vertical: "above" | "below";
  top: number;
  left: number;
  maxHeight: number;
  ready: boolean;
}

function computeFloatingMenuPosition(
  anchor: { top: number; bottom: number; left: number; right: number },
  menuEl: HTMLElement,
  align: "left" | "right",
): FloatingMenuPosition {
  const menuRect = menuEl.getBoundingClientRect();
  const viewport = window.visualViewport;
  const vTop = viewport?.offsetTop ?? 0;
  const vLeft = viewport?.offsetLeft ?? 0;
  const vWidth = viewport?.width ?? window.innerWidth;
  const vBottom = vTop + (viewport?.height ?? window.innerHeight);

  const availBelow = Math.max(0, vBottom - anchor.bottom - 12);
  const availAbove = Math.max(0, anchor.top - vTop - 12);
  const vertical = availBelow >= 220 || availBelow >= availAbove ? "below" : "above";
  const maxHeight = Math.max(140, Math.min(420, vertical === "below" ? availBelow : availAbove));
  const menuHeight = Math.min(menuEl.scrollHeight, maxHeight);
  const menuWidth = menuRect.width || Math.min(328, vWidth - 16);

  const rawLeft = align === "right" ? anchor.right - menuWidth : anchor.left;
  const left = Math.max(vLeft + 8, Math.min(rawLeft, vLeft + vWidth - menuWidth - 8));
  const top =
    vertical === "above"
      ? Math.max(vTop + 8, anchor.top - menuHeight - 8)
      : Math.min(anchor.bottom + 8, vBottom - menuHeight - 8);

  return { vertical, top, left, maxHeight, ready: true };
}

/**
 * Orchestrates the top Edit/Preview bars, unified Insert + "/" menu, SelectionBubble, and modals.
 */
export function EditorToolbar({
  editor,
  editRequest,
  mode,
  onModeChange,
  previewTheme,
  onPreviewThemeChange,
  previewDevice,
  onPreviewDeviceChange,
  previewScale,
  onPreviewScaleChange,
}: EditorToolbarProps) {
  const [insertMenuOpen, setInsertMenuOpen] = useState(false);
  const [insertSelection, setInsertSelection] = useState(0);
  const [blockMenuPosition, setBlockMenuPosition] = useState<FloatingMenuPosition>({
    vertical: "below",
    top: 0,
    left: 0,
    maxHeight: 420,
    ready: false,
  });
  const [activeTone, setActiveTone] = useState<HighlightTone>("amber");
  const [activeTextColor, setActiveTextColor] = useState<TextColorTone>("blue");
  const [dialog, setDialog] = useState<BlockDialogSpec | null>(null);
  const [dialogFields, setDialogFields] = useState<BlockDialogFields>(EMPTY_BLOCK_DIALOG_FIELDS);
  const [slashMenu, setSlashMenu] = useState<SlashMenuState | null>(null);
  const [slashSelection, setSlashSelection] = useState(0);

  const insertMenuRef = useRef<HTMLDivElement>(null);
  const insertTriggerRef = useRef<HTMLButtonElement>(null);
  const blockMenuElementRef = useRef<HTMLDivElement>(null);
  const slashMenuRef = useRef<SlashMenuState | null>(null);
  const slashSelectionRef = useRef(0);
  const insertSelectionRef = useRef(0);

  const state = useToolbarEditorState(editor);

  const filteredSlashCommands = useMemo(
    () => filterBlockCommands(slashMenu?.query ?? ""),
    [slashMenu?.query],
  );

  const activeMenuMode: "insert" | "slash" | null = insertMenuOpen
    ? "insert"
    : slashMenu && filteredSlashCommands.length > 0
      ? "slash"
      : null;

  const activeMenuItems = activeMenuMode === "insert" ? BLOCK_COMMANDS : filteredSlashCommands;
  const activeMenuSelection = activeMenuMode === "insert" ? insertSelection : slashSelection;

  const applyHighlightTone = useCallback(
    (tone: HighlightTone) => {
      setActiveTone(tone);
      const isSameToneActive = editor.isActive("highlight", { tone });
      if (isSameToneActive) {
        editor.chain().focus().unsetMark("highlight").run();
      } else {
        editor.chain().focus().setMark("highlight", { tone }).run();
      }
    },
    [editor],
  );

  const toggleCurrentHighlight = useCallback(() => {
    if (editor.isActive("highlight")) {
      editor.chain().focus().unsetMark("highlight").run();
    } else {
      editor.chain().focus().setMark("highlight", { tone: activeTone }).run();
    }
  }, [activeTone, editor]);

  const clearHighlight = useCallback(() => {
    editor.chain().focus().unsetMark("highlight").run();
  }, [editor]);

  const applyTextColor = useCallback(
    (tone: TextColorTone) => {
      setActiveTextColor(tone);
      const isSameColorActive = editor.isActive("textColor", { tone });
      if (isSameColorActive) {
        editor.chain().focus().unsetMark("textColor").run();
      } else {
        editor.chain().focus().setMark("textColor", { tone }).run();
      }
    },
    [editor],
  );

  const toggleCurrentTextColor = useCallback(() => {
    if (editor.isActive("textColor")) {
      editor.chain().focus().unsetMark("textColor").run();
    } else {
      editor.chain().focus().setMark("textColor", { tone: activeTextColor }).run();
    }
  }, [activeTextColor, editor]);

  const clearTextColor = useCallback(() => {
    editor.chain().focus().unsetMark("textColor").run();
  }, [editor]);

  const openDialog = useCallback(
    (nextDialog: BlockDialogSpec, prefill?: Partial<BlockDialogFields>) => {
      const activeLang =
        nextDialog.type === "code" && !nextDialog.insert && editor.isActive("codeBlock")
          ? String(editor.getAttributes("codeBlock")?.language || "typescript")
          : EMPTY_BLOCK_DIALOG_FIELDS.language;
      setDialogFields({
        ...EMPTY_BLOCK_DIALOG_FIELDS,
        language: activeLang,
        ...prefill,
      });
      setDialog(nextDialog);
      setInsertMenuOpen(false);
    },
    [editor],
  );

  // Sync external edit triggers (double-click on block or context menu item)
  useEffect(() => {
    if (!editRequest) return;
    const node = editor.state.doc.nodeAt(editRequest.pos);
    if (!node) return;

    if (editRequest.type === "image" && node.type.name === "imageBlock") {
      openDialog(
        { type: "image", pos: editRequest.pos },
        {
          src: String(node.attrs.src ?? ""),
          alt: String(node.attrs.alt ?? ""),
          caption: String(node.attrs.caption ?? ""),
        },
      );
    } else if (editRequest.type === "callout" && node.type.name === "callout") {
      const rawKind = node.attrs.kind;
      const kind = rawKind === "warning" || rawKind === "tip" ? rawKind : "info";
      openDialog(
        { type: "callout", kind, pos: editRequest.pos },
        { calloutText: String(node.attrs.text ?? "") },
      );
    } else if (editRequest.type === "code" && node.type.name === "codeBlock") {
      openDialog(
        { type: "code", insert: false, pos: editRequest.pos },
        { language: String(node.attrs.language || "typescript") },
      );
    }
  }, [editRequest, editor, openDialog]);

  const runBlockCommand = useCallback(
    (command: BlockCommandItem | undefined, range?: { from: number; to: number }) => {
      if (!command) return;

      slashMenuRef.current = null;
      setSlashMenu(null);
      setInsertMenuOpen(false);

      const chain = editor.chain().focus();
      if (range) {
        chain.deleteRange(range);
      }

      switch (command.id) {
        case "paragraph":
          chain.setParagraph().run();
          break;
        case "heading1":
          chain.toggleHeading({ level: 1 }).run();
          break;
        case "heading2":
          chain.toggleHeading({ level: 2 }).run();
          break;
        case "heading3":
          chain.toggleHeading({ level: 3 }).run();
          break;
        case "bulletList":
          chain.toggleBulletList().run();
          break;
        case "orderedList":
          chain.toggleOrderedList().run();
          break;
        case "checklist":
          chain.insertContent({ type: "checklist" }).run();
          break;
        case "blockquote":
          chain.toggleBlockquote().run();
          break;
        case "codeBlock":
          chain.insertContent({ type: "codeBlock", attrs: { language: "typescript" } }).run();
          break;
        case "tableBlock":
          chain.insertContent({ type: "tableBlock" }).run();
          break;
        case "toggleBlock":
          chain.insertContent({ type: "toggleBlock" }).run();
          break;
        case "lineBreak":
          if (editor.isActive("codeBlock")) {
            chain.insertContent("\n").run();
          } else if (editor.can().setHardBreak()) {
            chain.setHardBreak().run();
          } else {
            const pos = editor.state.selection.to;
            chain.insertContentAt(pos, { type: "paragraph" }).run();
          }
          break;
        case "divider":
          chain.insertContent({ type: "divider" }).run();
          break;
        case "image":
          chain.run();
          openDialog({ type: "image" });
          break;
        case "infoCallout":
        case "warningCallout":
        case "tipCallout":
          chain.run();
          openDialog({
            type: "callout",
            kind:
              command.id === "warningCallout"
                ? "warning"
                : command.id === "tipCallout"
                  ? "tip"
                  : "info",
          });
          break;
      }
    },
    [editor, openDialog],
  );

  // Shared menu placement for both "+ Insert" trigger and "/" slash command
  useLayoutEffect(() => {
    if (!activeMenuMode) return;

    const updatePosition = () => {
      const menuEl = blockMenuElementRef.current;
      if (!menuEl) return;

      if (activeMenuMode === "insert") {
        const trigger = insertTriggerRef.current;
        if (!trigger) return;
        const next = computeFloatingMenuPosition(trigger.getBoundingClientRect(), menuEl, "right");
        setBlockMenuPosition((curr) =>
          curr.ready &&
          curr.vertical === next.vertical &&
          curr.top === next.top &&
          curr.left === next.left &&
          curr.maxHeight === next.maxHeight
            ? curr
            : next,
        );
      } else if (slashMenu) {
        const next = computeFloatingMenuPosition(
          {
            top: slashMenu.anchorTop,
            bottom: slashMenu.anchorBottom,
            left: slashMenu.anchorLeft,
            right: slashMenu.anchorLeft,
          },
          menuEl,
          "left",
        );
        setBlockMenuPosition((curr) =>
          curr.ready &&
          curr.vertical === next.vertical &&
          curr.top === next.top &&
          curr.left === next.left &&
          curr.maxHeight === next.maxHeight
            ? curr
            : next,
        );
      }
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.visualViewport?.addEventListener("resize", updatePosition);
    window.visualViewport?.addEventListener("scroll", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.visualViewport?.removeEventListener("resize", updatePosition);
      window.visualViewport?.removeEventListener("scroll", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [activeMenuMode, slashMenu]);

  // Keyboard navigation & outside dismissal when "+ Insert" menu is open
  useEffect(() => {
    if (!insertMenuOpen) return;

    insertSelectionRef.current = 0;
    setInsertSelection(0);

    const closeMenu = (event: PointerEvent) => {
      if (
        !insertMenuRef.current?.contains(event.target as Node) &&
        !blockMenuElementRef.current?.contains(event.target as Node)
      ) {
        setInsertMenuOpen(false);
      }
    };

    const handleInsertKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setInsertMenuOpen(false);
        insertTriggerRef.current?.focus();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        const next =
          (insertSelectionRef.current + step + BLOCK_COMMANDS.length) % BLOCK_COMMANDS.length;
        insertSelectionRef.current = next;
        setInsertSelection(next);
        blockMenuElementRef.current
          ?.querySelectorAll<HTMLButtonElement>(".lerniex-block-item")
          [next]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        runBlockCommand(BLOCK_COMMANDS[insertSelectionRef.current] ?? BLOCK_COMMANDS[0]);
      }
    };

    document.addEventListener("pointerdown", closeMenu);
    document.addEventListener("keydown", handleInsertKeys);
    return () => {
      document.removeEventListener("pointerdown", closeMenu);
      document.removeEventListener("keydown", handleInsertKeys);
    };
  }, [insertMenuOpen, runBlockCommand]);

  // "/" slash command detection & capture-phase keyboard navigation inside ProseMirror
  useEffect(() => {
    const updateSlashMenu = () => {
      const { selection } = editor.state;
      const { $from, empty } = selection;
      const container = editor.view.dom.closest(".lerniex-editor-container");

      if (!empty || !$from.parent.isTextblock || $from.parent.type.spec.code || !container) {
        slashMenuRef.current = null;
        setSlashMenu(null);
        return;
      }

      const textBefore = $from.parent.textBetween(0, $from.parentOffset, "\n", "\n");
      const match = /\/([a-z0-9-]*)$/i.exec(textBefore);
      if (!match) {
        slashMenuRef.current = null;
        setSlashMenu(null);
        return;
      }

      const slashIndex = match.index;
      if (slashIndex > 0 && !/\s/.test(textBefore[slashIndex - 1] ?? "")) {
        slashMenuRef.current = null;
        setSlashMenu(null);
        return;
      }

      const surface = container.querySelector(".lerniex-editor-surface");
      const surfaceRect = surface?.getBoundingClientRect() ?? container.getBoundingClientRect();
      const caret = editor.view.coordsAtPos(selection.from);
      if (caret.bottom < surfaceRect.top || caret.top > surfaceRect.bottom) {
        slashMenuRef.current = null;
        setSlashMenu(null);
        return;
      }

      const nextMenu: SlashMenuState = {
        from: selection.from - match[0].length,
        to: selection.from,
        query: match[1] ?? "",
        anchorTop: caret.top,
        anchorBottom: caret.bottom,
        anchorLeft: caret.left,
      };
      if (slashMenuRef.current?.query !== nextMenu.query) {
        slashSelectionRef.current = 0;
        setSlashSelection(0);
      }
      slashMenuRef.current = nextMenu;
      setSlashMenu(nextMenu);
    };

    const handleSlashKeyDown = (event: KeyboardEvent) => {
      const currentMenu = slashMenuRef.current;
      if (!currentMenu) return;

      const commands = filterBlockCommands(currentMenu.query);
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        slashMenuRef.current = null;
        setSlashMenu(null);
        return;
      }
      if (commands.length === 0) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        event.stopImmediatePropagation();
        const step = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (slashSelectionRef.current + step + commands.length) % commands.length;
        slashSelectionRef.current = nextIndex;
        setSlashSelection(nextIndex);
        blockMenuElementRef.current
          ?.querySelectorAll<HTMLButtonElement>(".lerniex-block-item")
          [nextIndex]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        event.stopImmediatePropagation();
        runBlockCommand(commands[slashSelectionRef.current] ?? commands[0], {
          from: currentMenu.from,
          to: currentMenu.to,
        });
      }
    };

    const containerElement = editor.view.dom.closest(".lerniex-editor-container");
    editor.on("transaction", updateSlashMenu);
    editor.view.dom.addEventListener("keydown", handleSlashKeyDown, true);
    containerElement?.addEventListener("scroll", updateSlashMenu, true);
    window.addEventListener("resize", updateSlashMenu);
    window.visualViewport?.addEventListener("resize", updateSlashMenu);
    updateSlashMenu();
    return () => {
      editor.off("transaction", updateSlashMenu);
      editor.view.dom.removeEventListener("keydown", handleSlashKeyDown, true);
      containerElement?.removeEventListener("scroll", updateSlashMenu, true);
      window.removeEventListener("resize", updateSlashMenu);
      window.visualViewport?.removeEventListener("resize", updateSlashMenu);
    };
  }, [editor, runBlockCommand]);

  const enterPreviewMode = () => {
    setInsertMenuOpen(false);
    slashMenuRef.current = null;
    setSlashMenu(null);
    onModeChange("preview");
  };

  if (mode === "preview") {
    return (
      <PreviewControlsBar
        previewTheme={previewTheme}
        onPreviewThemeChange={onPreviewThemeChange}
        previewDevice={previewDevice}
        onPreviewDeviceChange={onPreviewDeviceChange}
        previewScale={previewScale}
        onPreviewScaleChange={onPreviewScaleChange}
        onModeChange={onModeChange}
      />
    );
  }

  return (
    <>
      <div
        className="lerniex-editor-toolbar"
        role="toolbar"
        aria-label="Editor formatting and insert blocks"
        onMouseDown={(event) => {
          if (event.target instanceof HTMLButtonElement) event.preventDefault();
        }}
      >
        <div className="lerniex-toolbar-strip">
          <div className="lerniex-toolbar-group" role="group" aria-label="Text formatting">
            <ToolbarButton
              label="Bold (Ctrl+B)"
              shortcut="Control+B"
              tooltipPos="bottom"
              active={state.bold}
              disabled={!state.canBold}
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Italic (Ctrl+I)"
              shortcut="Control+I"
              tooltipPos="bottom"
              active={state.italic}
              disabled={!state.canItalic}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Underline (Ctrl+U)"
              shortcut="Control+U"
              tooltipPos="bottom"
              active={state.underline}
              disabled={!state.canUnderline}
              onClick={() => editor.chain().focus().toggleMark("underline").run()}
            >
              <Underline aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Strikethrough (Ctrl+Shift+S)"
              shortcut="Control+Shift+S"
              tooltipPos="bottom"
              active={state.strike}
              disabled={!state.canStrike}
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Inline code (Ctrl+E)"
              shortcut="Control+E"
              tooltipPos="bottom"
              active={state.code}
              disabled={!state.canCode}
              onClick={() => editor.chain().focus().toggleCode().run()}
            >
              <Code aria-hidden="true" />
            </ToolbarButton>
          </div>

          <div className="lerniex-toolbar-group" role="group" aria-label="Text color and highlight">
            <TextColorPicker
              textColorActive={state.textColor}
              canTextColor={state.canTextColor}
              displayColor={state.textColorTone ?? activeTextColor}
              activeTextColor={state.textColorTone}
              onToggleTextColor={toggleCurrentTextColor}
              onSelectTextColor={applyTextColor}
              onClearTextColor={clearTextColor}
              onBeforeOpen={() => {
                setInsertMenuOpen(false);
              }}
            />

            <HighlightColorPicker
              highlightActive={state.highlight}
              canHighlight={state.canHighlight}
              displayTone={state.highlightTone ?? activeTone}
              activeHighlightTone={state.highlightTone}
              onToggleHighlight={toggleCurrentHighlight}
              onSelectTone={applyHighlightTone}
              onClearHighlight={clearHighlight}
              onBeforeOpen={() => {
                setInsertMenuOpen(false);
              }}
            />
          </div>

          <div className="lerniex-toolbar-group" role="group" aria-label="Lists and checklist">
            <ToolbarButton
              label="Bullet list"
              tooltipPos="bottom"
              active={state.bulletList}
              disabled={!state.canList}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Ordered list"
              tooltipPos="bottom"
              active={state.orderedList}
              disabled={!state.canOrderedList}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListOrdered aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Checklist"
              tooltipPos="bottom"
              active={state.checklist}
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .insertContent({
                    type: "checklist",
                    attrs: { items: [{ text: "", done: false }] },
                  })
                  .run()
              }
            >
              <CheckSquare aria-hidden="true" />
            </ToolbarButton>
          </div>

          <div className="lerniex-toolbar-group" role="group" aria-label="Text alignment">
            <ToolbarButton
              label="Align left"
              tooltipPos="bottom"
              active={state.alignLeft}
              disabled={!state.canAlign}
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
            >
              <AlignLeft aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Align center"
              tooltipPos="bottom"
              active={state.alignCenter}
              disabled={!state.canAlign}
              onClick={() => editor.chain().focus().setTextAlign("center").run()}
            >
              <AlignCenter aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              label="Align right"
              tooltipPos="bottom"
              active={state.alignRight}
              disabled={!state.canAlign}
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
            >
              <AlignRight aria-hidden="true" />
            </ToolbarButton>
          </div>
        </div>

        <div className="lerniex-toolbar-end">
          <button
            type="button"
            className="lerniex-mode-switch-btn"
            aria-label="Switch to student preview"
            data-tooltip="Preview lesson as student"
            data-tooltip-pos="bottom"
            onClick={enterPreviewMode}
          >
            <Eye aria-hidden="true" />
            <span>Preview</span>
          </button>

          <div className="lerniex-insert-menu" ref={insertMenuRef}>
            <button
              ref={insertTriggerRef}
              className="lerniex-insert-trigger"
              type="button"
              id="lerniex-insert-trigger"
              aria-controls="lerniex-block-command-menu"
              aria-expanded={insertMenuOpen}
              aria-haspopup="menu"
              aria-label="Insert block"
              data-tooltip="Insert block (type /)"
              data-tooltip-pos="bottom"
              onClick={() => {
                setBlockMenuPosition((position) => ({ ...position, ready: false }));
                setInsertMenuOpen((isOpen) => !isOpen);
              }}
            >
              <Plus aria-hidden="true" />
              <span>Insert</span>
            </button>
          </div>
        </div>
      </div>

      {activeMenuMode &&
        typeof document !== "undefined" &&
        createPortal(
          <BlockCommandMenu
            ref={blockMenuElementRef}
            id="lerniex-block-command-menu"
            className={`lerniex-floating-block-menu is-${blockMenuPosition.vertical}`}
            style={{
              top: blockMenuPosition.top,
              left: blockMenuPosition.left,
              maxHeight: blockMenuPosition.maxHeight,
              visibility: blockMenuPosition.ready ? "visible" : "hidden",
            }}
            ariaLabel="Insert block"
            items={activeMenuItems}
            selectedIndex={activeMenuSelection}
            onMouseDown={(event) => event.preventDefault()}
            onHoverIndex={(index) => {
              if (activeMenuMode === "insert") {
                insertSelectionRef.current = index;
                setInsertSelection(index);
              } else {
                slashSelectionRef.current = index;
                setSlashSelection(index);
              }
            }}
            onSelect={(command) =>
              runBlockCommand(
                command,
                activeMenuMode === "slash" && slashMenu
                  ? { from: slashMenu.from, to: slashMenu.to }
                  : undefined,
              )
            }
          />,
          document.body,
        )}

      <SelectionBubble
        editor={editor}
        suspended={dialog !== null || slashMenu !== null}
        onSelectTone={applyHighlightTone}
        onClearHighlight={clearHighlight}
        onSelectTextColor={applyTextColor}
        onClearTextColor={clearTextColor}
      />

      <BlockEditorDialog
        editor={editor}
        dialog={dialog}
        initialFields={dialogFields}
        onChangeKind={(kind) =>
          setDialog((curr) => (curr?.type === "callout" ? { ...curr, kind } : curr))
        }
        onDismiss={() => setDialog(null)}
      />
    </>
  );
}

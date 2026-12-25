"use client";

import type { Editor } from "@tiptap/react";
import {
  ArrowDown,
  ArrowUp,
  Bold,
  ClipboardPaste,
  Code,
  Code2,
  Columns3,
  Copy,
  CopyPlus,
  CornerDownLeft,
  Heading1,
  Heading2,
  Highlighter,
  Italic,
  List,
  Pencil,
  Pilcrow,
  Quote,
  RemoveFormatting,
  Rows3,
  Scissors,
  Strikethrough,
  Trash2,
  Underline,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import type { EditBlockRequest } from "../editorConfig";
import type { CalloutKind } from "../engine";

interface EditorContextMenuProps {
  editor: Editor;
  onEditBlock?: (target: Omit<EditBlockRequest, "seq">) => void;
}

interface ContextMenuState {
  x: number;
  y: number;
  top: number;
  left: number;
  measured: boolean;
}

interface TopLevelBlockInfo {
  index: number;
  from: number;
  to: number;
  node: Editor["state"]["doc"]["firstChild"] & {};
}

const QUICK_CODE_LANGUAGES = ["typescript", "python", "javascript", "sql", "java", "bash"] as const;
const CALLOUT_KINDS: ReadonlyArray<{ id: CalloutKind; label: string }> = [
  { id: "info", label: "Info" },
  { id: "tip", label: "Tip" },
  { id: "warning", label: "Warning" },
];

function getTopLevelBlockInfo(editor: Editor): TopLevelBlockInfo | null {
  const { selection, doc } = editor.state;
  const { $from } = selection;

  if ($from.depth >= 1) {
    return {
      index: $from.index(0),
      from: $from.before(1),
      to: $from.after(1),
      node: $from.node(1),
    };
  }

  const node = doc.nodeAt(selection.from);
  if (node) {
    let idx = 0;
    let offset = 0;
    for (let i = 0; i < doc.childCount; i += 1) {
      if (offset === selection.from) {
        idx = i;
        break;
      }
      offset += doc.child(i).nodeSize;
    }
    return {
      index: idx,
      from: selection.from,
      to: selection.from + node.nodeSize,
      node,
    };
  }

  return null;
}

export function EditorContextMenu({ editor, onEditBlock }: EditorContextMenuProps) {
  const [menu, setMenu] = useState<ContextMenuState | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenu(null);
  }, []);

  useEffect(() => {
    const dom = editor.view.dom;

    const handleContextMenu = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest(".cm-editor, input, textarea, select")) {
        return;
      }

      event.preventDefault();

      const { selection } = editor.state;
      const coords = editor.view.posAtCoords({ left: event.clientX, top: event.clientY });

      if (coords) {
        const clickedInsideSelection =
          !selection.empty && coords.pos >= selection.from && coords.pos <= selection.to;

        if (!clickedInsideSelection) {
          const targetNode = coords.inside >= 0 ? editor.state.doc.nodeAt(coords.inside) : null;
          if (targetNode?.isAtom) {
            editor.commands.setNodeSelection(coords.inside);
          } else {
            editor.commands.setTextSelection(coords.pos);
          }
        }
      }

      setMenu({
        x: event.clientX,
        y: event.clientY,
        top: event.clientY,
        left: event.clientX,
        measured: false,
      });
    };

    dom.addEventListener("contextmenu", handleContextMenu);
    return () => {
      dom.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [editor]);

  useLayoutEffect(() => {
    if (!menu) return;

    const updatePosition = () => {
      const el = menuRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewport = window.visualViewport;
      const vLeft = viewport?.offsetLeft ?? 0;
      const vTop = viewport?.offsetTop ?? 0;
      const vWidth = viewport?.width ?? window.innerWidth;
      const vHeight = viewport?.height ?? window.innerHeight;

      const left =
        menu.x + rect.width <= vLeft + vWidth - 8
          ? Math.max(vLeft + 8, menu.x)
          : Math.max(vLeft + 8, vLeft + vWidth - rect.width - 8);

      const top =
        menu.y + rect.height <= vTop + vHeight - 8
          ? Math.max(vTop + 8, menu.y)
          : Math.max(vTop + 8, Math.min(menu.y - rect.height, vTop + vHeight - rect.height - 8));

      setMenu((prev) =>
        prev && prev.top === top && prev.left === left && prev.measured
          ? prev
          : prev
            ? { ...prev, top, left, measured: true }
            : null,
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        editor.view.focus();
        return;
      }
      const items = menuRef.current?.querySelectorAll<HTMLButtonElement>(
        ".lerniex-ctx-item:not(:disabled)",
      );
      if (!items || items.length === 0) return;
      const currentIdx = Array.from(items).indexOf(document.activeElement as HTMLButtonElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[currentIdx < 0 ? 0 : (currentIdx + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[currentIdx <= 0 ? items.length - 1 : currentIdx - 1]?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    updatePosition();
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [closeMenu, editor, menu]);

  if (!menu || typeof document === "undefined") return null;

  const { selection, doc } = editor.state;
  const hasTextSelection = !selection.empty && selection.$from.parent.isTextblock;
  const isCodeBlock = editor.isActive("codeBlock");
  const isImageBlock = editor.isActive("imageBlock");
  const isCalloutBlock = editor.isActive("callout");
  const isTableBlock = editor.isActive("tableBlock");
  const currentLanguage = isCodeBlock
    ? String(editor.getAttributes("codeBlock")?.language || "text")
    : "";
  const currentCalloutKind = isCalloutBlock
    ? String(editor.getAttributes("callout")?.kind || "info")
    : "info";

  const blockInfo = getTopLevelBlockInfo(editor);
  const canMoveUp = Boolean(blockInfo && blockInfo.index > 0);
  const canMoveDown = Boolean(blockInfo && blockInfo.index < doc.childCount - 1);
  const canClearMarks =
    editor.isActive("bold") ||
    editor.isActive("italic") ||
    editor.isActive("underline") ||
    editor.isActive("strike") ||
    editor.isActive("code") ||
    editor.isActive("textColor") ||
    editor.isActive("highlight");

  const handleCopy = async () => {
    const text = hasTextSelection
      ? doc.textBetween(selection.from, selection.to, "\n")
      : (blockInfo?.node.textContent ?? "");
    closeMenu();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success(hasTextSelection ? "Copied selection" : "Copied block");
    } catch {
      toast.info("Press Ctrl+C to copy");
    }
  };

  const handleCut = async () => {
    if (!hasTextSelection) return;
    const text = doc.textBetween(selection.from, selection.to, "\n");
    closeMenu();
    try {
      await navigator.clipboard.writeText(text);
      editor.chain().focus().deleteSelection().run();
    } catch {
      toast.info("Press Ctrl+X to cut");
    }
  };

  const handlePaste = async () => {
    closeMenu();
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        editor.chain().focus().insertContent(text).run();
      }
    } catch {
      toast.info("Press Ctrl+V to paste");
    }
  };

  const handleMoveBlock = (direction: -1 | 1) => {
    if (!blockInfo) return;
    const targetIndex = blockInfo.index + direction;
    if (targetIndex < 0 || targetIndex >= doc.childCount) return;

    closeMenu();
    editor
      .chain()
      .focus()
      .command(({ tr, dispatch }) => {
        const currentNode = doc.child(blockInfo.index);
        if (direction === -1) {
          const prevNode = doc.child(targetIndex);
          const prevFrom = blockInfo.from - prevNode.nodeSize;
          tr.delete(blockInfo.from, blockInfo.to);
          tr.insert(prevFrom, currentNode);
        } else {
          const nextNode = doc.child(targetIndex);
          const insertAfter = blockInfo.to + nextNode.nodeSize;
          tr.insert(insertAfter, currentNode);
          tr.delete(blockInfo.from, blockInfo.to);
        }
        dispatch?.(tr);
        return true;
      })
      .run();
  };

  const handleAddTableRow = () => {
    if (!blockInfo || blockInfo.node.type.name !== "tableBlock") return;
    const raw = blockInfo.node.attrs.rows;
    const rows = Array.isArray(raw) ? (raw as string[][]) : [];
    const colCount = rows[0]?.length ?? 2;
    const nextRows = [...rows, Array.from({ length: colCount }, () => "")];
    closeMenu();
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.setNodeMarkup(blockInfo.from, undefined, { ...blockInfo.node.attrs, rows: nextRows });
        return true;
      })
      .run();
  };

  const handleAddTableColumn = () => {
    if (!blockInfo || blockInfo.node.type.name !== "tableBlock") return;
    const raw = blockInfo.node.attrs.rows;
    const rows = Array.isArray(raw) ? (raw as string[][]) : [];
    const colCount = rows[0]?.length ?? 2;
    const nextRows = rows.map((row, idx) => [...row, idx === 0 ? `Column ${colCount + 1}` : ""]);
    closeMenu();
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.setNodeMarkup(blockInfo.from, undefined, { ...blockInfo.node.attrs, rows: nextRows });
        return true;
      })
      .run();
  };

  const handleDuplicateBlock = () => {
    if (!blockInfo) return;
    closeMenu();
    editor.chain().focus().insertContentAt(blockInfo.to, blockInfo.node.toJSON()).run();
  };

  const handleAddParagraphBelow = () => {
    if (!blockInfo) return;
    closeMenu();
    editor
      .chain()
      .focus()
      .insertContentAt(blockInfo.to, { type: "paragraph" })
      .setTextSelection(blockInfo.to + 1)
      .run();
  };

  const handleDeleteBlock = () => {
    if (!blockInfo) return;
    closeMenu();
    editor.chain().focus().deleteRange({ from: blockInfo.from, to: blockInfo.to }).run();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="lerniex-context-menu"
      role="menu"
      aria-label="Editor context menu"
      style={{
        top: menu.top,
        left: menu.left,
        visibility: menu.measured ? "visible" : "hidden",
      }}
      onMouseDown={(event) => event.preventDefault()}
    >
      {hasTextSelection ? (
        <div className="lerniex-ctx-quick-row">
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Bold"
            aria-keyshortcuts="Control+B"
            data-tooltip="Bold (Ctrl+B)"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("bold")}
            onClick={() => {
              editor.chain().focus().toggleBold().run();
              closeMenu();
            }}
          >
            <Bold aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Italic"
            aria-keyshortcuts="Control+I"
            data-tooltip="Italic (Ctrl+I)"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("italic")}
            onClick={() => {
              editor.chain().focus().toggleItalic().run();
              closeMenu();
            }}
          >
            <Italic aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Underline"
            aria-keyshortcuts="Control+U"
            data-tooltip="Underline (Ctrl+U)"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("underline")}
            onClick={() => {
              editor.chain().focus().toggleMark("underline").run();
              closeMenu();
            }}
          >
            <Underline aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Strikethrough"
            data-tooltip="Strikethrough"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("strike")}
            onClick={() => {
              editor.chain().focus().toggleStrike().run();
              closeMenu();
            }}
          >
            <Strikethrough aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Inline code"
            aria-keyshortcuts="Control+E"
            data-tooltip="Inline code (Ctrl+E)"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("code")}
            onClick={() => {
              editor.chain().focus().toggleCode().run();
              closeMenu();
            }}
          >
            <Code aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Highlight"
            data-tooltip="Highlight"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("highlight")}
            onClick={() => {
              editor.chain().focus().toggleMark("highlight").run();
              closeMenu();
            }}
          >
            <Highlighter aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="lerniex-ctx-quick-row">
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Text"
            data-tooltip="Paragraph text"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("paragraph")}
            onClick={() => {
              editor.chain().focus().setParagraph().run();
              closeMenu();
            }}
          >
            <Pilcrow aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Heading 1"
            data-tooltip="Heading 1"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("heading", { level: 1 })}
            onClick={() => {
              editor.chain().focus().toggleHeading({ level: 1 }).run();
              closeMenu();
            }}
          >
            <Heading1 aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Heading 2"
            data-tooltip="Heading 2"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("heading", { level: 2 })}
            onClick={() => {
              editor.chain().focus().toggleHeading({ level: 2 }).run();
              closeMenu();
            }}
          >
            <Heading2 aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Bullet list"
            data-tooltip="Bullet list"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("bulletList")}
            onClick={() => {
              editor.chain().focus().toggleBulletList().run();
              closeMenu();
            }}
          >
            <List aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Quote"
            data-tooltip="Quote"
            data-tooltip-pos="top"
            aria-pressed={editor.isActive("blockquote")}
            onClick={() => {
              editor.chain().focus().toggleBlockquote().run();
              closeMenu();
            }}
          >
            <Quote aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lerniex-ctx-quick-btn"
            aria-label="Code block"
            data-tooltip="Code block"
            data-tooltip-pos="top"
            aria-pressed={isCodeBlock}
            onClick={() => {
              editor
                .chain()
                .focus()
                .toggleNode("codeBlock", "paragraph", { language: "text" })
                .run();
              closeMenu();
            }}
          >
            <Code2 aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="lerniex-ctx-section">
        <div className="lerniex-ctx-lang-label">Clipboard</div>
        {hasTextSelection && (
          <button
            type="button"
            role="menuitem"
            aria-keyshortcuts="Control+X"
            className="lerniex-ctx-item"
            onClick={handleCut}
          >
            <Scissors aria-hidden="true" />
            <span>Cut</span>
            <kbd>Ctrl+X</kbd>
          </button>
        )}
        <button
          type="button"
          role="menuitem"
          aria-keyshortcuts="Control+C"
          className="lerniex-ctx-item"
          disabled={!hasTextSelection && !blockInfo?.node.textContent}
          onClick={handleCopy}
        >
          <Copy aria-hidden="true" />
          <span>{hasTextSelection ? "Copy" : "Copy block text"}</span>
          <kbd>Ctrl+C</kbd>
        </button>
        <button
          type="button"
          role="menuitem"
          aria-keyshortcuts="Control+V"
          className="lerniex-ctx-item"
          onClick={handlePaste}
        >
          <ClipboardPaste aria-hidden="true" />
          <span>Paste</span>
          <kbd>Ctrl+V</kbd>
        </button>
      </div>

      {isCodeBlock && (
        <div className="lerniex-ctx-section">
          <div className="lerniex-ctx-lang-label">Code language</div>
          <div className="lerniex-ctx-lang-grid">
            {QUICK_CODE_LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`lerniex-ctx-lang-chip${currentLanguage === lang ? " is-active" : ""}`}
                onClick={() => {
                  editor.chain().focus().updateAttributes("codeBlock", { language: lang }).run();
                  closeMenu();
                }}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      )}

      {isCalloutBlock && blockInfo && (
        <div className="lerniex-ctx-section">
          <div className="lerniex-ctx-lang-label">Callout tone</div>
          <div className="lerniex-ctx-lang-grid">
            {CALLOUT_KINDS.map((kind) => (
              <button
                key={kind.id}
                type="button"
                className={`lerniex-ctx-lang-chip${currentCalloutKind === kind.id ? " is-active" : ""}`}
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .command(({ tr }) => {
                      tr.setNodeMarkup(blockInfo.from, undefined, {
                        ...blockInfo.node.attrs,
                        kind: kind.id,
                      });
                      return true;
                    })
                    .run();
                  closeMenu();
                }}
              >
                {kind.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {isTableBlock && blockInfo && (
        <div className="lerniex-ctx-section">
          <div className="lerniex-ctx-lang-label">Table</div>
          <button
            type="button"
            role="menuitem"
            className="lerniex-ctx-item"
            onClick={handleAddTableRow}
          >
            <Rows3 aria-hidden="true" />
            <span>Add row</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="lerniex-ctx-item"
            onClick={handleAddTableColumn}
          >
            <Columns3 aria-hidden="true" />
            <span>Add column</span>
          </button>
        </div>
      )}

      {(isImageBlock || isCalloutBlock || isCodeBlock) && onEditBlock && blockInfo && (
        <div className="lerniex-ctx-section">
          <button
            type="button"
            role="menuitem"
            className="lerniex-ctx-item"
            onClick={() => {
              const type = isImageBlock ? "image" : isCalloutBlock ? "callout" : "code";
              closeMenu();
              onEditBlock({ type, pos: blockInfo.from });
            }}
          >
            <Pencil aria-hidden="true" />
            <span>
              {isImageBlock
                ? "Edit image..."
                : isCalloutBlock
                  ? "Edit callout message..."
                  : "Custom language..."}
            </span>
          </button>
        </div>
      )}

      <div className="lerniex-ctx-section">
        <div className="lerniex-ctx-lang-label">Block</div>
        {canClearMarks && (
          <button
            type="button"
            role="menuitem"
            className="lerniex-ctx-item"
            onClick={() => {
              editor.chain().focus().unsetAllMarks().run();
              closeMenu();
            }}
          >
            <RemoveFormatting aria-hidden="true" />
            <span>Clear formatting</span>
          </button>
        )}
        {blockInfo && (
          <>
            <button
              type="button"
              role="menuitem"
              className="lerniex-ctx-item"
              disabled={!canMoveUp}
              onClick={() => handleMoveBlock(-1)}
            >
              <ArrowUp aria-hidden="true" />
              <span>Move up</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lerniex-ctx-item"
              disabled={!canMoveDown}
              onClick={() => handleMoveBlock(1)}
            >
              <ArrowDown aria-hidden="true" />
              <span>Move down</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lerniex-ctx-item"
              onClick={handleDuplicateBlock}
            >
              <CopyPlus aria-hidden="true" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lerniex-ctx-item"
              onClick={handleAddParagraphBelow}
            >
              <CornerDownLeft aria-hidden="true" />
              <span>New line below</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="lerniex-ctx-item is-danger"
              onClick={handleDeleteBlock}
            >
              <Trash2 aria-hidden="true" />
              <span>Delete</span>
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

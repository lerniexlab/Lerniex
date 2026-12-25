"use client";

import type { NodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import { Check, Plus, X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { ChecklistItemData } from "../engine";

function normalizeChecklistItems(raw: unknown): ChecklistItemData[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [{ text: "", done: false }];
  }
  return raw.map((item) => {
    const rec = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
    return {
      text: typeof rec.text === "string" ? rec.text : "",
      done: rec.done === true,
    };
  });
}

/**
 * Interactive checklist React NodeView supporting keyboard item creation and deletion.
 */
export function ChecklistNodeView({ node, editor, updateAttributes, deleteNode }: NodeViewProps) {
  const items = normalizeChecklistItems(node.attrs.items);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const didMountFocusRef = useRef(false);

  useEffect(() => {
    if (didMountFocusRef.current) return;
    didMountFocusRef.current = true;
    // Focus newly inserted blank checklist while user is actively writing in the editor
    if (editor.isFocused && items.length === 1 && items[0]?.text === "") {
      window.requestAnimationFrame(() => {
        inputRefs.current[0]?.focus();
      });
    }
  }, [editor, items]);

  const commitItems = (nextItems: ChecklistItemData[]) => {
    updateAttributes({ items: nextItems });
  };

  const toggleItem = (index: number) => {
    commitItems(items.map((item, idx) => (idx === index ? { ...item, done: !item.done } : item)));
  };

  const updateText = (index: number, text: string) => {
    commitItems(items.map((item, idx) => (idx === index ? { ...item, text } : item)));
  };

  const addItemAfter = (index: number) => {
    const next = [
      ...items.slice(0, index + 1),
      { text: "", done: false },
      ...items.slice(index + 1),
    ];
    commitItems(next);
    window.requestAnimationFrame(() => {
      inputRefs.current[index + 1]?.focus();
    });
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) {
      deleteNode();
      window.requestAnimationFrame(() => {
        editor.commands.focus();
      });
      return;
    }
    const next = items.filter((_, idx) => idx !== index);
    commitItems(next);
    window.requestAnimationFrame(() => {
      const targetIdx = Math.max(0, index - 1);
      inputRefs.current[targetIdx]?.focus();
    });
  };

  const doneCount = items.filter((item) => item.done).length;
  const renderedRows: ReactNode[] = [];
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    if (!item) continue;
    renderedRows.push(
      <div key={`chk-${index}`} className={`lerniex-checklist-row${item.done ? " is-done" : ""}`}>
        <button
          type="button"
          aria-pressed={item.done}
          aria-label={item.done ? "Mark item incomplete" : "Mark item complete"}
          data-tooltip={item.done ? "Mark incomplete" : "Mark complete"}
          data-tooltip-pos="top"
          className={`lerniex-checklist-toggle${item.done ? " is-checked" : ""}`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => toggleItem(index)}
        >
          {item.done && <Check aria-hidden="true" />}
        </button>

        <input
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          className="lerniex-checklist-input"
          value={item.text}
          placeholder="Checklist item…"
          aria-label={`Checklist item ${index + 1}`}
          onChange={(event) => updateText(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addItemAfter(index);
            } else if (event.key === "Backspace" && item.text === "") {
              event.preventDefault();
              removeItem(index);
            } else if (event.key === "ArrowUp" && index > 0) {
              event.preventDefault();
              inputRefs.current[index - 1]?.focus();
            } else if (event.key === "ArrowDown" && index < items.length - 1) {
              event.preventDefault();
              inputRefs.current[index + 1]?.focus();
            }
          }}
        />

        {items.length > 1 && (
          <button
            type="button"
            className="lerniex-checklist-remove"
            aria-label="Remove item"
            data-tooltip="Remove item"
            data-tooltip-pos="left"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => removeItem(index)}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </div>,
    );
  }

  return (
    <NodeViewWrapper className="lerniex-checklist-block" data-type="checklist">
      <div className="lerniex-checklist-items" contentEditable={false}>
        {renderedRows}
      </div>

      <div className="lerniex-checklist-footer" contentEditable={false}>
        <button
          type="button"
          className="lerniex-checklist-add"
          data-tooltip="Add checklist item"
          data-tooltip-pos="right"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => addItemAfter(items.length - 1)}
        >
          <Plus aria-hidden="true" />
          <span>Add item</span>
        </button>

        {items.length > 1 && (
          <span className="lerniex-checklist-count">
            {doneCount}/{items.length} done
          </span>
        )}
      </div>
    </NodeViewWrapper>
  );
}

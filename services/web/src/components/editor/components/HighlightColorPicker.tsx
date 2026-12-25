"use client";

import { ChevronDown, Eraser, Highlighter } from "lucide-react";
import { createPortal } from "react-dom";
import { HIGHLIGHT_TONES, type HighlightTone } from "../extensions";
import { keepSelection, useAnchoredPopover } from "./ToolbarButton";

interface HighlightColorPickerProps {
  highlightActive: boolean;
  canHighlight: boolean;
  displayTone: HighlightTone;
  activeHighlightTone: HighlightTone | null;
  onToggleHighlight: () => void;
  onSelectTone: (tone: HighlightTone) => void;
  onClearHighlight: () => void;
  onBeforeOpen?: () => void;
}

/**
 * Split highlight button paired with a portaled 5x2 mode-adaptive surface color palette.
 */
export function HighlightColorPicker({
  highlightActive,
  canHighlight,
  displayTone,
  activeHighlightTone,
  onToggleHighlight,
  onSelectTone,
  onClearHighlight,
  onBeforeOpen,
}: HighlightColorPickerProps) {
  const { menuOpen, setMenuOpen, menuPosition, triggerRef, popoverRef } = useAnchoredPopover();

  return (
    <>
      <div className="lerniex-highlight-split">
        <button
          className="lerniex-toolbar-button lerniex-highlight-main"
          type="button"
          aria-label="Highlight selection"
          data-tooltip="Highlight selection"
          data-tooltip-pos="bottom"
          aria-pressed={highlightActive}
          disabled={!canHighlight}
          onMouseDown={keepSelection}
          onClick={onToggleHighlight}
        >
          <Highlighter aria-hidden="true" />
          <span className={`lerniex-highlight-dot is-${displayTone}`} aria-hidden="true" />
        </button>
        <button
          ref={triggerRef}
          className="lerniex-toolbar-button lerniex-highlight-caret"
          type="button"
          aria-label="Choose highlight color"
          data-tooltip="Choose highlight color"
          data-tooltip-pos="bottom"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          disabled={!canHighlight}
          onMouseDown={keepSelection}
          onClick={() => {
            onBeforeOpen?.();
            setMenuOpen((open) => !open);
          }}
        >
          <ChevronDown aria-hidden="true" />
        </button>
      </div>

      {menuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            className="lerniex-highlight-popover"
            style={{ top: menuPosition.top, left: menuPosition.left }}
            role="menu"
            aria-label="Highlight surface colors"
            onMouseDown={(event) => event.preventDefault()}
          >
            <div className="lerniex-highlight-grid-header">
              <span>Highlight</span>
              {highlightActive && (
                <button
                  type="button"
                  role="menuitem"
                  className="lerniex-highlight-reset-btn"
                  aria-label="Remove highlight"
                  data-tooltip="Remove highlight"
                  data-tooltip-pos="top"
                  onClick={() => {
                    onClearHighlight();
                    setMenuOpen(false);
                  }}
                >
                  <Eraser aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            <div className="lerniex-highlight-grid">
              {HIGHLIGHT_TONES.map((tone) => {
                const isSelected = highlightActive && activeHighlightTone === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    aria-label={`Highlight ${tone.label}`}
                    data-tooltip={tone.label}
                    data-tooltip-pos="top"
                    className={`lerniex-highlight-swatch is-${tone.id}${isSelected ? " is-selected" : ""}`}
                    onClick={() => {
                      onSelectTone(tone.id);
                      setMenuOpen(false);
                    }}
                  />
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

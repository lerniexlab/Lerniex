"use client";

import { Baseline, ChevronDown, RotateCcw } from "lucide-react";
import { createPortal } from "react-dom";
import { TEXT_COLOR_TONES, type TextColorTone } from "../extensions";
import { keepSelection, useAnchoredPopover } from "./ToolbarButton";

interface TextColorPickerProps {
  textColorActive: boolean;
  canTextColor: boolean;
  displayColor: TextColorTone;
  activeTextColor: TextColorTone | null;
  onToggleTextColor: () => void;
  onSelectTextColor: (tone: TextColorTone) => void;
  onClearTextColor: () => void;
  onBeforeOpen?: () => void;
}

/**
 * Split text-color button paired with a portaled 5x2 theme-adaptive ink color palette.
 */
export function TextColorPicker({
  textColorActive,
  canTextColor,
  displayColor,
  activeTextColor,
  onToggleTextColor,
  onSelectTextColor,
  onClearTextColor,
  onBeforeOpen,
}: TextColorPickerProps) {
  const { menuOpen, setMenuOpen, menuPosition, triggerRef, popoverRef } = useAnchoredPopover();

  return (
    <>
      <div className="lerniex-highlight-split">
        <button
          className="lerniex-toolbar-button lerniex-highlight-main"
          type="button"
          aria-label="Text color"
          data-tooltip="Text color"
          data-tooltip-pos="bottom"
          aria-pressed={textColorActive}
          disabled={!canTextColor}
          onMouseDown={keepSelection}
          onClick={onToggleTextColor}
        >
          <Baseline aria-hidden="true" />
          <span className={`lerniex-text-color-bar is-${displayColor}`} aria-hidden="true" />
        </button>
        <button
          ref={triggerRef}
          className="lerniex-toolbar-button lerniex-highlight-caret"
          type="button"
          aria-label="Choose text color"
          data-tooltip="Choose text color"
          data-tooltip-pos="bottom"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          disabled={!canTextColor}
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
            aria-label="Text ink colors"
            onMouseDown={(event) => event.preventDefault()}
          >
            <div className="lerniex-highlight-grid-header">
              <span>Text color</span>
              {textColorActive && (
                <button
                  type="button"
                  role="menuitem"
                  className="lerniex-highlight-reset-btn"
                  aria-label="Reset text color"
                  data-tooltip="Reset to default color"
                  data-tooltip-pos="top"
                  onClick={() => {
                    onClearTextColor();
                    setMenuOpen(false);
                  }}
                >
                  <RotateCcw aria-hidden="true" />
                  <span>Default</span>
                </button>
              )}
            </div>
            <div className="lerniex-highlight-grid">
              {TEXT_COLOR_TONES.map((tone) => {
                const isSelected = textColorActive && activeTextColor === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    aria-label={`Text color ${tone.label}`}
                    data-tooltip={tone.label}
                    data-tooltip-pos="top"
                    className={`lerniex-text-color-swatch is-${tone.id}${isSelected ? " is-selected" : ""}`}
                    onClick={() => {
                      onSelectTextColor(tone.id);
                      setMenuOpen(false);
                    }}
                  >
                    <span aria-hidden="true">A</span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

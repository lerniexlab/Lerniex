"use client";

import { Monitor, Moon, PencilLine, Smartphone, Sun, Tablet } from "lucide-react";
import type {
  EditorMode,
  PreviewDeviceMode,
  PreviewScaleMode,
  PreviewThemeMode,
} from "../editorConfig";

interface PreviewControlsBarProps {
  previewTheme: PreviewThemeMode;
  onPreviewThemeChange: (theme: PreviewThemeMode) => void;
  previewDevice: PreviewDeviceMode;
  onPreviewDeviceChange: (device: PreviewDeviceMode) => void;
  previewScale: PreviewScaleMode;
  onPreviewScaleChange: (scale: PreviewScaleMode) => void;
  onModeChange: (mode: EditorMode) => void;
}

/**
 * Top bar rendered in Student Preview mode for switching color theme, device width, and scale.
 */
export function PreviewControlsBar({
  previewTheme,
  onPreviewThemeChange,
  previewDevice,
  onPreviewDeviceChange,
  previewScale,
  onPreviewScaleChange,
  onModeChange,
}: PreviewControlsBarProps) {
  return (
    <div
      className="lerniex-editor-toolbar lerniex-preview-toolbar"
      role="toolbar"
      aria-label="Preview options"
    >
      <div className="lerniex-preview-controls">
        <div className="lerniex-segmented" aria-label="Preview color mode">
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewTheme === "auto"}
            data-tooltip="Match app theme"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewThemeChange("auto")}
          >
            <span>Auto</span>
          </button>
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewTheme === "light"}
            aria-label="Light mode preview"
            data-tooltip="Light mode"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewThemeChange("light")}
          >
            <Sun aria-hidden="true" />
            <span>Light</span>
          </button>
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewTheme === "dark"}
            aria-label="Dark mode preview"
            data-tooltip="Dark mode"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewThemeChange("dark")}
          >
            <Moon aria-hidden="true" />
            <span>Dark</span>
          </button>
        </div>

        <span className="lerniex-toolbar-sep lerniex-preview-sep-hide" aria-hidden="true" />

        <div
          className="lerniex-segmented lerniex-preview-devices"
          aria-label="Preview viewport width"
        >
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewDevice === "desktop"}
            aria-label="Desktop width"
            data-tooltip="Desktop width"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewDeviceChange("desktop")}
          >
            <Monitor aria-hidden="true" />
            <span className="lerniex-hide-label">Desktop</span>
          </button>
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewDevice === "tablet"}
            aria-label="Tablet width"
            data-tooltip="Tablet width"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewDeviceChange("tablet")}
          >
            <Tablet aria-hidden="true" />
            <span className="lerniex-hide-label">Tablet</span>
          </button>
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewDevice === "mobile"}
            aria-label="Mobile width"
            data-tooltip="Mobile width"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewDeviceChange("mobile")}
          >
            <Smartphone aria-hidden="true" />
            <span className="lerniex-hide-label">Mobile</span>
          </button>
        </div>

        <span className="lerniex-toolbar-sep lerniex-preview-scale-sep" aria-hidden="true" />

        <div className="lerniex-segmented lerniex-preview-scale" aria-label="Preview reading size">
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewScale === "compact"}
            data-tooltip="Compact reading text"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewScaleChange("compact")}
          >
            <span>A-</span>
          </button>
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewScale === "default"}
            data-tooltip="Default reading text"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewScaleChange("default")}
          >
            <span>A</span>
          </button>
          <button
            type="button"
            className="lerniex-segmented-btn"
            aria-pressed={previewScale === "comfortable"}
            data-tooltip="Comfortable reading text"
            data-tooltip-pos="bottom"
            onClick={() => onPreviewScaleChange("comfortable")}
          >
            <span>A+</span>
          </button>
        </div>
      </div>

      <div className="lerniex-toolbar-end">
        <button
          type="button"
          className="lerniex-mode-switch-btn is-edit"
          data-tooltip="Back to editor"
          data-tooltip-pos="bottom"
          onClick={() => onModeChange("edit")}
        >
          <PencilLine aria-hidden="true" />
          <span>Edit</span>
        </button>
      </div>
    </div>
  );
}

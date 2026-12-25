"use client";

import { Button } from "@/components/ui/buttons/button";
import type { Editor } from "@tiptap/react";
import { ClipboardPaste, Info, Lightbulb, TriangleAlert, X } from "lucide-react";
import { type FormEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { type CalloutKind, isSafeHttpUrl } from "../engine";

export type BlockDialogSpec =
  | { type: "image"; pos?: number }
  | { type: "callout"; kind: CalloutKind; pos?: number }
  | { type: "code"; insert: boolean; pos?: number };

export interface BlockDialogFields {
  src: string;
  alt: string;
  caption: string;
  calloutText: string;
  language: string;
}

export const EMPTY_BLOCK_DIALOG_FIELDS: BlockDialogFields = {
  src: "",
  alt: "",
  caption: "",
  calloutText: "",
  language: "typescript",
};

const CODE_LANGUAGE_PRESETS = [
  "typescript",
  "python",
  "javascript",
  "sql",
  "java",
  "cpp",
  "bash",
  "json",
] as const;

const CALLOUT_META: Record<CalloutKind, { label: string; icon: ReactNode; placeholder: string }> = {
  info: {
    label: "Info",
    icon: <Info aria-hidden="true" />,
    placeholder: "Explain an important concept or prerequisite...",
  },
  warning: {
    label: "Warning",
    icon: <TriangleAlert aria-hidden="true" />,
    placeholder: "Warn students about a common mistake or edge case...",
  },
  tip: {
    label: "Tip",
    icon: <Lightbulb aria-hidden="true" />,
    placeholder: "Share a practical shortcut or best practice...",
  },
};

interface BlockEditorDialogProps {
  editor: Editor;
  dialog: BlockDialogSpec | null;
  initialFields: BlockDialogFields;
  onChangeKind?: (kind: CalloutKind) => void;
  onDismiss: () => void;
}

/**
 * Portaled modal form for creating or editing Image, Callout, and Code block metadata.
 */
export function BlockEditorDialog({
  editor,
  dialog,
  initialFields,
  onChangeKind,
  onDismiss,
}: BlockEditorDialogProps) {
  const [fields, setFields] = useState<BlockDialogFields>(initialFields);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagePreviewStatus, setImagePreviewStatus] = useState<
    "idle" | "loading" | "loaded" | "error"
  >("idle");

  const firstFieldRef = useRef<HTMLInputElement>(null);
  const calloutFieldRef = useRef<HTMLTextAreaElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!dialog) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setClosing(false);
    setFields(initialFields);
    setError(null);
  }, [dialog, initialFields]);

  useEffect(() => {
    if (dialog?.type === "callout") calloutFieldRef.current?.focus();
    else if (dialog) firstFieldRef.current?.focus();
  }, [dialog]);

  useEffect(() => {
    if (dialog?.type !== "image") {
      setImagePreviewStatus("idle");
      return;
    }
    const trimmed = fields.src.trim();
    if (!isSafeHttpUrl(trimmed)) {
      setImagePreviewStatus("idle");
      return;
    }
    setImagePreviewStatus("loading");
  }, [dialog, fields.src]);

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    },
    [],
  );

  const finishClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setClosing(false);
    onDismiss();
    editor.view.focus();
  }, [editor, onDismiss]);

  const requestClose = useCallback(() => {
    if (!dialog || closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(finishClose, 180);
  }, [closing, dialog, finishClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dialog) return;
    setError(null);

    if (dialog.type === "image") {
      const src = fields.src.trim();
      if (!isSafeHttpUrl(src)) {
        setError("Enter a valid http(s) image URL to continue.");
        return;
      }
      const attrs = { src, alt: fields.alt.trim(), caption: fields.caption.trim() };
      if (typeof dialog.pos === "number") {
        const nodePos = dialog.pos;
        editor
          .chain()
          .focus()
          .command(({ tr }) => {
            tr.setNodeMarkup(nodePos, undefined, attrs);
            return true;
          })
          .run();
      } else {
        editor.chain().focus().insertContent({ type: "imageBlock", attrs }).run();
      }
    } else if (dialog.type === "callout") {
      const text = fields.calloutText.trim();
      if (!text) {
        setError("Add a message to your callout.");
        return;
      }
      const attrs = { kind: dialog.kind, text };
      if (typeof dialog.pos === "number") {
        const nodePos = dialog.pos;
        editor
          .chain()
          .focus()
          .command(({ tr }) => {
            tr.setNodeMarkup(nodePos, undefined, attrs);
            return true;
          })
          .run();
      } else {
        editor.chain().focus().insertContent({ type: "callout", attrs }).run();
      }
    } else {
      const language = fields.language.trim() || "text";
      const chain = editor.chain().focus();
      if (typeof dialog.pos === "number") {
        const nodePos = dialog.pos;
        chain
          .command(({ tr }) => {
            tr.setNodeMarkup(nodePos, undefined, { language });
            return true;
          })
          .run();
      } else if (dialog.insert) {
        chain.insertContent({ type: "codeBlock", attrs: { language } }).run();
      } else if (editor.isActive("codeBlock")) {
        chain.updateAttributes("codeBlock", { language }).run();
      } else {
        chain.toggleNode("codeBlock", "paragraph", { language }).run();
      }
    }

    requestClose();
  };

  const handlePasteImageUrl = async () => {
    try {
      const pasted = (await navigator.clipboard.readText()).trim();
      if (pasted) {
        setError(null);
        setFields((prev) => ({ ...prev, src: pasted }));
      }
    } catch {
      toast.info("Press Ctrl+V in the URL field");
    }
  };

  if (!dialog || typeof document === "undefined") return null;

  const trimmedImageSrc = fields.src.trim();
  const hasSafeImageSrc = dialog.type === "image" && isSafeHttpUrl(trimmedImageSrc);

  return createPortal(
    <div
      className={`lerniex-dialog-backdrop${closing ? " is-closing" : ""}`}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) finishClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") requestClose();
      }}
    >
      <dialog
        open
        className={`lerniex-insert-dialog${closing ? " is-closing" : ""}`}
        aria-modal="true"
        aria-labelledby="lerniex-dialog-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") requestClose();
        }}
      >
        <form noValidate onSubmit={handleSubmit}>
          <div className="lerniex-dialog-heading">
            <div>
              <span className="lerniex-dialog-eyebrow">
                {typeof dialog.pos === "number" ? "EDIT BLOCK" : "INSERT BLOCK"}
              </span>
              <h2 id="lerniex-dialog-title">
                {dialog.type === "image"
                  ? typeof dialog.pos === "number"
                    ? "Edit image"
                    : "Embed an image"
                  : dialog.type === "callout"
                    ? `${typeof dialog.pos === "number" ? "Edit " : ""}${CALLOUT_META[dialog.kind].label} callout`
                    : typeof dialog.pos === "number" || !dialog.insert
                      ? "Code block language"
                      : "Add a code block"}
              </h2>
            </div>
            <button
              className="lerniex-dialog-close"
              type="button"
              aria-label="Close dialog"
              data-tooltip="Close (Esc)"
              data-tooltip-pos="left"
              onClick={requestClose}
            >
              <X aria-hidden="true" />
            </button>
          </div>

          {dialog.type === "image" ? (
            <>
              <label className="lerniex-dialog-field">
                <span>Image URL</span>
                <div className="lerniex-dialog-input-group">
                  <input
                    ref={firstFieldRef}
                    type="text"
                    inputMode="url"
                    placeholder="https://example.com/diagram.png"
                    value={fields.src}
                    aria-invalid={error !== null}
                    aria-describedby={error ? "lerniex-dialog-error" : undefined}
                    onChange={(event) => {
                      if (error) setError(null);
                      setFields({ ...fields, src: event.target.value });
                    }}
                  />
                  {fields.src ? (
                    <button
                      type="button"
                      className="lerniex-input-action-btn"
                      aria-label="Clear URL"
                      data-tooltip="Clear URL"
                      data-tooltip-pos="top"
                      onClick={() => {
                        setError(null);
                        setFields({ ...fields, src: "" });
                        firstFieldRef.current?.focus();
                      }}
                    >
                      <X aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="lerniex-input-action-btn"
                      aria-label="Paste URL from clipboard"
                      data-tooltip="Paste URL"
                      data-tooltip-pos="top"
                      onClick={handlePasteImageUrl}
                    >
                      <ClipboardPaste aria-hidden="true" />
                    </button>
                  )}
                </div>
              </label>
              {hasSafeImageSrc && (
                <div className="lerniex-dialog-preview-card">
                  <span className="lerniex-dialog-preview-label">
                    {imagePreviewStatus === "loading" ? "Loading preview…" : "Live preview"}
                  </span>
                  <div className="lerniex-dialog-image-frame">
                    {imagePreviewStatus === "error" ? (
                      <p className="lerniex-dialog-image-fallback">
                        Unable to load image preview from this URL.
                      </p>
                    ) : (
                      <img
                        src={trimmedImageSrc}
                        alt={fields.alt.trim() || "Preview"}
                        onLoad={() => setImagePreviewStatus("loaded")}
                        onError={() => setImagePreviewStatus("error")}
                      />
                    )}
                  </div>
                  {fields.caption.trim() && (
                    <p className="lerniex-dialog-caption-preview">{fields.caption.trim()}</p>
                  )}
                </div>
              )}
              <div className="lerniex-dialog-field-row">
                <label className="lerniex-dialog-field">
                  <span>
                    Alt text <span className="lerniex-field-optional">Optional</span>
                  </span>
                  <input
                    type="text"
                    placeholder="Describe the visual"
                    value={fields.alt}
                    onChange={(event) => setFields({ ...fields, alt: event.target.value })}
                  />
                </label>
                <label className="lerniex-dialog-field">
                  <span>
                    Caption <span className="lerniex-field-optional">Optional</span>
                  </span>
                  <input
                    type="text"
                    placeholder="Add a caption"
                    value={fields.caption}
                    onChange={(event) => setFields({ ...fields, caption: event.target.value })}
                  />
                </label>
              </div>
            </>
          ) : dialog.type === "callout" ? (
            <>
              <div className="lerniex-callout-kind-picker" aria-label="Callout type">
                {(["info", "warning", "tip"] as const).map((kind) => {
                  const meta = CALLOUT_META[kind];
                  const isActive = dialog.kind === kind;
                  return (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={isActive}
                      className={`lerniex-callout-kind-pill is-${kind}${isActive ? " is-active" : ""}`}
                      onClick={() => onChangeKind?.(kind)}
                    >
                      {meta.icon}
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
              <label className="lerniex-dialog-field">
                <span>Message</span>
                <textarea
                  ref={calloutFieldRef}
                  rows={4}
                  placeholder={CALLOUT_META[dialog.kind].placeholder}
                  value={fields.calloutText}
                  onKeyDown={(event) => {
                    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  onChange={(event) => {
                    if (error) setError(null);
                    setFields({ ...fields, calloutText: event.target.value });
                  }}
                />
              </label>
              {fields.calloutText.trim() && (
                <div className="lerniex-dialog-preview-card">
                  <span className="lerniex-dialog-preview-label">Preview</span>
                  <aside
                    className="lerniex-callout-mini-preview"
                    data-type="callout"
                    data-kind={dialog.kind}
                  >
                    <strong>{CALLOUT_META[dialog.kind].label}</strong>
                    <p>{fields.calloutText.trim()}</p>
                  </aside>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="lerniex-language-presets" aria-label="Language presets">
                {CODE_LANGUAGE_PRESETS.map((lang) => {
                  const isActive = fields.language.trim().toLowerCase() === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={isActive}
                      className={`lerniex-language-chip${isActive ? " is-active" : ""}`}
                      onClick={() => setFields({ ...fields, language: lang })}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
              <label className="lerniex-dialog-field">
                <span>Language</span>
                <input
                  ref={firstFieldRef}
                  type="text"
                  placeholder="typescript"
                  value={fields.language}
                  onChange={(event) => setFields({ ...fields, language: event.target.value })}
                />
                <span className="lerniex-dialog-hint">
                  Pick a preset above or type any language identifier.
                </span>
              </label>
            </>
          )}

          {error && (
            <p className="lerniex-dialog-error" id="lerniex-dialog-error" role="alert">
              {error}
            </p>
          )}

          <div className="lerniex-dialog-actions">
            <Button variant="framed"
              className="lerniex-dialog-cancel"
              type="button"
              onClick={requestClose}
            >
              Cancel
            </Button>
            <Button variant="primary" className="lerniex-dialog-submit" type="submit">
              {dialog.type === "code"
                ? typeof dialog.pos === "number" || !dialog.insert
                  ? "Apply language"
                  : "Insert code"
                : typeof dialog.pos === "number"
                  ? dialog.type === "image"
                    ? "Save image"
                    : "Save callout"
                  : dialog.type === "image"
                    ? "Insert image"
                    : "Insert callout"}
            </Button>
          </div>
        </form>
      </dialog>
    </div>,
    document.body,
  );
}

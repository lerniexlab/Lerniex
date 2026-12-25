"use client";

import { useTheme } from "@/components/theme-provider";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import type { NodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import type { ReactCodeMirrorProps } from "@uiw/react-codemirror";
import { Check, Code2, Copy, CornerDownLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

type EditorExtension = NonNullable<ReactCodeMirrorProps["extensions"]>[number];
type CodeMirrorView = Parameters<NonNullable<ReactCodeMirrorProps["onCreateEditor"]>>[0];

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => <div className="lerniex-codeblock-loading">Loading code…</div>,
});

const CODE_LANGUAGES: ReadonlyArray<{ value: string; label: string }> = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash" },
  { value: "json", label: "JSON" },
  { value: "text", label: "Plain text" },
];

const EDITABLE_SETUP: ReactCodeMirrorProps["basicSetup"] = {
  lineNumbers: true,
  foldGutter: false,
  autocompletion: false,
  highlightActiveLine: true,
  highlightActiveLineGutter: true,
  bracketMatching: true,
  indentOnInput: true,
  dropCursor: false,
};

const READONLY_SETUP: ReactCodeMirrorProps["basicSetup"] = {
  lineNumbers: true,
  foldGutter: false,
  autocompletion: false,
  highlightActiveLine: false,
  highlightActiveLineGutter: false,
  bracketMatching: false,
  indentOnInput: false,
  dropCursor: false,
};

function getLanguageExtensions(rawLanguage: string): EditorExtension[] {
  const normalized = rawLanguage.trim().toLowerCase();
  switch (normalized) {
    case "ts":
    case "tsx":
    case "typescript":
      return [javascript({ typescript: true, jsx: normalized === "tsx" })];
    case "js":
    case "jsx":
    case "javascript":
    case "json":
      return [javascript({ jsx: normalized === "jsx" })];
    case "py":
    case "python":
      return [python()];
    case "java":
      return [java()];
    case "c":
    case "cpp":
    case "c++":
      return [cpp()];
    case "sql":
      return [sql()];
    default:
      return [];
  }
}

export interface CodeMirrorSurfaceProps {
  code: string;
  language: string;
  readOnly?: boolean;
  theme?: "light" | "dark";
  onLanguageChange?: (nextLanguage: string) => void;
  onExitBelow?: () => void;
  onCodeChange?: (nextCode: string) => void;
}

/**
 * Shared CodeMirror code block surface used by both the interactive Tiptap NodeView
 * and the canonical lesson PreviewRenderer so code rendering stays unified.
 */
export function CodeMirrorSurface({
  code,
  language,
  readOnly = false,
  theme,
  onLanguageChange,
  onExitBelow,
  onCodeChange,
}: CodeMirrorSurfaceProps) {
  const { resolvedTheme } = useTheme();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const editorViewRef = useRef<CodeMirrorView | null>(null);
  const initialCodeRef = useRef(code);
  const lastLocalCodeRef = useRef(code);
  const suppressNextChangeRef = useRef(false);

  const normalizedLang = language.trim() || "text";
  const extensions = useMemo(() => getLanguageExtensions(normalizedLang), [normalizedLang]);
  const effectiveTheme = theme ?? (resolvedTheme === "dark" ? "dark" : "light");

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  // Sync external code changes (Undo/Redo, template load, read-only updates)
  // without feeding keystrokes back through a controlled React value prop.
  useEffect(() => {
    if (code === lastLocalCodeRef.current) return;
    lastLocalCodeRef.current = code;
    const cmView = editorViewRef.current;
    if (!cmView) return;
    const currentDoc = cmView.state.doc.toString();
    if (currentDoc === code) return;
    suppressNextChangeRef.current = true;
    cmView.dispatch({
      changes: { from: 0, to: currentDoc.length, insert: code },
    });
  }, [code]);

  const handleChange = useCallback(
    (nextValue: string) => {
      if (readOnly || !onCodeChange) return;
      if (suppressNextChangeRef.current) {
        suppressNextChangeRef.current = false;
        return;
      }
      lastLocalCodeRef.current = nextValue;
      onCodeChange(nextValue);
    },
    [onCodeChange, readOnly],
  );

  const handleCreateEditor = useCallback((cmView: CodeMirrorView) => {
    editorViewRef.current = cmView;
    const latestText = lastLocalCodeRef.current;
    const cmText = cmView.state.doc.toString();
    if (cmText !== latestText) {
      suppressNextChangeRef.current = true;
      cmView.dispatch({
        changes: { from: 0, to: cmText.length, insert: latestText },
      });
    }
  }, []);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.info("Select the code and press Ctrl+C to copy");
    }
  };

  return (
    <>
      <div className="lerniex-codeblock-header" contentEditable={readOnly ? undefined : false}>
        {readOnly ? (
          <span className="lerniex-codeblock-lang lerniex-preview-codeblock-lang">
            <Code2 aria-hidden="true" />
            <span>{normalizedLang}</span>
          </span>
        ) : (
          <label
            className="lerniex-codeblock-lang"
            data-tooltip="Code language"
            data-tooltip-pos="top"
          >
            <Code2 aria-hidden="true" />
            <select
              aria-label="Code language"
              value={
                CODE_LANGUAGES.some((item) => item.value === normalizedLang)
                  ? normalizedLang
                  : "text"
              }
              onChange={(event) => onLanguageChange?.(event.target.value)}
            >
              {CODE_LANGUAGES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="lerniex-codeblock-actions">
          {!readOnly && onExitBelow && (
            <button
              type="button"
              className="lerniex-codeblock-btn"
              aria-label="Add paragraph below code block"
              data-tooltip="New line below"
              data-tooltip-pos="top"
              onClick={onExitBelow}
            >
              <CornerDownLeft aria-hidden="true" />
              <span>Below</span>
            </button>
          )}
          <button
            type="button"
            className={`lerniex-codeblock-btn${copied ? " is-copied" : ""}`}
            aria-label="Copy code"
            data-tooltip={copied ? "Copied to clipboard" : "Copy code"}
            data-tooltip-pos="top"
            onClick={handleCopyCode}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="lerniex-codeblock-editor" contentEditable={readOnly ? undefined : false}>
        <CodeMirror
          basicSetup={readOnly ? READONLY_SETUP : EDITABLE_SETUP}
          editable={!readOnly}
          readOnly={readOnly}
          extensions={extensions}
          minHeight={readOnly ? undefined : "5.5rem"}
          maxHeight="26rem"
          placeholder={readOnly ? undefined : "Write or paste code…"}
          theme={effectiveTheme}
          value={initialCodeRef.current}
          onCreateEditor={handleCreateEditor}
          onChange={readOnly ? undefined : handleChange}
        />
      </div>
    </>
  );
}

/**
 * Interactive syntax-highlighted code block React NodeView backed by CodeMirrorSurface.
 */
export function CodeBlockNodeView({ node, editor, getPos, updateAttributes }: NodeViewProps) {
  const language = String(node.attrs.language || "text");
  const code = node.textContent;

  const handleCodeChange = useCallback(
    (nextValue: string) => {
      const pos = getPos();
      if (typeof pos !== "number") return;
      const liveNode = editor.state.doc.nodeAt(pos);
      if (!liveNode || liveNode.type.name !== "codeBlock") return;
      if (liveNode.textContent === nextValue) return;
      const from = pos + 1;
      const to = pos + 1 + liveNode.content.size;
      const { tr, schema } = editor.state;
      tr.replaceWith(from, to, nextValue ? schema.text(nextValue) : []);
      editor.view.dispatch(tr);
    },
    [editor, getPos],
  );

  const handleExitBelow = useCallback(() => {
    const pos = getPos();
    if (typeof pos !== "number") return;
    const afterPos = pos + node.nodeSize;
    editor
      .chain()
      .focus()
      .insertContentAt(afterPos, { type: "paragraph" })
      .setTextSelection(afterPos + 1)
      .run();
  }, [editor, getPos, node.nodeSize]);

  return (
    <NodeViewWrapper className="lerniex-codeblock" data-language={language}>
      <CodeMirrorSurface
        code={code}
        language={language}
        onLanguageChange={(nextLang) => updateAttributes({ language: nextLang })}
        onExitBelow={handleExitBelow}
        onCodeChange={handleCodeChange}
      />
    </NodeViewWrapper>
  );
}

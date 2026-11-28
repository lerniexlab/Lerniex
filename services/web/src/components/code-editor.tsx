"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import type { ReactCodeMirrorProps } from "@uiw/react-codemirror";
import { useTheme } from "@/components/theme-provider";

type EditorExtension = NonNullable<ReactCodeMirrorProps["extensions"]>[number];

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => <div className="min-h-48 animate-pulse rounded-md bg-muted" />,
});

export type EditorLanguage = "javascript" | "typescript" | "python" | "java" | "cpp" | "sql" | "text";

export type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  language?: EditorLanguage;
  label?: string;
  height?: string;
  readOnly?: boolean;
  placeholder?: string;
  extensions?: EditorExtension[];
  className?: string;
  basicSetup?: ReactCodeMirrorProps["basicSetup"];
};

const languageExtensions: Record<EditorLanguage, () => EditorExtension | undefined> = {
  javascript: () => javascript(),
  typescript: () => javascript({ typescript: true }),
  python,
  java,
  cpp,
  sql,
  text: () => undefined,
};

export function CodeEditor({
  value,
  onChange,
  language = "typescript",
  label,
  height = "320px",
  readOnly = false,
  placeholder,
  extensions = [],
  className = "",
  basicSetup,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const editorExtensions = useMemo(() => {
    const languageExtension = languageExtensions[language]();
    return languageExtension ? [languageExtension, ...extensions] : extensions;
  }, [extensions, language]);

  return (
    <div
      aria-label={label}
      className={`overflow-hidden rounded-lg border border-border bg-surface text-sm ${className}`.trim()}
    >
      {label ? (
        <div className="border-b border-border px-3 py-2 text-xs font-medium text-muted-foreground">
          {label}
        </div>
      ) : null}
      <CodeMirror
        basicSetup={basicSetup}
        editable={!readOnly}
        extensions={editorExtensions}
        height={height}
        placeholder={placeholder}
        theme={resolvedTheme}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

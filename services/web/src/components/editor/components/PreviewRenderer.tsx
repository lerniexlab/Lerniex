"use client";

import { Check, ChevronRight, Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  type CalloutKind,
  type CompactAlignment,
  type CompactChecklistItem,
  type DocBlock,
  type InlineRun,
  type LerniexDocument,
  MARK,
  decodeHighlightTone,
  decodeTextColorTone,
  isDocumentEmpty,
  isSafeHttpUrl,
} from "../engine";
import { CodeMirrorSurface } from "../node-views";
import "../styles/editor.css";

export interface PreviewRendererProps {
  document: LerniexDocument;
  className?: string;
  emptyMessage?: string;
  theme?: "light" | "dark";
}

const CALLOUT_LABELS: Record<CalloutKind, string> = {
  info: "Info",
  warning: "Warning",
  tip: "Tip",
};

function renderCalloutIcon(kind: CalloutKind): ReactNode {
  if (kind === "warning") return <TriangleAlert aria-hidden="true" />;
  if (kind === "tip") return <Lightbulb aria-hidden="true" />;
  return <Info aria-hidden="true" />;
}

function ChecklistPreview({ items }: { items: CompactChecklistItem[] }) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map((item) => item.d === 1));

  useEffect(() => {
    setChecked(items.map((item) => item.d === 1));
  }, [items]);

  const toggleIndex = (index: number) => {
    setChecked((prev) => prev.map((val, idx) => (idx === index ? !val : val)));
  };

  const doneCount = checked.filter(Boolean).length;
  const totalCount = items.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="lerniex-checklist-block lerniex-checklist-preview">
      <div className="lerniex-checklist-preview-header">
        <span className="lerniex-checklist-preview-title">Checklist</span>
        <span className="lerniex-checklist-count">
          {doneCount}/{totalCount} done
        </span>
      </div>
      <div className="lerniex-checklist-progress-track" aria-hidden="true">
        <div className="lerniex-checklist-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>
      <ul data-type="checklist">
        {items.map((item, i) => {
          const done = checked[i] ?? item.d === 1;
          const hasText = item.text.trim().length > 0;
          return (
            <li key={`todo-item-${i}`} data-done={done ? "true" : "false"}>
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={hasText ? item.text : `Checklist item ${i + 1}`}
                className={`lerniex-checklist-preview-row${done ? " is-done" : ""}`}
                onClick={() => toggleIndex(i)}
              >
                <span
                  className={`lerniex-checklist-box${done ? " is-checked" : ""}`}
                  aria-hidden="true"
                >
                  {done && <Check aria-hidden="true" />}
                </span>
                <span className={hasText ? undefined : "lerniex-checklist-placeholder"}>
                  {hasText ? item.text : "Untitled task"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function getAlignStyle(align: CompactAlignment | undefined): CSSProperties | undefined {
  if (align === "c") return { textAlign: "center" };
  if (align === "r") return { textAlign: "right" };
  return undefined;
}

function renderInlineRun(run: InlineRun, index: number): ReactNode {
  if (run === 0) {
    return <br key={`br-${index}`} />;
  }
  if (typeof run === "string") {
    return run;
  }

  const [text, mask] = run;
  let node: ReactNode = text;

  if ((mask & MARK.CODE) !== 0) node = <code>{node}</code>;
  if ((mask & MARK.TEXT_COLOR) !== 0) {
    node = <span data-text-color={decodeTextColorTone(mask)}>{node}</span>;
  }
  if ((mask & MARK.HIGHLIGHT) !== 0) {
    const tone = decodeHighlightTone(mask);
    node = <mark data-tone={tone === "amber" ? undefined : tone}>{node}</mark>;
  }
  if ((mask & MARK.STRIKE) !== 0) node = <s>{node}</s>;
  if ((mask & MARK.UNDERLINE) !== 0) node = <u>{node}</u>;
  if ((mask & MARK.ITALIC) !== 0) node = <em>{node}</em>;
  if ((mask & MARK.BOLD) !== 0) node = <strong>{node}</strong>;

  return <span key={`r-${index}`}>{node}</span>;
}

function renderRuns(runs: InlineRun[] | undefined): ReactNode {
  if (!runs || runs.length === 0) return <br />;
  return runs.map((run, index) => renderInlineRun(run, index));
}

function renderListItems(
  items: DocBlock[][],
  prefix: string,
  theme?: "light" | "dark",
): ReactNode[] {
  const rendered: ReactNode[] = [];
  for (let i = 0; i < items.length; i++) {
    const itemBlocks = items[i];
    if (itemBlocks) {
      rendered.push(<li key={`${prefix}-${i}`}>{renderBlocks(itemBlocks, theme)}</li>);
    }
  }
  return rendered;
}

function renderBlock(block: DocBlock, index: number, theme?: "light" | "dark"): ReactNode {
  switch (block.t) {
    case "p":
      return (
        <p key={`p-${index}`} style={getAlignStyle(block.a)}>
          {renderRuns(block.c)}
        </p>
      );
    case "h": {
      const style = getAlignStyle(block.a);
      const children = renderRuns(block.c);
      if (block.l === 1)
        return (
          <h1 key={`h1-${index}`} style={style}>
            {children}
          </h1>
        );
      if (block.l === 2)
        return (
          <h2 key={`h2-${index}`} style={style}>
            {children}
          </h2>
        );
      return (
        <h3 key={`h3-${index}`} style={style}>
          {children}
        </h3>
      );
    }
    case "ul":
      return <ul key={`ul-${index}`}>{renderListItems(block.items, `uli-${index}`, theme)}</ul>;
    case "ol":
      return <ol key={`ol-${index}`}>{renderListItems(block.items, `oli-${index}`, theme)}</ol>;
    case "q":
      return <blockquote key={`q-${index}`}>{renderBlocks(block.b, theme)}</blockquote>;
    case "code":
      return (
        <div
          key={`code-${index}`}
          className="lerniex-codeblock lerniex-preview-codeblock"
          data-language={block.lang || "text"}
        >
          <CodeMirrorSurface
            code={block.code}
            language={block.lang || "text"}
            readOnly={true}
            theme={theme}
          />
        </div>
      );
    case "hr":
      return <hr key={`hr-${index}`} data-type="divider" />;
    case "img": {
      if (!isSafeHttpUrl(block.src)) return null;
      return (
        <figure key={`img-${index}`} data-type="image-block">
          <img src={block.src} alt={block.alt ?? ""} loading="lazy" />
          {block.cap ? <figcaption>{block.cap}</figcaption> : null}
        </figure>
      );
    }
    case "note":
      return (
        <aside key={`note-${index}`} data-type="callout" data-kind={block.k}>
          <strong className="lerniex-callout-label">
            {renderCalloutIcon(block.k)}
            <span>{CALLOUT_LABELS[block.k]}</span>
          </strong>
          <p>{block.text}</p>
        </aside>
      );
    case "todo":
      return <ChecklistPreview key={`todo-${index}`} items={block.items} />;
    case "fold":
      return (
        <details key={`fold-${index}`} data-type="toggle-block">
          <summary className="lerniex-toggle-preview-summary">
            <ChevronRight aria-hidden="true" />
            <span>{block.title || "Details"}</span>
          </summary>
          <div className="lerniex-toggle-preview-body">
            {block.body.trim() ? (
              block.body
            ) : (
              <span className="lerniex-checklist-placeholder">No details added.</span>
            )}
          </div>
        </details>
      );
    case "tbl": {
      const [headerRow, ...bodyRows] = block.rows;
      if (!headerRow) return null;
      const headerCells: ReactNode[] = [];
      for (let colIndex = 0; colIndex < headerRow.length; colIndex += 1) {
        headerCells.push(<th key={`th-${index}-${colIndex}`}>{headerRow[colIndex] ?? ""}</th>);
      }
      const renderedRows: ReactNode[] = [];
      for (let rowIndex = 0; rowIndex < bodyRows.length; rowIndex += 1) {
        const row = bodyRows[rowIndex];
        if (!row) continue;
        const rowCells: ReactNode[] = [];
        for (let colIndex = 0; colIndex < row.length; colIndex += 1) {
          rowCells.push(<td key={`td-${index}-${rowIndex}-${colIndex}`}>{row[colIndex] ?? ""}</td>);
        }
        renderedRows.push(<tr key={`tr-${index}-${rowIndex}`}>{rowCells}</tr>);
      }
      return (
        <div key={`tbl-${index}`} className="lerniex-table-wrap">
          <table style={{ minWidth: `max(100%, ${headerRow.length * 9}rem)` }}>
            <thead>
              <tr>{headerCells}</tr>
            </thead>
            {renderedRows.length > 0 && <tbody>{renderedRows}</tbody>}
          </table>
        </div>
      );
    }
  }
}

function renderBlocks(blocks: DocBlock[], theme?: "light" | "dark"): ReactNode {
  return blocks.map((block, index) => renderBlock(block, index, theme));
}

/**
 * Lightweight renderer for canonical LerniexDocument Source of Truth matching student view.
 */
export function PreviewRenderer({
  document,
  className,
  emptyMessage = "Nothing to preview yet. Start writing in the editor.",
  theme,
}: PreviewRendererProps) {
  if (isDocumentEmpty(document)) {
    return (
      <div className={`lerniex-preview-empty${className ? ` ${className}` : ""}`}>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <article className={`lerniex-prose lerniex-preview-article${className ? ` ${className}` : ""}`}>
      {renderBlocks(document.b, theme)}
    </article>
  );
}

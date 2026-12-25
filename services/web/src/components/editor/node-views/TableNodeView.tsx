"use client";

import type { NodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

function normalizeTableRows(raw: unknown): string[][] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      ["Column 1", "Column 2"],
      ["", ""],
    ];
  }
  const rows = raw
    .filter((row): row is unknown[] => Array.isArray(row))
    .map((row) => row.map((cell) => (typeof cell === "string" ? cell : "")));

  if (rows.length === 0 || (rows[0]?.length ?? 0) === 0) {
    return [
      ["Column 1", "Column 2"],
      ["", ""],
    ];
  }
  return rows;
}

interface TableCellTextareaProps {
  value: string;
  placeholder: string;
  ariaLabel: string;
  colCount: number;
  onChange: (value: string) => void;
}

function TableCellTextarea({
  value,
  placeholder,
  ariaLabel,
  colCount,
  onChange,
}: TableCellTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resizeHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useLayoutEffect(() => {
    // Re-measure whenever cell content or table column count changes
    if (value.length >= 0 && colCount > 0) {
      resizeHeight();
    }
  }, [colCount, resizeHeight, value]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => resizeHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, [resizeHeight]);

  return (
    <textarea
      ref={textareaRef}
      rows={1}
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

/**
 * Editable multi-column table React NodeView with auto-wrapping textarea cells.
 */
export function TableNodeView({ node, updateAttributes }: NodeViewProps) {
  const rows = normalizeTableRows(node.attrs.rows);
  const colCount = rows[0]?.length ?? 2;

  const commitRows = (nextRows: string[][]) => {
    updateAttributes({ rows: nextRows });
  };

  const updateCell = (rowIndex: number, colIndex: number, value: string) => {
    commitRows(
      rows.map((row, rIdx) =>
        rIdx === rowIndex ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell)) : row,
      ),
    );
  };

  const addRow = () => {
    commitRows([...rows, Array.from({ length: colCount }, () => "")]);
  };

  const removeRow = () => {
    if (rows.length <= 2) return;
    commitRows(rows.slice(0, -1));
  };

  const addColumn = () => {
    commitRows(rows.map((row, idx) => [...row, idx === 0 ? `Column ${colCount + 1}` : ""]));
  };

  const removeColumn = () => {
    if (colCount <= 1) return;
    commitRows(rows.map((row) => row.slice(0, -1)));
  };

  const headerRow = rows[0] ?? [];
  const headerCells: ReactNode[] = [];
  for (let colIndex = 0; colIndex < headerRow.length; colIndex += 1) {
    headerCells.push(
      <th key={`hdr-${colIndex}`}>
        <TableCellTextarea
          value={headerRow[colIndex] ?? ""}
          placeholder={`Header ${colIndex + 1}`}
          ariaLabel={`Column ${colIndex + 1} header`}
          colCount={colCount}
          onChange={(nextValue) => updateCell(0, colIndex, nextValue)}
        />
      </th>,
    );
  }

  const bodyRows: ReactNode[] = [];
  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex] ?? [];
    const cells: ReactNode[] = [];
    for (let colIndex = 0; colIndex < row.length; colIndex += 1) {
      cells.push(
        <td key={`cell-${rowIndex}-${colIndex}`}>
          <TableCellTextarea
            value={row[colIndex] ?? ""}
            placeholder="…"
            ariaLabel={`Row ${rowIndex} column ${colIndex + 1}`}
            colCount={colCount}
            onChange={(nextValue) => updateCell(rowIndex, colIndex, nextValue)}
          />
        </td>,
      );
    }
    bodyRows.push(<tr key={`row-${rowIndex}`}>{cells}</tr>);
  }

  return (
    <NodeViewWrapper className="lerniex-table-block" data-type="table-block">
      <div className="lerniex-table-controls" contentEditable={false}>
        <button
          type="button"
          className="lerniex-table-ctrl-btn"
          data-tooltip="Add row"
          data-tooltip-pos="top"
          onClick={addRow}
        >
          <Plus aria-hidden="true" />
          <span>Row</span>
        </button>
        <button
          type="button"
          className="lerniex-table-ctrl-btn"
          data-tooltip="Remove last row"
          data-tooltip-pos="top"
          disabled={rows.length <= 2}
          onClick={removeRow}
        >
          <Minus aria-hidden="true" />
          <span>Row</span>
        </button>
        <button
          type="button"
          className="lerniex-table-ctrl-btn"
          data-tooltip="Add column"
          data-tooltip-pos="top"
          onClick={addColumn}
        >
          <Plus aria-hidden="true" />
          <span>Col</span>
        </button>
        <button
          type="button"
          className="lerniex-table-ctrl-btn"
          data-tooltip="Remove last column"
          data-tooltip-pos="top"
          disabled={colCount <= 1}
          onClick={removeColumn}
        >
          <Minus aria-hidden="true" />
          <span>Col</span>
        </button>
      </div>

      <div className="lerniex-table-wrap" contentEditable={false}>
        <table style={{ minWidth: `max(100%, ${colCount * 9}rem)` }}>
          <thead>
            <tr>{headerCells}</tr>
          </thead>
          <tbody>{bodyRows}</tbody>
        </table>
      </div>
    </NodeViewWrapper>
  );
}

"use client";

import type { NodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import { ChevronRight } from "lucide-react";
import { useState } from "react";

/**
 * Expandable/collapsible details section React NodeView for hints and nested notes.
 */
export function ToggleNodeView({ node, updateAttributes }: NodeViewProps) {
  const [expanded, setExpanded] = useState(true);
  const title = String(node.attrs.title ?? "");
  const body = String(node.attrs.body ?? "");

  return (
    <NodeViewWrapper
      className={`lerniex-toggle-block${expanded ? " is-expanded" : ""}`}
      data-type="toggle-block"
    >
      <div className="lerniex-toggle-header" contentEditable={false}>
        <button
          type="button"
          className="lerniex-toggle-trigger"
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse section" : "Expand section"}
          data-tooltip={expanded ? "Collapse section" : "Expand section"}
          data-tooltip-pos="top"
          onClick={() => setExpanded((prev) => !prev)}
        >
          <ChevronRight aria-hidden="true" />
        </button>

        <input
          type="text"
          className="lerniex-toggle-title-input"
          value={title}
          placeholder="Toggle heading (e.g. Show hint or solution)…"
          aria-label="Toggle title"
          onChange={(event) => updateAttributes({ title: event.target.value })}
        />
      </div>

      {expanded && (
        <div className="lerniex-toggle-body" contentEditable={false}>
          <textarea
            rows={3}
            className="lerniex-toggle-body-input"
            value={body}
            placeholder="Write expandable details, hints, or solution notes…"
            aria-label="Toggle content"
            onChange={(event) => updateAttributes({ body: event.target.value })}
          />
        </div>
      )}
    </NodeViewWrapper>
  );
}

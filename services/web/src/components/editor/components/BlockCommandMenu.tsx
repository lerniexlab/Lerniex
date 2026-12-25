"use client";

import {
  ChevronRightSquare,
  Code2,
  CornerDownLeft,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Info,
  Lightbulb,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Sparkles,
  Table2,
  TriangleAlert,
} from "lucide-react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { forwardRef, useId } from "react";

export type BlockCommandId =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "checklist"
  | "blockquote"
  | "codeBlock"
  | "tableBlock"
  | "toggleBlock"
  | "infoCallout"
  | "warningCallout"
  | "tipCallout"
  | "image"
  | "lineBreak"
  | "divider";

export interface BlockCommandItem {
  id: BlockCommandId;
  label: string;
  description: string;
  keywords: string;
  shortcut: string;
  toneClass: string;
  icon: ReactNode;
}

export const BLOCK_COMMANDS: BlockCommandItem[] = [
  {
    id: "paragraph",
    label: "Text",
    description: "Standard lesson paragraph",
    keywords: "paragraph text plain",
    shortcut: "/text",
    toneClass: "is-neutral",
    icon: <Pilcrow aria-hidden="true" />,
  },
  {
    id: "heading1",
    label: "Heading 1",
    description: "Major module or section title",
    keywords: "title h1 heading",
    shortcut: "/h1",
    toneClass: "is-neutral",
    icon: <Heading1 aria-hidden="true" />,
  },
  {
    id: "heading2",
    label: "Heading 2",
    description: "Sub-section heading",
    keywords: "subtitle h2 heading",
    shortcut: "/h2",
    toneClass: "is-neutral",
    icon: <Heading2 aria-hidden="true" />,
  },
  {
    id: "heading3",
    label: "Heading 3",
    description: "Topic or step heading",
    keywords: "h3 heading",
    shortcut: "/h3",
    toneClass: "is-neutral",
    icon: <Heading3 aria-hidden="true" />,
  },
  {
    id: "bulletList",
    label: "Bulleted list",
    description: "Key points and takeaways",
    keywords: "unordered ul bullets list",
    shortcut: "/ul",
    toneClass: "is-neutral",
    icon: <List aria-hidden="true" />,
  },
  {
    id: "orderedList",
    label: "Numbered list",
    description: "Step-by-step instructions",
    keywords: "ordered ol numbers list",
    shortcut: "/ol",
    toneClass: "is-neutral",
    icon: <ListOrdered aria-hidden="true" />,
  },
  {
    id: "checklist",
    label: "Checklist",
    description: "Interactive learning tasks or steps",
    keywords: "todo checklist tasks check",
    shortcut: "/todo",
    toneClass: "is-tip",
    icon: <ListChecks aria-hidden="true" />,
  },
  {
    id: "blockquote",
    label: "Quote",
    description: "Highlight an excerpt or definition",
    keywords: "blockquote quote",
    shortcut: "/quote",
    toneClass: "is-neutral",
    icon: <Quote aria-hidden="true" />,
  },
  {
    id: "codeBlock",
    label: "Code block",
    description: "Syntax-highlighted code with copy",
    keywords: "code programming snippet",
    shortcut: "/code",
    toneClass: "is-code",
    icon: <Code2 aria-hidden="true" />,
  },
  {
    id: "tableBlock",
    label: "Table",
    description: "Compare concepts, APIs, or data",
    keywords: "table grid rows columns matrix",
    shortcut: "/table",
    toneClass: "is-code",
    icon: <Table2 aria-hidden="true" />,
  },
  {
    id: "toggleBlock",
    label: "Collapsible toggle",
    description: "Expandable hint, answer, or deep dive",
    keywords: "toggle accordion hint solution details",
    shortcut: "/toggle",
    toneClass: "is-info",
    icon: <ChevronRightSquare aria-hidden="true" />,
  },
  {
    id: "infoCallout",
    label: "Info callout",
    description: "Highlight helpful context",
    keywords: "note info callout",
    shortcut: "/info",
    toneClass: "is-info",
    icon: <Info aria-hidden="true" />,
  },
  {
    id: "warningCallout",
    label: "Warning callout",
    description: "Flag a pitfall or caution",
    keywords: "alert danger warning callout",
    shortcut: "/warning",
    toneClass: "is-warning",
    icon: <TriangleAlert aria-hidden="true" />,
  },
  {
    id: "tipCallout",
    label: "Tip callout",
    description: "Share a pro tip or hint",
    keywords: "idea hint tip callout",
    shortcut: "/tip",
    toneClass: "is-tip",
    icon: <Lightbulb aria-hidden="true" />,
  },
  {
    id: "image",
    label: "Image",
    description: "Embed a diagram or visual aid",
    keywords: "photo picture diagram image",
    shortcut: "/image",
    toneClass: "is-image",
    icon: <ImageIcon aria-hidden="true" />,
  },
  {
    id: "lineBreak",
    label: "Line break",
    description: "Continue on the next line cleanly",
    keywords: "br newline shift enter break",
    shortcut: "/break",
    toneClass: "is-neutral",
    icon: <CornerDownLeft aria-hidden="true" />,
  },
  {
    id: "divider",
    label: "Divider",
    description: "Separate lesson sections",
    keywords: "line separator hr divider",
    shortcut: "/divider",
    toneClass: "is-neutral",
    icon: <Minus aria-hidden="true" />,
  },
];

export function filterBlockCommands(query: string): BlockCommandItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return BLOCK_COMMANDS;
  return BLOCK_COMMANDS.filter((command) =>
    `${command.label} ${command.description} ${command.keywords} ${command.shortcut}`
      .toLowerCase()
      .includes(normalized),
  );
}

export interface BlockCommandMenuProps {
  id?: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  items: BlockCommandItem[];
  selectedIndex: number;
  onSelect: (item: BlockCommandItem) => void;
  onHoverIndex: (index: number) => void;
  onMouseDown?: (event: MouseEvent<HTMLDivElement>) => void;
}

/**
 * Reusable block command menu shared identically by both the "+ Insert" button
 * and the "/" slash command trigger.
 */
export const BlockCommandMenu = forwardRef<HTMLDivElement, BlockCommandMenuProps>(
  function BlockCommandMenu(
    {
      id,
      className,
      style,
      ariaLabel = "Insert block",
      items,
      selectedIndex,
      onSelect,
      onHoverIndex,
      onMouseDown,
    },
    ref,
  ) {
    const uid = useId();
    const listboxId = `${uid}-listbox`;

    return (
      <div
        ref={ref}
        id={id}
        className={`lerniex-block-menu${className ? ` ${className}` : ""}`}
        style={style}
        role="menu"
        aria-label={ariaLabel}
        onMouseDown={onMouseDown}
      >
        <div className="lerniex-block-menu-header">
          <Sparkles aria-hidden="true" />
          <span>INSERT BLOCK</span>
          <kbd>↑↓</kbd>
          <kbd>↵</kbd>
        </div>

        <div id={listboxId} className="lerniex-block-menu-list">
          {items.map((command, index) => (
            <button
              key={command.id}
              type="button"
              role="menuitem"
              aria-current={index === selectedIndex ? "true" : undefined}
              className={`lerniex-block-item${index === selectedIndex ? " is-active" : ""}`}
              onMouseEnter={() => onHoverIndex(index)}
              onClick={() => onSelect(command)}
            >
              <span className={`lerniex-block-item-icon ${command.toneClass}`}>{command.icon}</span>
              <span className="lerniex-block-item-copy">
                <strong>{command.label}</strong>
                <small>{command.description}</small>
              </span>
              <kbd className="lerniex-block-item-shortcut">{command.shortcut}</kbd>
            </button>
          ))}
        </div>
      </div>
    );
  },
);

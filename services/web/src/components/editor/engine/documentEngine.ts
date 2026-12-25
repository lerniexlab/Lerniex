import type { JSONContent } from "@tiptap/core";

export const DOCUMENT_SCHEMA_VERSION = 1 as const;

export const MARK = {
  BOLD: 1 << 0,
  ITALIC: 1 << 1,
  UNDERLINE: 1 << 2,
  STRIKE: 1 << 3,
  CODE: 1 << 4,
  HIGHLIGHT: 1 << 5,
  TEXT_COLOR: 1 << 10,
} as const;

const HIGHLIGHT_TONE_SHIFT = 6;
const HIGHLIGHT_TONE_MASK = 0b1111 << HIGHLIGHT_TONE_SHIFT;
const TEXT_COLOR_SHIFT = 11;
const TEXT_COLOR_MASK = 0b1111 << TEXT_COLOR_SHIFT;

const ALL_MARKS_MASK =
  MARK.BOLD |
  MARK.ITALIC |
  MARK.UNDERLINE |
  MARK.STRIKE |
  MARK.CODE |
  MARK.HIGHLIGHT |
  HIGHLIGHT_TONE_MASK |
  MARK.TEXT_COLOR |
  TEXT_COLOR_MASK;

export type HighlightTone =
  | "gray"
  | "brown"
  | "orange"
  | "amber"
  | "mint"
  | "teal"
  | "sky"
  | "indigo"
  | "plum"
  | "rose";

export type TextColorTone =
  | "gray"
  | "brown"
  | "orange"
  | "amber"
  | "green"
  | "teal"
  | "blue"
  | "indigo"
  | "purple"
  | "red";
export type CompactAlignment = "c" | "r";
export type CalloutKind = "info" | "warning" | "tip";
export type HeadingLevel = 1 | 2 | 3;

/**
 * Compact inline run representation:
 * - `string`: plain text with no marks
 * - `[string, number]`: marked text where number is a MARK bitmask
 * - `0`: hard line break
 */
export type InlineRun = string | [text: string, marks: number] | 0;

export interface ChecklistItemData {
  text: string;
  done: boolean;
}

export interface CompactChecklistItem {
  d?: 1;
  text: string;
}

export type DocBlock =
  | { t: "p"; a?: CompactAlignment; c?: InlineRun[] }
  | { t: "h"; l: HeadingLevel; a?: CompactAlignment; c?: InlineRun[] }
  | { t: "ul"; items: DocBlock[][] }
  | { t: "ol"; items: DocBlock[][] }
  | { t: "todo"; items: CompactChecklistItem[] }
  | { t: "q"; b: DocBlock[] }
  | { t: "code"; lang?: string; code: string }
  | { t: "hr" }
  | { t: "img"; src: string; alt?: string; cap?: string }
  | { t: "note"; k: CalloutKind; text: string }
  | { t: "fold"; title: string; body: string }
  | { t: "tbl"; rows: string[][] };

/**
 * Canonical machine-friendly Source of Truth for Lerniex course content.
 * Designed for minimal payload size, O(n) single-pass serialization/rendering,
 * and zero coupling to editor UI or course/lesson metadata.
 */
export interface LerniexDocument {
  v: typeof DOCUMENT_SCHEMA_VERSION;
  b: DocBlock[];
}

export interface DocumentStats {
  blocks: number;
  words: number;
  chars: number;
}

const MARK_TO_BIT: Record<string, number> = {
  bold: MARK.BOLD,
  italic: MARK.ITALIC,
  underline: MARK.UNDERLINE,
  strike: MARK.STRIKE,
  code: MARK.CODE,
  highlight: MARK.HIGHLIGHT,
  textColor: MARK.TEXT_COLOR,
};

const BIT_TO_MARK: ReadonlyArray<readonly [number, string]> = [
  [MARK.BOLD, "bold"],
  [MARK.ITALIC, "italic"],
  [MARK.UNDERLINE, "underline"],
  [MARK.STRIKE, "strike"],
  [MARK.CODE, "code"],
  [MARK.HIGHLIGHT, "highlight"],
  [MARK.TEXT_COLOR, "textColor"],
];

export function createEmptyDocument(): LerniexDocument {
  return { v: DOCUMENT_SCHEMA_VERSION, b: [] };
}

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function encodeAlignment(raw: unknown): CompactAlignment | undefined {
  if (raw === "center" || raw === "c") return "c";
  if (raw === "right" || raw === "r") return "r";
  return undefined;
}

function decodeAlignment(align: CompactAlignment | undefined): string | undefined {
  if (align === "c") return "center";
  if (align === "r") return "right";
  return undefined;
}

const TONE_TO_CODE: Record<HighlightTone, number> = {
  amber: 0,
  mint: 1,
  sky: 2,
  rose: 3,
  gray: 4,
  brown: 5,
  orange: 6,
  teal: 7,
  indigo: 8,
  plum: 9,
};

const CODE_TO_TONE: readonly HighlightTone[] = [
  "amber",
  "mint",
  "sky",
  "rose",
  "gray",
  "brown",
  "orange",
  "teal",
  "indigo",
  "plum",
];

const TEXT_COLOR_TO_CODE: Record<TextColorTone, number> = {
  blue: 0,
  green: 1,
  amber: 2,
  red: 3,
  gray: 4,
  brown: 5,
  orange: 6,
  teal: 7,
  indigo: 8,
  purple: 9,
};

const CODE_TO_TEXT_COLOR: readonly TextColorTone[] = [
  "blue",
  "green",
  "amber",
  "red",
  "gray",
  "brown",
  "orange",
  "teal",
  "indigo",
  "purple",
];

export function encodeHighlightMask(tone: HighlightTone = "amber"): number {
  return MARK.HIGHLIGHT | (TONE_TO_CODE[tone] << HIGHLIGHT_TONE_SHIFT);
}

export function decodeHighlightTone(mask: number): HighlightTone {
  const code = (mask & HIGHLIGHT_TONE_MASK) >> HIGHLIGHT_TONE_SHIFT;
  return CODE_TO_TONE[code] ?? "amber";
}

export function encodeTextColorMask(tone: TextColorTone = "blue"): number {
  return MARK.TEXT_COLOR | (TEXT_COLOR_TO_CODE[tone] << TEXT_COLOR_SHIFT);
}

export function decodeTextColorTone(mask: number): TextColorTone {
  const code = (mask & TEXT_COLOR_MASK) >> TEXT_COLOR_SHIFT;
  return CODE_TO_TEXT_COLOR[code] ?? "blue";
}

function normalizeMarkMask(mask: number): number {
  let clean = mask & ALL_MARKS_MASK;
  if ((clean & MARK.HIGHLIGHT) === 0) {
    clean &= ~HIGHLIGHT_TONE_MASK;
  }
  if ((clean & MARK.TEXT_COLOR) === 0) {
    clean &= ~TEXT_COLOR_MASK;
  }
  return clean;
}

function encodeMarks(marks: JSONContent["marks"]): number {
  if (!Array.isArray(marks) || marks.length === 0) return 0;
  let mask = 0;
  for (const mark of marks) {
    const type = mark?.type;
    if (typeof type !== "string") continue;
    if (type === "highlight") {
      const rawTone = mark.attrs?.tone;
      const tone: HighlightTone =
        typeof rawTone === "string" && rawTone in TONE_TO_CODE
          ? (rawTone as HighlightTone)
          : "amber";
      mask |= encodeHighlightMask(tone);
    } else if (type === "textColor") {
      const rawTone = mark.attrs?.tone;
      const tone: TextColorTone =
        typeof rawTone === "string" && rawTone in TEXT_COLOR_TO_CODE
          ? (rawTone as TextColorTone)
          : "blue";
      mask |= encodeTextColorMask(tone);
    } else {
      mask |= MARK_TO_BIT[type] ?? 0;
    }
  }
  return mask;
}

function decodeMarks(
  mask: number,
): Array<{ type: string; attrs?: Record<string, unknown> }> | undefined {
  const masked = normalizeMarkMask(mask);
  if (masked === 0) return undefined;
  const marks: Array<{ type: string; attrs?: Record<string, unknown> }> = [];
  for (const [bit, name] of BIT_TO_MARK) {
    if ((masked & bit) !== 0) {
      if (bit === MARK.HIGHLIGHT) {
        const tone = decodeHighlightTone(masked);
        marks.push(tone === "amber" ? { type: name } : { type: name, attrs: { tone } });
      } else if (bit === MARK.TEXT_COLOR) {
        const tone = decodeTextColorTone(masked);
        marks.push({ type: name, attrs: { tone } });
      } else {
        marks.push({ type: name });
      }
    }
  }
  return marks.length > 0 ? marks : undefined;
}

function pushCoalescedRun(runs: InlineRun[], text: string, marks: number): void {
  if (!text) return;
  const cleanMarks = normalizeMarkMask(marks);
  const lastIndex = runs.length - 1;
  if (lastIndex >= 0) {
    const prev = runs[lastIndex];
    if (cleanMarks === 0 && typeof prev === "string") {
      runs[lastIndex] = prev + text;
      return;
    }
    if (cleanMarks !== 0 && Array.isArray(prev) && prev[1] === cleanMarks) {
      prev[0] += text;
      return;
    }
  }
  runs.push(cleanMarks === 0 ? text : [text, cleanMarks]);
}

function encodeInlineNodes(content: JSONContent[] | undefined): InlineRun[] | undefined {
  if (!Array.isArray(content) || content.length === 0) return undefined;
  const runs: InlineRun[] = [];
  for (let i = 0; i < content.length; i++) {
    const node = content[i];
    if (!node) continue;
    if (node.type === "text" && typeof node.text === "string") {
      pushCoalescedRun(runs, node.text, encodeMarks(node.marks));
    } else if (node.type === "hardBreak") {
      runs.push(0);
    }
  }
  return runs.length > 0 ? runs : undefined;
}

function decodeInlineRuns(runs: InlineRun[] | undefined): JSONContent[] | undefined {
  if (!runs || runs.length === 0) return undefined;
  const nodes: JSONContent[] = [];
  for (let i = 0; i < runs.length; i++) {
    const run = runs[i];
    if (run === 0) {
      nodes.push({ type: "hardBreak" });
    } else if (typeof run === "string") {
      if (run.length > 0) {
        nodes.push({ type: "text", text: run });
      }
    } else if (Array.isArray(run) && typeof run[0] === "string" && run[0].length > 0) {
      const marks = decodeMarks(run[1]);
      nodes.push(marks ? { type: "text", text: run[0], marks } : { type: "text", text: run[0] });
    }
  }
  return nodes.length > 0 ? nodes : undefined;
}

function encodeCodeText(content: JSONContent[] | undefined): string {
  if (!Array.isArray(content) || content.length === 0) return "";
  let out = "";
  for (let i = 0; i < content.length; i++) {
    const node = content[i];
    if (!node) continue;
    if (node.type === "text" && typeof node.text === "string") {
      out += node.text;
    } else if (node.type === "hardBreak") {
      out += "\n";
    }
  }
  return out;
}

function clampHeadingLevel(level: unknown): HeadingLevel {
  if (level === 1 || level === 2 || level === 3) return level;
  return 1;
}

function normalizeCalloutKind(kind: unknown): CalloutKind {
  if (kind === "warning" || kind === "tip") return kind;
  return "info";
}

function encodeListItems(content: JSONContent[] | undefined): DocBlock[][] {
  if (!Array.isArray(content)) return [];
  const items: DocBlock[][] = [];
  for (let i = 0; i < content.length; i++) {
    const item = content[i];
    if (item?.type !== "listItem") continue;
    const itemBlocks = encodeBlocks(item.content);
    items.push(itemBlocks.length > 0 ? itemBlocks : [{ t: "p" }]);
  }
  return items;
}

function encodeBlocks(content: JSONContent[] | undefined): DocBlock[] {
  if (!Array.isArray(content) || content.length === 0) return [];
  const blocks: DocBlock[] = [];

  for (let i = 0; i < content.length; i++) {
    const node = content[i];
    if (!node || typeof node.type !== "string") continue;

    switch (node.type) {
      case "paragraph": {
        const align = encodeAlignment(node.attrs?.textAlign);
        const runs = encodeInlineNodes(node.content);
        const block: DocBlock = { t: "p" };
        if (align) block.a = align;
        if (runs) block.c = runs;
        blocks.push(block);
        break;
      }
      case "heading": {
        const align = encodeAlignment(node.attrs?.textAlign);
        const runs = encodeInlineNodes(node.content);
        const block: DocBlock = { t: "h", l: clampHeadingLevel(node.attrs?.level) };
        if (align) block.a = align;
        if (runs) block.c = runs;
        blocks.push(block);
        break;
      }
      case "bulletList": {
        const items = encodeListItems(node.content);
        if (items.length > 0) blocks.push({ t: "ul", items });
        break;
      }
      case "orderedList": {
        const items = encodeListItems(node.content);
        if (items.length > 0) blocks.push({ t: "ol", items });
        break;
      }
      case "blockquote": {
        const inner = encodeBlocks(node.content);
        blocks.push({ t: "q", b: inner.length > 0 ? inner : [{ t: "p" }] });
        break;
      }
      case "codeBlock": {
        const rawLang = typeof node.attrs?.language === "string" ? node.attrs.language.trim() : "";
        const code = encodeCodeText(node.content);
        const block: DocBlock = { t: "code", code };
        if (rawLang && rawLang !== "text") {
          block.lang = rawLang;
        }
        blocks.push(block);
        break;
      }
      case "divider":
      case "horizontalRule": {
        blocks.push({ t: "hr" });
        break;
      }
      case "imageBlock":
      case "image": {
        const src = typeof node.attrs?.src === "string" ? node.attrs.src.trim() : "";
        if (!src) break;
        const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt.trim() : "";
        const cap = typeof node.attrs?.caption === "string" ? node.attrs.caption.trim() : "";
        const block: DocBlock = { t: "img", src };
        if (alt) block.alt = alt;
        if (cap) block.cap = cap;
        blocks.push(block);
        break;
      }
      case "callout": {
        const text = typeof node.attrs?.text === "string" ? node.attrs.text : "";
        blocks.push({
          t: "note",
          k: normalizeCalloutKind(node.attrs?.kind),
          text,
        });
        break;
      }
      case "checklist": {
        const rawItems = Array.isArray(node.attrs?.items) ? node.attrs.items : [];
        const items: CompactChecklistItem[] = [];
        for (const entry of rawItems) {
          if (typeof entry !== "object" || entry === null) continue;
          const rec = entry as { text?: unknown; done?: unknown };
          const text = typeof rec.text === "string" ? rec.text : "";
          const item: CompactChecklistItem = { text };
          if (rec.done === true) item.d = 1;
          items.push(item);
        }
        if (items.length > 0) {
          blocks.push({ t: "todo", items });
        }
        break;
      }
      case "toggleBlock": {
        const title = typeof node.attrs?.title === "string" ? node.attrs.title : "";
        const body = typeof node.attrs?.body === "string" ? node.attrs.body : "";
        blocks.push({ t: "fold", title, body });
        break;
      }
      case "tableBlock": {
        const rawRows = Array.isArray(node.attrs?.rows) ? node.attrs.rows : [];
        const rows: string[][] = [];
        for (const rawRow of rawRows) {
          if (!Array.isArray(rawRow)) continue;
          rows.push(rawRow.map((cell) => (typeof cell === "string" ? cell : "")));
        }
        if (rows.length > 0) {
          blocks.push({ t: "tbl", rows });
        }
        break;
      }
    }
  }

  return blocks;
}

function trimTrailingEmptyParagraphs(blocks: DocBlock[]): DocBlock[] {
  let end = blocks.length;
  while (end > 0) {
    const last = blocks[end - 1];
    if (last && last.t === "p" && !last.c && !last.a) {
      end--;
    } else {
      break;
    }
  }
  return end === blocks.length ? blocks : blocks.slice(0, end);
}

/**
 * Encodes Tiptap JSONContent into the canonical compact LerniexDocument Source of Truth.
 */
export function encodeFromTiptap(json: JSONContent): LerniexDocument {
  const blocks = trimTrailingEmptyParagraphs(encodeBlocks(json.content));
  return {
    v: DOCUMENT_SCHEMA_VERSION,
    b: blocks,
  };
}

function decodeBlock(block: DocBlock): JSONContent {
  switch (block.t) {
    case "p": {
      const textAlign = decodeAlignment(block.a);
      const content = decodeInlineRuns(block.c);
      return {
        type: "paragraph",
        ...(textAlign ? { attrs: { textAlign } } : {}),
        ...(content ? { content } : {}),
      };
    }
    case "h": {
      const textAlign = decodeAlignment(block.a);
      const content = decodeInlineRuns(block.c);
      return {
        type: "heading",
        attrs: {
          level: block.l,
          ...(textAlign ? { textAlign } : {}),
        },
        ...(content ? { content } : {}),
      };
    }
    case "ul":
    case "ol": {
      return {
        type: block.t === "ul" ? "bulletList" : "orderedList",
        content: block.items.map((itemBlocks) => ({
          type: "listItem",
          content: itemBlocks.length > 0 ? itemBlocks.map(decodeBlock) : [{ type: "paragraph" }],
        })),
      };
    }
    case "q": {
      return {
        type: "blockquote",
        content: block.b.length > 0 ? block.b.map(decodeBlock) : [{ type: "paragraph" }],
      };
    }
    case "code": {
      return {
        type: "codeBlock",
        attrs: { language: block.lang || "text" },
        ...(block.code ? { content: [{ type: "text", text: block.code }] } : {}),
      };
    }
    case "hr": {
      return { type: "divider" };
    }
    case "img": {
      return {
        type: "imageBlock",
        attrs: {
          src: block.src,
          alt: block.alt ?? "",
          caption: block.cap ?? "",
        },
      };
    }
    case "note": {
      return {
        type: "callout",
        attrs: {
          kind: block.k,
          text: block.text,
        },
      };
    }
    case "todo": {
      return {
        type: "checklist",
        attrs: {
          items: block.items.map((item) => ({
            text: item.text,
            done: item.d === 1,
          })),
        },
      };
    }
    case "fold": {
      return {
        type: "toggleBlock",
        attrs: {
          title: block.title,
          body: block.body,
        },
      };
    }
    case "tbl": {
      return {
        type: "tableBlock",
        attrs: {
          rows: block.rows,
        },
      };
    }
  }
}

/**
 * Expands a canonical LerniexDocument back into Tiptap JSONContent for editing.
 */
export function decodeToTiptap(doc: LerniexDocument): JSONContent {
  if (!doc.b || doc.b.length === 0) {
    return {
      type: "doc",
      content: [{ type: "paragraph" }],
    };
  }
  return {
    type: "doc",
    content: doc.b.map(decodeBlock),
  };
}

function normalizeInlineRuns(raw: unknown): InlineRun[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const runs: InlineRun[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (entry === 0) {
      runs.push(0);
    } else if (typeof entry === "string") {
      pushCoalescedRun(runs, entry, 0);
    } else if (
      Array.isArray(entry) &&
      typeof entry[0] === "string" &&
      typeof entry[1] === "number"
    ) {
      pushCoalescedRun(runs, entry[0], entry[1]);
    }
  }
  return runs.length > 0 ? runs : undefined;
}

function normalizeBlocks(raw: unknown): DocBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: DocBlock[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (typeof item !== "object" || item === null || !("t" in item)) continue;
    const record = item as Record<string, unknown>;

    switch (record.t) {
      case "p": {
        const align = encodeAlignment(record.a);
        const runs = normalizeInlineRuns(record.c);
        const block: DocBlock = { t: "p" };
        if (align) block.a = align;
        if (runs) block.c = runs;
        blocks.push(block);
        break;
      }
      case "h": {
        const align = encodeAlignment(record.a);
        const runs = normalizeInlineRuns(record.c);
        const block: DocBlock = { t: "h", l: clampHeadingLevel(record.l) };
        if (align) block.a = align;
        if (runs) block.c = runs;
        blocks.push(block);
        break;
      }
      case "ul":
      case "ol": {
        if (!Array.isArray(record.items)) break;
        const items: DocBlock[][] = [];
        for (let j = 0; j < record.items.length; j++) {
          const itemBlocks = normalizeBlocks(record.items[j]);
          items.push(itemBlocks.length > 0 ? itemBlocks : [{ t: "p" }]);
        }
        if (items.length > 0) {
          blocks.push({ t: record.t, items });
        }
        break;
      }
      case "q": {
        const inner = normalizeBlocks(record.b);
        blocks.push({ t: "q", b: inner.length > 0 ? inner : [{ t: "p" }] });
        break;
      }
      case "code": {
        const code = typeof record.code === "string" ? record.code : "";
        const lang = typeof record.lang === "string" ? record.lang.trim() : "";
        const block: DocBlock = { t: "code", code };
        if (lang && lang !== "text") block.lang = lang;
        blocks.push(block);
        break;
      }
      case "hr": {
        blocks.push({ t: "hr" });
        break;
      }
      case "img": {
        const src = typeof record.src === "string" ? record.src.trim() : "";
        if (!src) break;
        const alt = typeof record.alt === "string" ? record.alt.trim() : "";
        const cap = typeof record.cap === "string" ? record.cap.trim() : "";
        const block: DocBlock = { t: "img", src };
        if (alt) block.alt = alt;
        if (cap) block.cap = cap;
        blocks.push(block);
        break;
      }
      case "note": {
        const text = typeof record.text === "string" ? record.text : "";
        blocks.push({
          t: "note",
          k: normalizeCalloutKind(record.k),
          text,
        });
        break;
      }
      case "todo": {
        if (!Array.isArray(record.items)) break;
        const items: CompactChecklistItem[] = [];
        for (const entry of record.items) {
          if (typeof entry !== "object" || entry === null) continue;
          const rec = entry as { d?: unknown; text?: unknown };
          const text = typeof rec.text === "string" ? rec.text : "";
          const item: CompactChecklistItem = { text };
          if (rec.d === 1) item.d = 1;
          items.push(item);
        }
        if (items.length > 0) blocks.push({ t: "todo", items });
        break;
      }
      case "fold": {
        const title = typeof record.title === "string" ? record.title : "";
        const body = typeof record.body === "string" ? record.body : "";
        blocks.push({ t: "fold", title, body });
        break;
      }
      case "tbl": {
        if (!Array.isArray(record.rows)) break;
        const rows: string[][] = [];
        for (const rawRow of record.rows) {
          if (!Array.isArray(rawRow)) continue;
          rows.push(rawRow.map((cell) => (typeof cell === "string" ? cell : "")));
        }
        if (rows.length > 0) blocks.push({ t: "tbl", rows });
        break;
      }
    }
  }

  return blocks;
}

export function isLerniexDocument(value: unknown): value is LerniexDocument {
  return (
    typeof value === "object" &&
    value !== null &&
    "v" in value &&
    (value as { v: unknown }).v === DOCUMENT_SCHEMA_VERSION &&
    "b" in value &&
    Array.isArray((value as { b: unknown }).b)
  );
}

export function isTiptapDocument(value: unknown): value is JSONContent {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    (value as { type: unknown }).type === "doc" &&
    "content" in value &&
    Array.isArray((value as { content: unknown }).content)
  );
}

/**
 * Parses and normalizes either a v1 LerniexDocument, a legacy Tiptap JSONContent,
 * or a serialized JSON string into a canonical LerniexDocument.
 */
export function parseSourceOfTruth(input: unknown): LerniexDocument {
  const value = typeof input === "string" ? (JSON.parse(input) as unknown) : input;

  if (isLerniexDocument(value)) {
    return {
      v: DOCUMENT_SCHEMA_VERSION,
      b: trimTrailingEmptyParagraphs(normalizeBlocks(value.b)),
    };
  }

  if (isTiptapDocument(value)) {
    return encodeFromTiptap(value);
  }

  throw new Error("Invalid document format: expected LerniexDocument (v1) or Tiptap doc.");
}

export function serializeSourceOfTruth(doc: LerniexDocument): string {
  return JSON.stringify(doc);
}

function collectRunsStats(runs: InlineRun[] | undefined, stats: { words: number; chars: number }) {
  if (!runs) return;
  let inWord = false;
  for (let i = 0; i < runs.length; i++) {
    const run = runs[i];
    if (run === 0) {
      inWord = false;
      continue;
    }
    const text = typeof run === "string" ? run : Array.isArray(run) ? run[0] : "";
    if (!text) continue;
    stats.chars += text.length;
    for (let j = 0; j < text.length; j++) {
      const code = text.charCodeAt(j);
      const isSpace = code === 32 || code === 9 || code === 10 || code === 13;
      if (isSpace) {
        inWord = false;
      } else if (!inWord) {
        inWord = true;
        stats.words++;
      }
    }
  }
}

function countWords(text: string): number {
  let words = 0;
  let inWord = false;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const isSpace = code === 32 || code === 9 || code === 10 || code === 13;
    if (isSpace) {
      inWord = false;
    } else if (!inWord) {
      inWord = true;
      words++;
    }
  }
  return words;
}

function collectBlockStats(blocks: DocBlock[], stats: DocumentStats): void {
  for (const block of blocks) {
    stats.blocks++;
    switch (block.t) {
      case "p":
      case "h":
        collectRunsStats(block.c, stats);
        break;
      case "ul":
      case "ol":
        for (const itemBlocks of block.items) {
          collectBlockStats(itemBlocks, stats);
        }
        break;
      case "q":
        collectBlockStats(block.b, stats);
        break;
      case "code":
        stats.chars += block.code.length;
        stats.words += countWords(block.code);
        break;
      case "note":
        stats.chars += block.text.length;
        stats.words += countWords(block.text);
        break;
      case "img":
        if (block.cap) {
          stats.chars += block.cap.length;
          stats.words += countWords(block.cap);
        }
        break;
      case "todo":
        for (const item of block.items) {
          stats.chars += item.text.length;
          stats.words += countWords(item.text);
        }
        break;
      case "fold":
        stats.chars += block.title.length + block.body.length;
        stats.words += countWords(block.title) + countWords(block.body);
        break;
      case "tbl":
        for (const row of block.rows) {
          for (const cell of row) {
            stats.chars += cell.length;
            stats.words += countWords(cell);
          }
        }
        break;
      case "hr":
        break;
    }
  }
}

/**
 * Computes block, word, and character counts in a single O(n) pass with minimal allocations.
 */
export function getDocumentStats(doc: LerniexDocument): DocumentStats {
  const stats: DocumentStats = { blocks: 0, words: 0, chars: 0 };
  collectBlockStats(doc.b, stats);
  return stats;
}

function runsToPlainText(runs: InlineRun[] | undefined): string {
  if (!runs || runs.length === 0) return "";
  let out = "";
  for (const run of runs) {
    if (run === 0) out += "\n";
    else if (typeof run === "string") out += run;
    else if (Array.isArray(run)) out += run[0];
  }
  return out;
}

function blocksToPlainText(blocks: DocBlock[], out: string[]): void {
  for (const block of blocks) {
    switch (block.t) {
      case "p":
      case "h": {
        const text = runsToPlainText(block.c);
        if (text) out.push(text);
        break;
      }
      case "ul":
      case "ol": {
        for (const itemBlocks of block.items) {
          blocksToPlainText(itemBlocks, out);
        }
        break;
      }
      case "q": {
        blocksToPlainText(block.b, out);
        break;
      }
      case "code": {
        if (block.code) out.push(block.code);
        break;
      }
      case "note": {
        if (block.text) out.push(block.text);
        break;
      }
      case "img": {
        if (block.cap) out.push(block.cap);
        else if (block.alt) out.push(block.alt);
        break;
      }
      case "todo": {
        for (const item of block.items) {
          if (item.text) out.push(item.text);
        }
        break;
      }
      case "fold": {
        if (block.title) out.push(block.title);
        if (block.body) out.push(block.body);
        break;
      }
      case "tbl": {
        for (const row of block.rows) {
          const line = row.filter(Boolean).join(" | ");
          if (line) out.push(line);
        }
        break;
      }
      case "hr":
        break;
    }
  }
}

export function extractPlainText(doc: LerniexDocument): string {
  const chunks: string[] = [];
  blocksToPlainText(doc.b, chunks);
  return chunks.join("\n\n");
}

export function isDocumentEmpty(doc: LerniexDocument): boolean {
  return doc.b.length === 0;
}

/**
 * Parses serialized LerniexDocument JSON or plain lesson paragraphs into a valid document.
 */
export function parseLessonDocument(raw: string | null | undefined): LerniexDocument {
  if (!raw || !raw.trim()) {
    return { v: 1, b: [] };
  }
  try {
    return parseSourceOfTruth(raw);
  } catch {
    const paragraphs = raw
      .split(/\n{2,}/)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((chunk) => ({ t: "p" as const, c: [chunk] }));
    return { v: 1, b: paragraphs };
  }
}

/**
 * Extracts a concise plain-text preview snippet from stored lesson content without exposing JSON.
 */
export function formatLessonSummaryPreview(
  raw: string | null | undefined,
  emptyFallback = "No lesson content yet.",
): string {
  if (!raw || !raw.trim()) {
    return emptyFallback;
  }
  try {
    const doc = parseSourceOfTruth(raw);
    const parts: string[] = [];
    for (const block of doc.b) {
      if (block.t === "p" || block.t === "h") {
        const text = (block.c ?? [])
          .map((run) => (typeof run === "string" ? run : Array.isArray(run) ? run[0] : " "))
          .join("");
        if (text.trim()) parts.push(text.trim());
      } else if (block.t === "note") {
        if (block.text.trim()) parts.push(block.text.trim());
      } else if (block.t === "fold") {
        if (block.title.trim()) parts.push(block.title.trim());
      }
      if (parts.join(" ").length >= 160) break;
    }
    return parts.join(" ") || "Interactive lesson content";
  } catch {
    return raw;
  }
}

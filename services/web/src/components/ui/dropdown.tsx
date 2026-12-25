"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface DropdownProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
  className?: string;
  menuClassName?: string;
  onValueChange?: (value: string) => void;
}

function getNextEnabledIndex(options: DropdownOption[], start: number, step: 1 | -1): number {
  if (options.length === 0) return -1;
  for (let offset = 0; offset < options.length; offset++) {
    const idx = (start + step * offset + options.length) % options.length;
    if (!options[idx]?.disabled) return idx;
  }
  return -1;
}

/**
 * Accessible custom dropdown with smooth open/close transitions, keyboard navigation,
 * automatic upward flip near the viewport edge, and outside-click dismissal.
 */
export function Dropdown({
  id,
  name,
  value,
  defaultValue = "",
  options,
  placeholder = "Select an option",
  disabled = false,
  required = false,
  "aria-label": ariaLabel,
  className = "",
  menuClassName = "",
  onValueChange,
}: DropdownProps) {
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue || options[0]?.value || "");
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedIndex = options.findIndex((opt) => opt.value === currentValue);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (open && highlightedIndex >= 0) {
      optionRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [open, highlightedIndex]);

  const openMenu = () => {
    if (disabled || options.length === 0) return;
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 240 && rect.top > spaceBelow);
    }
    const initialIndex =
      selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex
        : getNextEnabledIndex(options, 0, 1);
    setHighlightedIndex(initialIndex);
    setOpen(true);
  };

  const selectOption = (opt: DropdownOption) => {
    if (opt.disabled) return;
    if (!isControlled) {
      setInternalValue(opt.value);
    }
    onValueChange?.(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setHighlightedIndex((prev) => getNextEnabledIndex(options, prev + 1, 1));
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          setHighlightedIndex((prev) =>
            getNextEnabledIndex(options, prev <= 0 ? options.length - 1 : prev - 1, -1),
          );
        }
        break;
      }
      case "Home": {
        if (!open) break;
        event.preventDefault();
        setHighlightedIndex(getNextEnabledIndex(options, 0, 1));
        break;
      }
      case "End": {
        if (!open) break;
        event.preventDefault();
        setHighlightedIndex(getNextEnabledIndex(options, options.length - 1, -1));
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (!open) {
          openMenu();
        } else if (highlightedIndex >= 0 && options[highlightedIndex]) {
          selectOption(options[highlightedIndex]!);
        }
        break;
      }
      case "Escape": {
        if (!open) break;
        event.preventDefault();
        setOpen(false);
        break;
      }
      case "Tab": {
        if (open) setOpen(false);
        break;
      }
    }
  };

  return (
    <div ref={rootRef} className={`relative w-full ${className}`.trim()}>
      {name ? (
        <input type="hidden" name={name} value={currentValue} required={required} />
      ) : null}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-activedescendant={
          open && highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined
        }
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-sm shadow-sm outline-none transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-primary ring-2 ring-ring/20"
            : "border-border hover:border-primary/45 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
        }`}
      >
        <span
          className={`truncate ${
            selectedOption ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-primary" : "text-muted-foreground"
          }`}
        />
      </button>

      <div
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        aria-hidden={!open}
        className={`absolute left-0 z-50 max-h-60 min-w-full w-max max-w-[min(22rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface/95 p-1 shadow-lg shadow-black/8 backdrop-blur-md transition-all duration-150 ease-out dark:shadow-black/40 ${
          openUpward ? "bottom-full mb-1.5 origin-bottom" : "top-full mt-1.5 origin-top"
        } ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : `pointer-events-none scale-[0.97] opacity-0 ${
                openUpward ? "translate-y-1" : "-translate-y-1"
              }`
        } ${menuClassName}`.trim()}
      >
        {options.map((opt, idx) => {
          const isSelected = opt.value === currentValue;
          const isHighlighted = idx === highlightedIndex;

          return (
            <button
              key={`${opt.value}-${idx}`}
              ref={(el) => {
                optionRefs.current[idx] = el;
              }}
              id={`${listboxId}-opt-${idx}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={isSelected}
              disabled={opt.disabled}
              onMouseEnter={() => {
                if (!opt.disabled) setHighlightedIndex(idx);
              }}
              onClick={() => selectOption(opt)}
              className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-45 ${
                isSelected
                  ? "bg-primary/10 font-medium text-primary"
                  : isHighlighted
                    ? "bg-muted text-foreground"
                    : "text-foreground/85 hover:bg-muted/80 hover:text-foreground"
              }`}
            >
              <span className="truncate">{opt.label}</span>
              {isSelected ? <Check className="h-3.5 w-3.5 shrink-0 text-primary" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

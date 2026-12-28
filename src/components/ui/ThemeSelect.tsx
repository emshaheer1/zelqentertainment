"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type ThemeSelectOption = {
  value: string;
  label: string;
};

type ThemeSelectProps = {
  label: string;
  options: ThemeSelectOption[];
  value?: string;
  name?: string;
  size?: "public" | "admin";
  /** Shown while no option matches the value. Defaults to the first option. */
  placeholder?: string;
  onChange?: (value: string) => void;
};

export function ThemeSelect({
  label,
  options,
  value = "",
  name,
  size = "public",
  placeholder,
  onChange,
}: ThemeSelectProps) {
  const buttonId = useId();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(value);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === selected),
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const currentLabel =
    options.find((option) => option.value === selected)?.label ??
    placeholder ??
    options[0]?.label ??
    "";
  const compact = size === "admin";

  useEffect(() => {
    setSelected(value);
  }, [value]);

  useEffect(() => {
    if (!open) return;

    function handlePointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function choose(nextValue: string) {
    setSelected(nextValue);
    setOpen(false);
    onChange?.(nextValue);
  }

  function moveActive(delta: number) {
    setActiveIndex((index) => {
      const next = index + delta;
      if (next < 0) return options.length - 1;
      if (next >= options.length) return 0;
      return next;
    });
  }

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor={buttonId} className="text-sm text-white">
        {label}
      </label>
      {name ? <input type="hidden" name={name} value={selected} /> : null}
      <button
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${currentLabel}`}
        className={`flex w-full items-center justify-between gap-3 border text-left text-white transition-colors ${
          compact
            ? "mt-1.5 h-9 rounded-lg px-2.5 text-xs"
            : "mt-2 h-11 rounded-xl px-3 text-sm"
        } ${
          open
            ? "border-[#219202] bg-[#141414]"
            : "border-white/10 bg-black hover:border-white/20 hover:bg-[#0b0b0b]"
        }`}
        onClick={() => {
          setActiveIndex(selectedIndex);
          setOpen((currentOpen) => !currentOpen);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!open) {
              setActiveIndex(selectedIndex);
              setOpen(true);
              return;
            }
            moveActive(1);
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              setActiveIndex(selectedIndex);
              setOpen(true);
              return;
            }
            moveActive(-1);
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!open) {
              setActiveIndex(selectedIndex);
              setOpen(true);
              return;
            }
            const option = options[activeIndex];
            if (option) choose(option.value);
          }
        }}
      >
        <span className="truncate">{currentLabel}</span>
        <ChevronDown
          className={`shrink-0 text-white/70 transition-transform ${
            compact ? "h-3.5 w-3.5" : "h-4 w-4"
          } ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={buttonId}
          className={`theme-select-menu absolute z-40 mt-2 w-full overflow-auto border border-white/10 bg-[#0b0b0b] shadow-[0_18px_40px_rgba(0,0,0,0.55)] ${
            compact
              ? "max-h-56 rounded-xl p-1"
              : "max-h-[24rem] rounded-2xl p-1.5"
          }`}
        >
          {options.map((option, index) => {
            const isSelected = option.value === selected;
            const isActive = index === activeIndex;
            return (
              <li key={`${option.value}-${option.label}`} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`flex w-full items-center justify-between gap-3 text-left transition-colors ${
                    compact
                      ? "rounded-lg px-2.5 py-2 text-xs"
                      : "rounded-xl px-3 py-2.5 text-sm"
                  } ${
                    isSelected
                      ? "bg-[#219202] text-white"
                      : isActive
                        ? "bg-white/10 text-white"
                        : "text-white hover:bg-white/10"
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(option.value)}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected ? (
                    <Check
                      className={`shrink-0 ${compact ? "h-3.5 w-3.5" : "h-4 w-4"}`}
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Check, ChevronDown, Moon, Search, Sun, X } from "@keyline-icons/react";

import { cn } from "@/components/panelo-ui/lib/utils";

/* Shared look, taken from Panelo's records table and sidebar: soft 8px fields,
   foreground-tinted hovers, a ring for keyboard focus. */
export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";
export const field =
  "h-9 w-full rounded-lg bg-foreground/[0.035] px-3 text-[13.5px] text-foreground ring-1 ring-inset ring-foreground/[0.07] transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-foreground/[0.05] focus:bg-card focus:ring-2 focus:ring-ring/60 outline-none";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2 ps-0.5">
        <span className="text-[12.5px] leading-4 font-medium text-foreground/60">{label}</span>
        {hint}
      </div>
      {children}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
  onEnter,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  onEnter?: () => void;
}) {
  return (
    <label className={cn(field, "flex cursor-text items-center gap-2 focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/60", className)}>
      <Search className="size-4 shrink-0 text-foreground/45" aria-hidden />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onEnter?.();
          if (e.key === "Escape") onChange("");
        }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear"
          onClick={() => onChange("")}
          className={cn("grid size-5 place-items-center rounded-md text-foreground/45 hover:bg-foreground/[0.06] hover:text-foreground", focusRing)}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </label>
  );
}

/** Multi-select popover with optional search, selected values as removable chips. */
export function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Any",
  searchable = false,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  const filtered = q
    ? options.filter((o) => o.toLowerCase().includes(q.toLowerCase()))
    : options;

  const summary =
    value.length === 0 ? placeholder : value.length === 1 ? value[0] : `${value.length} selected`;

  return (
    <Field
      label={label}
      hint={
        value.length ? (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11.5px] font-medium text-foreground/45 hover:text-foreground"
          >
            Clear
          </button>
        ) : null
      }
    >
      <div className="relative" ref={ref}>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cn(field, "flex items-center justify-between gap-2 text-left", open && "bg-card ring-2 ring-ring/60")}
        >
          <span className={cn("truncate", value.length === 0 ? "text-muted-foreground" : "font-medium")}>
            {summary}
          </span>
          <span className="flex items-center gap-1.5">
            {value.length > 1 ? (
              <span className="grid h-[18px] min-w-[18px] place-items-center rounded-[4px] bg-tone-blue-bg px-1 text-[11.5px] font-semibold text-tone-blue-fg tabular-nums">
                {value.length}
              </span>
            ) : null}
            <ChevronDown
              className={cn("size-4 text-foreground/45 transition-transform duration-200", open && "rotate-180")}
              aria-hidden
            />
          </span>
        </button>
        {open && (
          <div className="absolute z-30 mt-1.5 w-full min-w-[220px] overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.18),0_2px_6px_rgb(0_0_0/0.05)] ring-1 ring-foreground/[0.08] duration-150 starting:-translate-y-1 starting:opacity-0 transition-[opacity,translate]">
            {searchable && (
              <div className="border-b border-border p-1.5">
                <SearchField value={q} onChange={setQ} placeholder={`Search ${label.toLowerCase()}…`} className="h-8" />
              </div>
            )}
            <ul role="listbox" aria-multiselectable className="max-h-72 overflow-auto p-1 [scrollbar-width:thin]">
              {filtered.length === 0 ? (
                <li className="px-2.5 py-2 text-[13px] text-muted-foreground">No matches</li>
              ) : (
                filtered.map((o) => {
                  const on = value.includes(o);
                  return (
                    <li key={o}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={on}
                        onClick={() => toggle(o)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-start text-[13.5px] hover:bg-foreground/[0.05]"
                      >
                        <span
                          className={cn(
                            "grid size-4 shrink-0 place-items-center rounded-[5px] ring-1 ring-inset transition-colors",
                            on ? "bg-primary text-primary-foreground ring-primary" : "ring-foreground/20"
                          )}
                        >
                          {on ? <Check className="size-3" strokeWidth={2.6} aria-hidden /> : null}
                        </span>
                        <span className="truncate">{o}</span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {value.map((v) => (
            <span
              key={v}
              className="inline-flex h-6 items-center gap-1 rounded-[6px] bg-foreground/[0.055] ps-2 pe-1 text-[12px] font-medium text-foreground/75"
            >
              <span className="max-w-[140px] truncate">{v}</span>
              <button
                type="button"
                onClick={() => toggle(v)}
                className="grid size-4 place-items-center rounded-[4px] text-foreground/45 hover:bg-foreground/[0.08] hover:text-foreground"
                aria-label={`Remove ${v}`}
              >
                <X className="size-3" aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}
    </Field>
  );
}

/** Any / Yes / No as a segmented control. */
export function TriState({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (v: boolean | undefined) => void;
}) {
  const opts: { id: string; label: string; v: boolean | undefined }[] = [
    { id: "any", label: "Any", v: undefined },
    { id: "yes", label: "Yes", v: true },
    { id: "no", label: "No", v: false },
  ];
  return (
    <Field label={label}>
      <div role="radiogroup" aria-label={label} className="grid h-9 grid-cols-3 gap-0.5 rounded-lg bg-foreground/[0.045] p-0.5 ring-1 ring-inset ring-foreground/[0.06]">
        {opts.map((o) => {
          const on = value === o.v;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.v)}
              className={cn(
                "rounded-[6px] text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150",
                on
                  ? "bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-1 ring-foreground/[0.06]"
                  : "text-foreground/50 hover:text-foreground/80",
                focusRing
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/** Follows the `dark` class on <html>, which the layout's script sets before paint. */
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );
  const flip = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "grid size-9 place-items-center rounded-lg text-foreground/60 ring-1 ring-inset ring-foreground/[0.08] transition-colors hover:bg-foreground/[0.05] hover:text-foreground",
        focusRing
      )}
    >
      {dark ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
    </button>
  );
}

export function Button({
  variant = "secondary",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg px-3.5 text-[13.5px] font-medium transition-[background-color,filter,scale,color] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_1px_2px_rgb(0_0_0/0.1)] hover:brightness-110",
        variant === "secondary" &&
          "bg-card text-foreground/85 ring-1 ring-inset ring-foreground/[0.1] hover:bg-foreground/[0.04] hover:text-foreground",
        variant === "ghost" && "text-foreground/55 hover:bg-foreground/[0.05] hover:text-foreground",
        focusRing,
        className
      )}
    >
      {children}
    </button>
  );
}

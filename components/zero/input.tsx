"use client";

import { createContext, useContext, useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { ChevronDown, Search, X } from "lucide-react";

import { Avatar, type AvatarTone } from "./display";
import { Kbd } from "./button";
import { cn } from "./cn";

/* Inputs: Field (label + control + message), Input, SearchInput, Select, Textarea, RecipientChip. */

type FieldCtx = { id: string; describedBy?: string; invalid: boolean };
const FieldContext = createContext<FieldCtx | null>(null);

/** Read by Input / Select / Textarea so a Field's label, message and invalid state reach the control. */
function useField(props: { id?: string; "aria-describedby"?: string; "aria-invalid"?: ComponentProps<"input">["aria-invalid"] }) {
  const ctx = useContext(FieldContext);
  return {
    id: props.id ?? ctx?.id,
    "aria-describedby": props["aria-describedby"] ?? ctx?.describedBy,
    "aria-invalid": props["aria-invalid"] ?? (ctx?.invalid || undefined),
  };
}

export function Field({
  label,
  optional,
  hint,
  error,
  id,
  className,
  children,
}: {
  label: ReactNode;
  /** Adds a tertiary "(optional)" after the label. */
  optional?: boolean;
  hint?: ReactNode;
  /** Shows the message in red and marks the control aria-invalid. */
  error?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const auto = useId();
  const controlId = id ?? `f${auto}`;
  const msgId = `${controlId}-msg`;
  const message = error ?? hint;
  return (
    <FieldContext.Provider value={{ id: controlId, describedBy: message ? msgId : undefined, invalid: Boolean(error) }}>
      <div className={cn("flex flex-col gap-1.5", className)}>
        <label htmlFor={controlId} className="text-z-caption text-z-fg-secondary">
          {label}
          {optional ? <span className="text-z-fg-tertiary"> (optional)</span> : null}
        </label>
        {children}
        {message ? (
          <span id={msgId} className={cn("text-z-caption", error ? "text-z-danger-text" : "text-z-fg-tertiary")}>
            {message}
          </span>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

/** Box shared by Input, Select and Textarea. */
export const fieldBox =
  "w-full rounded-z-md border border-z-line-strong bg-z-raised font-z-sans text-z-ui text-z-fg outline-none transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-z-fg-tertiary focus:border-z-violet focus:shadow-z-focus aria-invalid:border-z-danger aria-invalid:focus:shadow-none disabled:opacity-45";

export function Input({ className, ...props }: ComponentProps<"input">) {
  const field = useField(props);
  return <input className={cn(fieldBox, "h-9 px-2.5", className)} {...props} {...field} />;
}

export function Textarea({ className, rows = 2, ...props }: ComponentProps<"textarea">) {
  const field = useField(props);
  return <textarea rows={rows} className={cn(fieldBox, "resize-y px-2.5 py-2", className)} {...props} {...field} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  const field = useField(props);
  return (
    <div className="relative">
      <select className={cn(fieldBox, "h-9 appearance-none pr-[30px] pl-2.5", className)} {...props} {...field}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-[11px] right-2.5 size-3.5 text-z-fg-secondary"
        strokeWidth={2}
      />
    </div>
  );
}

/**
 * Search box with a leading icon and a trailing shortcut chip.
 * With `focusShortcut`, pressing ⌘K / Ctrl+K anywhere focuses it.
 */
export function SearchInput({
  label = "Search",
  shortcut = "⌘K",
  focusShortcut = false,
  className,
  ...props
}: ComponentProps<"input"> & { label?: string; shortcut?: string | null; focusShortcut?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focusShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusShortcut]);
  return (
    <label
      className={cn(
        "flex h-9 items-center gap-2 rounded-z-md border border-z-line bg-z-raised pr-2 pl-2.5 text-z-fg-tertiary transition-[border-color,box-shadow] duration-150 ease-out focus-within:border-z-violet focus-within:shadow-z-focus",
        className
      )}
    >
      <Search aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
      <span className="sr-only">{label}</span>
      <input
        ref={ref}
        type="search"
        placeholder={label}
        className="min-w-0 flex-1 bg-transparent text-z-ui text-z-fg outline-none placeholder:text-z-fg-tertiary [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {shortcut ? <Kbd>{shortcut}</Kbd> : null}
    </label>
  );
}

/** A person in a To: line: 18px initial avatar and name in a pill. */
export function RecipientChip({
  name,
  tone = "neutral",
  onRemove,
  className,
}: {
  name: string;
  tone?: AvatarTone;
  onRemove?: () => void;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-z-line bg-z-raised py-[3px] pr-2 pl-[3px] text-z-ui text-z-fg",
        onRemove && "pr-1",
        className
      )}
    >
      <Avatar name={name} tone={tone} size={18} />
      {name}
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          className="grid size-4 place-items-center rounded-full text-z-fg-tertiary transition-colors duration-150 hover:bg-z-hover hover:text-z-fg"
        >
          <X className="size-3" aria-hidden />
        </button>
      ) : null}
    </span>
  );
}

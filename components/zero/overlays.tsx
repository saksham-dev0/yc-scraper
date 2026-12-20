"use client";

import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDown, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

import { IconButton, Kbd } from "./button";
import { Avatar, type AvatarTone } from "./display";
import { cn } from "./cn";

/* Overlays: Dialog, DropdownMenu, Tooltip, CommandPalette / CommandDialog, Toast.
   Motion per DESIGN.md: 200ms fade + 4px rise for menus and dialogs. */

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 4 },
  transition: { duration: 0.2, ease: EASE },
};

/** Wraps a page or section in the Zero tokens; motion follows the OS reduced-motion setting. */
export function ZeroRoot({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("zero", className)}>{children}</div>
    </MotionConfig>
  );
}

const subscribeNoop = () => () => {};
function useMounted() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

/** Portal to <body>, re-applying the .zero scope so the tokens still resolve there. */
function ZeroPortal({ children }: { children: ReactNode }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(<div className="zero">{children}</div>, document.body);
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `ref` while active, focuses the first control, and gives focus back on close. */
function useFocusTrap(ref: React.RefObject<HTMLElement | null>, active: boolean, initialFocus?: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return;
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const first = initialFocus?.current ?? node?.querySelector<HTMLElement>(FOCUSABLE) ?? node;
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !node) return;
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const [head, tail] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === head) {
        e.preventDefault();
        tail.focus();
      } else if (!e.shiftKey && document.activeElement === tail) {
        e.preventDefault();
        head.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [active, ref, initialFocus]);
}

/** Locks page scroll while a modal is open. */
function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [active]);
}

function useEscape(active: boolean, onEscape: () => void) {
  const cb = useRef(onEscape);
  useEffect(() => {
    cb.current = onEscape;
  });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        cb.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);
}

// ----------------------------------------------------------------- Dialog

type Intent = "default" | "danger" | "ai";
const INTENT: Record<Intent, string> = {
  default: "bg-z-hover text-z-fg-secondary",
  danger: "bg-z-tint-danger text-z-danger-text",
  ai: "bg-z-tint-violet text-z-violet-text",
};

/**
 * The dialog box itself, without scrim or portal. <Dialog> renders it modally;
 * on its own it is a static preview (no dialog role).
 */
export function DialogPanel({
  title,
  description,
  icon,
  intent = "default",
  footer,
  onClose,
  modal = false,
  titleId,
  className,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  intent?: Intent;
  footer?: ReactNode;
  onClose?: () => void;
  modal?: boolean;
  titleId?: string;
  className?: string;
  children?: ReactNode;
}) {
  const auto = useId();
  const tid = titleId ?? `dlg${auto}`;
  const did = `${tid}-desc`;
  return (
    <div
      role={modal ? "dialog" : undefined}
      aria-modal={modal || undefined}
      aria-labelledby={modal ? tid : undefined}
      aria-describedby={modal && description ? did : undefined}
      className={cn(
        "relative w-full max-w-[400px] overflow-hidden rounded-z-dialog border border-z-line-strong bg-z-raised shadow-z-dialog",
        className
      )}
    >
      <div className="flex items-start gap-3 px-5 pt-5">
        {icon ? (
          <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-z-md [&_svg]:size-4", INTENT[intent])}>
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <h2 id={tid} className="m-0 text-z-title">
            {title}
          </h2>
          {description ? (
            <p id={did} className="m-0 mt-1.5 text-z-ui text-z-fg-secondary">
              {description}
            </p>
          ) : null}
        </div>
        {onClose ? (
          <IconButton label="Close" variant="ghost" size="xs" onClick={onClose}>
            <X aria-hidden />
          </IconButton>
        ) : null}
      </div>
      {children ? <div className="px-5 pt-4">{children}</div> : null}
      {footer ? (
        <div className="mt-4 flex justify-end gap-2 border-t border-z-line bg-z-surface p-5">{footer}</div>
      ) : (
        <div className="h-5" />
      )}
    </div>
  );
}

export function Dialog({
  open,
  onOpenChange,
  ...panel
}: Omit<Parameters<typeof DialogPanel>[0], "modal" | "onClose"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  useFocusTrap(ref, open);
  useScrollLock(open);
  useEscape(open, close);
  return (
    <ZeroPortal>
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-[var(--scrim)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={close}
            />
            <motion.div ref={ref} {...rise} className="relative flex w-full max-w-[400px] justify-center">
              <DialogPanel {...panel} modal onClose={close} />
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </ZeroPortal>
  );
}

// ----------------------------------------------------------------- Dropdown menu

export type MenuItem =
  | { label: string; shortcut?: string; destructive?: boolean; disabled?: boolean; onSelect?: () => void }
  | "separator";

export function DropdownMenu({
  label,
  items,
  align = "start",
  defaultOpen = false,
  triggerClassName,
  className,
}: {
  /** Trigger text. */
  label: ReactNode;
  items: MenuItem[];
  align?: "start" | "end";
  defaultOpen?: boolean;
  triggerClassName?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const actions = items.map((it, i) => ({ it, i })).filter((x) => x.it !== "separator" && !x.it.disabled);
  const [active, setActive] = useState(defaultOpen && actions.length ? actions[0].i : -1);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const menuId = useId();

  const focusItem = (i: number) => {
    setActive(i);
    itemRefs.current[i]?.focus();
  };
  const openAt = (which: "first" | "last") => {
    setOpen(true);
    const target = which === "first" ? actions[0]?.i : actions[actions.length - 1]?.i;
    requestAnimationFrame(() => target !== undefined && focusItem(target));
  };
  const close = (refocus = true) => {
    setOpen(false);
    setActive(-1);
    if (refocus) trigger.current?.focus();
  };

  // Click outside closes.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const move = (delta: number) => {
    const pos = actions.findIndex((a) => a.i === active);
    const next = actions[(pos + delta + actions.length) % actions.length];
    if (next) focusItem(next.i);
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Home") { e.preventDefault(); focusItem(actions[0].i); }
    else if (e.key === "End") { e.preventDefault(); focusItem(actions[actions.length - 1].i); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "Tab") close(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Typeahead: jump to the next item starting with that letter.
      const pos = actions.findIndex((a) => a.i === active);
      const ordered = [...actions.slice(pos + 1), ...actions.slice(0, pos + 1)];
      const hit = ordered.find((a) => a.it !== "separator" && a.it.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (hit) focusItem(hit.i);
    }
  };

  const select = (it: Exclude<MenuItem, "separator">) => {
    if (it.disabled) return;
    it.onSelect?.();
    close();
  };

  return (
    <div ref={root} className={cn("relative inline-flex flex-col", className)}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close(false) : openAt("first"))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); openAt("first"); }
          if (e.key === "ArrowUp") { e.preventDefault(); openAt("last"); }
        }}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-z-md border border-z-line-strong bg-z-raised px-2.5 text-z-ui text-z-fg transition-colors duration-150 ease-out hover:bg-z-hover aria-expanded:bg-z-hover",
          triggerClassName
        )}
      >
        {label}
        <ChevronDown aria-hidden className={cn("size-[13px] transition-transform duration-200", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="menu"
            aria-orientation="vertical"
            onKeyDown={onMenuKey}
            {...rise}
            className={cn(
              "absolute top-full z-50 mt-1.5 w-[210px] rounded-[10px] border border-z-line-strong bg-z-raised p-1 text-z-ui shadow-z-e2",
              align === "end" ? "right-0" : "left-0"
            )}
          >
            {items.map((it, i) =>
              it === "separator" ? (
                <div key={`sep-${i}`} role="separator" className="my-1 h-px bg-z-line" />
              ) : (
                <div
                  key={it.label}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={it.disabled || undefined}
                  onPointerEnter={() => !it.disabled && focusItem(i)}
                  onClick={() => select(it)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(it); }
                  }}
                  className={cn(
                    "flex cursor-default items-center justify-between rounded-[6px] px-2 py-[7px] outline-none transition-colors duration-150 ease-out",
                    active === i && "bg-z-hover",
                    it.destructive && "text-z-danger-text",
                    it.disabled && "opacity-45"
                  )}
                >
                  {it.label}
                  {it.shortcut ? (
                    <span className={cn("font-z-mono text-z-kbd", !it.destructive && "text-z-fg-secondary")}>{it.shortcut}</span>
                  ) : null}
                </div>
              )
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// ----------------------------------------------------------------- Tooltip

/** Inverse tooltip above its child, on hover and keyboard focus. `open` forces it (for previews). */
export function Tooltip({
  content,
  shortcut,
  open: forced,
  children,
}: {
  content: ReactNode;
  shortcut?: string;
  open?: boolean;
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const open = forced ?? shown;
  const show = (delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setShown(false);
  };
  useEscape(shown, hide);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={() => show(250)}
      onPointerLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
    >
      {isValidElement(children) ? cloneElement(children, { "aria-describedby": open ? id : undefined }) : children}
      <AnimatePresence>
        {open ? (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.15, ease: EASE }}
            className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 rounded-[6px] bg-z-inverse px-2 py-[5px] text-z-caption whitespace-nowrap text-z-inverse-fg"
          >
            {content}
            {shortcut ? <span className="ml-1 font-z-mono text-z-fg-disabled">{shortcut}</span> : null}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}

// ----------------------------------------------------------------- Command palette

export type CommandItem = {
  id: string;
  title: string;
  subtitle?: string;
  count?: number;
  avatar?: { initials?: string; tone?: AvatarTone };
  onSelect?: () => void;
};

/** Search box + grouped results. Type to filter, ↑↓ to move, ↵ to pick, esc to close. */
export function CommandPalette({
  groups,
  placeholder = "Search by sender, subject, or content…",
  onClose,
  autoFocus,
  defaultActiveId,
  className,
}: {
  groups: { label: string; items: CommandItem[] }[];
  /** Which result starts highlighted; defaults to the first. */
  defaultActiveId?: string;
  placeholder?: string;
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const listId = useId();
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .map((g) => ({ ...g, items: g.items.filter((it) => !q || `${it.title} ${it.subtitle ?? ""}`.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length);
  }, [groups, query]);
  const flat = filtered.flatMap((g) => g.items);
  const [activeId, setActiveId] = useState<string | null>(defaultActiveId ?? flat[0]?.id ?? null);
  const active = flat.find((it) => it.id === activeId) ?? flat[0];

  const move = (delta: number) => {
    if (!flat.length) return;
    const pos = Math.max(0, flat.findIndex((it) => it.id === active?.id));
    const next = flat[(pos + delta + flat.length) % flat.length];
    setActiveId(next.id);
    document.getElementById(`${listId}-${next.id}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className={cn("overflow-hidden rounded-z-lg border border-z-line-strong bg-z-raised shadow-z-e2", className)}>
      <div className="flex items-center gap-2.5 border-b border-z-line px-3.5 py-3 text-z-ui text-z-fg-tertiary">
        <Kbd>esc</Kbd>
        <input
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
          aria-label="Search"
          autoFocus={autoFocus}
          value={query}
          placeholder={placeholder}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
            else if (e.key === "Enter" && active) { e.preventDefault(); active.onSelect?.(); }
            else if (e.key === "Escape" && onClose) { e.preventDefault(); onClose(); }
          }}
          className="min-w-0 flex-1 bg-transparent text-z-fg outline-none placeholder:text-z-fg-tertiary"
        />
      </div>
      <div id={listId} role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto pb-2">
        {filtered.length === 0 ? (
          <p className="m-0 px-3.5 py-4 text-z-ui text-z-fg-tertiary">No results for “{query}”</p>
        ) : (
          filtered.map((g) => (
            <div key={g.label} role="group" aria-label={g.label}>
              <p className="m-0 px-3.5 pt-3 pb-1 text-z-caption text-z-fg-tertiary">{g.label}</p>
              <div className="flex flex-col px-1.5">
                {g.items.map((it) => {
                  const on = it.id === active?.id;
                  return (
                    <div
                      key={it.id}
                      id={`${listId}-${it.id}`}
                      role="option"
                      aria-selected={on}
                      onPointerMove={() => setActiveId(it.id)}
                      onClick={() => it.onSelect?.()}
                      className={cn(
                        "flex cursor-default items-center gap-2.5 rounded-z-md p-2 transition-colors duration-150 ease-out",
                        on && "bg-z-hover"
                      )}
                    >
                      <Avatar name={it.title} initials={it.avatar?.initials} tone={it.avatar?.tone} size={26} shape="square" />
                      <div className="min-w-0 text-z-ui">
                        {it.title}
                        {it.count ? <span className="text-z-fg-tertiary"> [{it.count}]</span> : null}
                        {it.subtitle ? <div className="truncate text-z-caption text-z-fg-secondary">{it.subtitle}</div> : null}
                      </div>
                      <span className="flex-1" />
                      {on ? (
                        <span aria-hidden className="font-z-mono text-z-kbd text-z-fg-secondary">
                          ↵
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** The palette as a modal. With `hotkey`, ⌘K / Ctrl+K toggles it from anywhere. */
export function CommandDialog({
  open,
  onOpenChange,
  hotkey = true,
  ...palette
}: Omit<Parameters<typeof CommandPalette>[0], "onClose" | "autoFocus"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hotkey?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  useFocusTrap(ref, open);
  useScrollLock(open);
  useEscape(open, close);
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, open, onOpenChange]);
  return (
    <ZeroPortal>
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-50 flex justify-center px-4 pt-[18vh]">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-[var(--scrim)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={close}
            />
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal
              aria-label="Command palette"
              {...rise}
              className="relative h-fit w-full max-w-[560px]"
            >
              <CommandPalette
                {...palette}
                autoFocus
                onClose={close}
                groups={palette.groups.map((g) => ({
                  ...g,
                  items: g.items.map((it) => ({ ...it, onSelect: () => { it.onSelect?.(); close(); } })),
                }))}
              />
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </ZeroPortal>
  );
}

// ----------------------------------------------------------------- Toast

/** The toast box: inverse, 13px, trailing action. ToastProvider shows these for you. */
export function Toast({
  children,
  action,
  className,
}: {
  children: ReactNode;
  action?: { label: string; onClick: () => void };
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-[10px] bg-z-inverse py-2.5 pr-2.5 pl-3.5 text-z-ui text-z-inverse-fg shadow-z-e2",
        className
      )}
    >
      <span className="flex-1">{children}</span>
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className="h-7 rounded-[6px] bg-[#E5E5E5] px-2.5 text-z-caption font-medium text-z-inverse-fg transition-[filter] duration-150 ease-out hover:brightness-95"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

type ToastInput = { message: ReactNode; action?: { label: string; onClick: () => void }; duration?: number };
type ToastEntry = ToastInput & { id: number };
const ToastContext = createContext<((t: ToastInput) => void) | null>(null);

/** Call the returned function to show a toast: bottom-centre, auto-dismissed after ~5s. */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (t: ToastInput) => {
      const id = ++nextId.current;
      setToasts((all) => [...all.slice(-2), { ...t, id }]);
      setTimeout(() => dismiss(id), t.duration ?? 5000);
    },
    [dismiss]
  );
  return (
    <ToastContext.Provider value={show}>
      {children}
      <ZeroPortal>
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
          <AnimatePresence initial={false}>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="pointer-events-auto w-full max-w-[380px]"
              >
                <Toast
                  action={
                    t.action
                      ? {
                          label: t.action.label,
                          onClick: () => {
                            t.action!.onClick();
                            dismiss(t.id);
                          },
                        }
                      : undefined
                  }
                >
                  {t.message}
                </Toast>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ZeroPortal>
    </ToastContext.Provider>
  );
}


"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "./cn";
import { rovingKeyDown } from "./roving";

/* Navigation: TopNav, Sidebar, CategoryTabs, UnderlineTabs, Breadcrumb, Pagination. */

// ----------------------------------------------------------------- Top nav

export function TopNav({
  logo,
  links,
  badge,
  cta,
  label = "Main",
  className,
}: {
  logo: ReactNode;
  links: { label: string; href: string }[];
  /** Small outlined link after the links, e.g. a version pill. */
  badge?: { label: ReactNode; href: string; icon?: ReactNode };
  cta?: { label: string; href: string };
  label?: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "box-border flex w-full max-w-[820px] flex-wrap items-center gap-6 rounded-z-lg border border-z-line bg-z-surface py-2.5 pr-2.5 pl-4",
        className
      )}
    >
      <div className="flex items-center gap-2 font-semibold">{logo}</div>
      <div className="flex flex-1 gap-5 text-z-ui">
        {links.map((l) => (
          <Link key={l.href + l.label} href={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
      {badge ? (
        <Link
          href={badge.href}
          className="inline-flex items-center gap-1.5 rounded-z-md border border-z-line-strong px-2.5 py-1.5 text-z-ui text-z-fg [&_svg]:size-3.5"
        >
          {badge.icon}
          {badge.label}
        </Link>
      ) : null}
      {cta ? (
        <Link
          href={cta.href}
          className="rounded-z-md bg-z-inverse px-3 py-[7px] text-z-ui font-medium text-z-inverse-fg transition-[filter] duration-150 ease-out hover:brightness-90"
        >
          {cta.label}
        </Link>
      ) : null}
    </nav>
  );
}

// ----------------------------------------------------------------- Sidebar

export function SidebarNav({ label, className, ...props }: ComponentProps<"nav"> & { label: string }) {
  return <nav aria-label={label} className={cn("flex flex-col gap-0.5 text-z-ui", className)} {...props} />;
}

export function SidebarItem({
  href,
  icon,
  count,
  active,
  onClick,
  children,
  className,
}: {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  icon?: ReactNode;
  count?: number | string;
  active?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-z-md px-2.5 py-[7px] transition-colors duration-150 ease-out [&_svg]:size-3.5 [&_svg]:shrink-0",
        active ? "bg-z-raised text-z-fg" : "hover:bg-z-raised/60",
        className
      )}
    >
      {icon}
      <span className="flex-1">{children}</span>
      {count !== undefined ? (
        <span className={cn("font-z-mono text-z-kbd", active && "text-z-fg-secondary")}>{count}</span>
      ) : null}
    </Link>
  );
}

// ----------------------------------------------------------------- Tabs

type TabItem<T extends string> = { value: T; label: string; icon?: ReactNode };

function useTabState<T extends string>(items: TabItem<T>[], value?: T, defaultValue?: T, onValueChange?: (v: T) => void) {
  const [inner, setInner] = useState<T>(defaultValue ?? items[0].value);
  const current = value ?? inner;
  const set = (v: T) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  return [current, set] as const;
}

/**
 * Category tabs: the selected tab is a blue pill with icon and label; the rest are
 * 36×32 icon-only buttons (their label becomes the accessible name).
 */
export function CategoryTabs<T extends string>({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  className,
}: {
  label: string;
  items: (TabItem<T> & { icon: ReactNode })[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (v: T) => void;
  className?: string;
}) {
  const [current, set] = useTabState(items, value, defaultValue, onValueChange);
  const index = items.findIndex((i) => i.value === current);
  return (
    <div role="tablist" aria-label={label} className={cn("flex gap-1.5", className)}>
      {items.map((item) => {
        const on = item.value === current;
        return (
          <motion.button
            key={item.value}
            layout
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
            type="button"
            role="tab"
            aria-selected={on}
            aria-label={on ? undefined : item.label}
            tabIndex={on ? 0 : -1}
            data-roving
            onClick={() => set(item.value)}
            onKeyDown={(e) => rovingKeyDown(e, index, items.length, (n) => set(items[n].value))}
            className={cn(
              "inline-flex h-8 items-center justify-center gap-1.5 rounded-z-md text-z-caption font-medium [&_svg]:size-[13px]",
              on
                ? "flex-1 bg-z-blue text-white"
                : "w-9 border border-z-line bg-z-raised text-z-fg-secondary transition-colors duration-150 hover:bg-z-hover hover:text-z-fg"
            )}
          >
            {item.icon}
            {on ? item.label : null}
          </motion.button>
        );
      })}
    </div>
  );
}

/** Underline tabs with an animated 2px indicator. Pass `children` to render the selected panel. */
export function UnderlineTabs<T extends string>({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  children,
}: {
  label: string;
  items: TabItem<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (v: T) => void;
  className?: string;
  children?: (value: T) => ReactNode;
}) {
  const base = useId();
  const [current, set] = useTabState(items, value, defaultValue, onValueChange);
  const index = items.findIndex((i) => i.value === current);
  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className="flex gap-5 border-b border-z-line text-z-ui">
        {items.map((item) => {
          const on = item.value === current;
          return (
            <button
              key={item.value}
              id={`${base}-tab-${item.value}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={children ? `${base}-panel-${item.value}` : undefined}
              tabIndex={on ? 0 : -1}
              data-roving
              onClick={() => set(item.value)}
              onKeyDown={(e) => rovingKeyDown(e, index, items.length, (n) => set(items[n].value))}
              className={cn(
                "relative bg-transparent pb-2.5 text-z-ui transition-colors duration-150 ease-out",
                on ? "font-medium text-z-fg" : "text-z-fg-secondary hover:text-z-fg"
              )}
            >
              {item.label}
              {on ? (
                <motion.span
                  layoutId={`${base}-ink`}
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-z-fg"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
      {children ? (
        <div role="tabpanel" id={`${base}-panel-${current}`} aria-labelledby={`${base}-tab-${current}`} tabIndex={0} className="pt-4 outline-none">
          {children(current)}
        </div>
      ) : null}
    </div>
  );
}

// ----------------------------------------------------------------- Breadcrumb

export function Breadcrumb({ items, className }: { items: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-z-ui", className)}>
      <ol className="m-0 flex list-none items-center gap-2 p-0">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined} className={last ? "text-z-fg" : "text-z-fg-secondary"}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href}>{item.label}</Link>
              )}
              {last ? null : (
                <span aria-hidden className="text-z-fg-disabled">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ----------------------------------------------------------------- Pagination

/** Pages to show: first, last, current ±1, with "…" for the gaps. */
function pageList(page: number, count: number): (number | "…")[] {
  const keep = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  if (page <= 3) [2, 3].forEach((p) => p <= count && keep.add(p));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

const pageItem =
  "flex size-8 items-center justify-center rounded-z-md text-z-ui text-z-fg-secondary transition-colors duration-150 ease-out hover:bg-z-raised hover:text-z-fg disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-3.5";

export function Pagination({
  page,
  count,
  onPageChange,
  className,
}: {
  /** 1-based current page. */
  page: number;
  count: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-1", className)}>
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={pageItem}>
        <ChevronLeft aria-hidden />
      </button>
      {pageList(page, count).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-z-ui text-z-fg-tertiary">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            onClick={() => onPageChange(p)}
            className={cn(pageItem, p === page && "bg-z-hover text-z-fg")}
          >
            {p}
          </button>
        )
      )}
      <button type="button" aria-label="Next page" disabled={page >= count} onClick={() => onPageChange(page + 1)} className={pageItem}>
        <ChevronRight aria-hidden />
      </button>
    </nav>
  );
}

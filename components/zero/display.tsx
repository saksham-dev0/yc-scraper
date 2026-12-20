import type { ComponentProps, ReactNode } from "react";
import { Loader } from "lucide-react";

import { cn } from "./cn";

/* Display: Avatar(+Group), Badge, CountBadge, OptionChip, Pill, AttachmentChip, Card,
   FeatureCard, AISummary, EmailRow, data table parts, EmptyState. */

// ----------------------------------------------------------------- Avatar

export type AvatarTone = "warning" | "violet" | "success" | "blue" | "danger" | "neutral";

/** Person colours: a token fill, with dark text on the light ones. */
const AVATAR: Record<AvatarTone, string> = {
  warning: "bg-z-warning text-z-inverse-fg",
  violet: "bg-z-violet text-white",
  success: "bg-z-success text-z-inverse-fg",
  blue: "bg-z-blue text-white",
  danger: "bg-z-danger text-white",
  neutral: "bg-z-hover text-z-fg",
};

const AVATAR_SIZE = {
  18: "size-[18px] text-[10px]",
  26: "size-[26px] text-z-caption",
  28: "size-7 text-z-kbd",
  32: "size-8 text-z-caption",
} as const;

export function Avatar({
  name,
  initials,
  tone = "neutral",
  size = 32,
  shape = "circle",
  className,
}: {
  name: string;
  /** Defaults to the first letter of the name. */
  initials?: string;
  tone?: AvatarTone;
  size?: keyof typeof AVATAR_SIZE;
  /** "square" is the radius-6 tile used in the command palette. */
  shape?: "circle" | "square";
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold leading-none",
        AVATAR_SIZE[size],
        shape === "circle" ? "rounded-full" : "rounded-[6px]",
        AVATAR[tone],
        className
      )}
    >
      {(initials ?? name[0] ?? "?").toUpperCase()}
    </span>
  );
}

/** Overlapping avatars (−8px) with a ring in the surface colour and a "+N" chip. */
export function AvatarGroup({
  people,
  max = 3,
  className,
}: {
  people: { name: string; tone?: AvatarTone; initials?: string }[];
  max?: number;
  className?: string;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cn("flex", className)}>
      {shown.map((p, i) => (
        <Avatar key={p.name} {...p} size={28} className={cn("border-2 border-z-surface", i > 0 && "-ml-2")} />
      ))}
      {rest > 0 ? (
        <span
          aria-label={`${rest} more`}
          className="-ml-2 inline-flex size-7 items-center justify-center rounded-full border-2 border-z-surface bg-z-hover text-z-kbd text-z-fg-secondary"
        >
          +{rest}
        </span>
      ) : null}
    </div>
  );
}

// ----------------------------------------------------------------- Badges & chips

export type Tone = "blue" | "success" | "warning" | "violet" | "danger" | "neutral";

const BADGE: Record<Tone, string> = {
  blue: "bg-z-tint-blue text-z-blue-text",
  success: "bg-z-tint-success text-z-success-text",
  warning: "bg-z-tint-warning text-z-warning",
  violet: "bg-z-tint-violet text-z-violet-text",
  danger: "bg-z-tint-danger text-z-danger-text",
  neutral: "bg-z-hover text-z-fg-secondary",
};

export function Badge({
  tone = "neutral",
  size = "md",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: Tone; size?: "md" | "sm" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-z-sm whitespace-nowrap",
        size === "md" ? "px-2 py-0.5 text-z-caption" : "px-1.5 text-z-kbd",
        BADGE[tone],
        className
      )}
      {...props}
    />
  );
}

export function CountBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex items-center rounded-z-sm bg-z-hover px-1.5 py-0.5 font-z-mono text-z-kbd text-z-fg-secondary", className)}
      {...props}
    />
  );
}

/** Choosable option (tone, length…). Pass `selected` to make it a toggle with aria-pressed. */
export function OptionChip({
  dot,
  selected,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { dot?: string; selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-z-line-strong bg-z-raised px-2.5 text-z-caption text-z-fg transition-colors duration-150 ease-out hover:bg-z-hover",
        selected && "border-z-fg-tertiary bg-z-hover",
        className
      )}
      {...props}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full" style={{ background: dot }} /> : null}
      {children}
    </button>
  );
}

/** Rounded-full outline pill: hero badges, "Backed by …". */
export function Pill({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-z-line bg-z-surface px-3 py-1.5 text-z-ui text-z-fg-secondary",
        className
      )}
      {...props}
    />
  );
}

const FILE_COLOR: Record<string, string> = {
  fig: "bg-z-violet",
  sketch: "bg-z-violet",
  pdf: "bg-z-danger",
  png: "bg-z-success",
  jpg: "bg-z-success",
  jpeg: "bg-z-success",
  doc: "bg-z-blue",
  docx: "bg-z-blue",
  csv: "bg-z-success",
  xlsx: "bg-z-success",
  zip: "bg-z-warning",
};

export function AttachmentChip({ name, size, className }: { name: string; size?: string; className?: string }) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[6px] border border-z-line bg-z-raised px-2 py-[5px] text-z-caption text-z-fg",
        className
      )}
    >
      <span aria-hidden className={cn("size-3.5 rounded-[3px]", FILE_COLOR[ext] ?? "bg-z-fg-tertiary")} />
      {name}
      {size ? <span className="text-z-fg-tertiary">{size}</span> : null}
    </span>
  );
}

// ----------------------------------------------------------------- Cards

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-4 rounded-z-dialog border border-z-line bg-z-surface p-6", className)}
      {...props}
    />
  );
}

/** 12px tertiary uppercase label at the top of a card. */
export function CardLabel({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("m-0 text-z-caption tracking-[0.02em] text-z-fg-tertiary uppercase", className)} {...props} />;
}

export function FeatureCard({
  icon,
  title,
  children,
  className,
}: {
  /** A 24-viewBox stroke icon; it is drawn at 40px with stroke 1.5. Colour it with the accent that fits. */
  icon: ReactNode;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3.5", className)}>
      <div className="flex h-40 items-center justify-center rounded-z-xl border border-z-line bg-z-surface [&_svg]:size-10">
        {icon}
      </div>
      <h3 className="m-0 text-[17px] font-medium">{title}</h3>
      <p className="m-0 text-z-ui text-z-fg-secondary">{children}</p>
    </div>
  );
}

/** Anything the AI wrote: violet border, 8% violet fill, "AI Summary" label. */
export function AISummary({
  label = "AI Summary",
  className,
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={cn(
        "flex flex-col gap-2 rounded-z-lg border border-z-violet bg-[color-mix(in_srgb,var(--accent-violet)_8%,transparent)] px-4 py-3.5",
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5 text-z-caption text-z-violet-text">
        <Loader aria-hidden className="size-[13px]" strokeWidth={2} />
        {label}
      </span>
      <div className="text-z-ui leading-[1.6]">{children}</div>
    </section>
  );
}

// ----------------------------------------------------------------- Email row

export function EmailRow({
  name,
  count,
  date,
  preview,
  avatar,
  unread,
  badge,
  selected,
  className,
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  name: string;
  /** Thread length, shown as a grey [n]. */
  count?: number;
  date: string;
  preview: ReactNode;
  avatar?: { initials?: string; tone?: AvatarTone };
  unread?: boolean;
  /** Trailing badge on the preview line, e.g. <Badge tone="warning" size="sm">Pinned</Badge>. */
  badge?: ReactNode;
  selected?: boolean;
}) {
  return (
    <button
      type="button"
      aria-current={selected || undefined}
      className={cn(
        "flex w-full gap-3 rounded-[10px] p-3 text-left transition-colors duration-150 ease-out",
        selected ? "bg-z-raised" : "hover:bg-z-raised/60",
        className
      )}
      {...props}
    >
      <Avatar name={name} initials={avatar?.initials} tone={avatar?.tone} size={32} />
      <span className="min-w-0 flex-1">
        <span className="flex justify-between gap-2 text-z-ui">
          <span className="truncate font-medium">
            {name}
            {count ? <span className="font-normal text-z-fg-tertiary"> [{count}]</span> : null}
          </span>
          <span className="shrink-0 text-z-caption text-z-fg-tertiary">{date}</span>
        </span>
        <span className="flex justify-between gap-2 text-z-caption text-z-fg-secondary">
          <span className="truncate">{preview}</span>
          {unread ? (
            <span className="mt-[5px] size-2 shrink-0 rounded-full bg-z-blue">
              <span className="sr-only">Unread</span>
            </span>
          ) : (
            badge
          )}
        </span>
      </span>
    </button>
  );
}

// ----------------------------------------------------------------- Data table

export function Table({ className, minWidth = 640, ...props }: ComponentProps<"table"> & { minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse text-z-ui", className)} style={{ minWidth }} {...props} />
    </div>
  );
}

export function Th({ className, numeric, ...props }: ComponentProps<"th"> & { numeric?: boolean }) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-z-line px-3 py-2 text-left text-z-caption font-normal text-z-fg-tertiary",
        numeric && "text-right",
        className
      )}
      {...props}
    />
  );
}

/** Body row. Last row drops its border; hover and `selected` use the raised surface. */
export function Tr({ className, selected, ...props }: ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      aria-selected={selected || undefined}
      className={cn(
        "transition-colors duration-150 ease-out hover:bg-z-raised [&:last-child>td]:border-b-0",
        selected && "bg-z-raised",
        className
      )}
      {...props}
    />
  );
}

/** Cell. `numeric` sets mono, right-aligned; `muted` uses secondary text. */
export function Td({ className, numeric, muted, ...props }: ComponentProps<"td"> & { numeric?: boolean; muted?: boolean }) {
  return (
    <td
      className={cn(
        "border-b border-z-line-subtle p-3",
        numeric && "text-right font-z-mono",
        muted && "text-z-fg-secondary",
        className
      )}
      {...props}
    />
  );
}

// ----------------------------------------------------------------- Empty state

export function EmptyState({
  icon,
  title,
  children,
  action,
  className,
}: {
  icon: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-4 text-center", className)}>
      <span className="flex size-12 items-center justify-center rounded-z-lg border border-z-line bg-z-raised text-z-fg-secondary [&_svg]:size-5">
        {icon}
      </span>
      <div>
        <div className="text-z-body font-medium">{title}</div>
        {children ? <p className="m-0 mt-1 text-z-ui text-z-fg-secondary">{children}</p> : null}
      </div>
      {action}
    </div>
  );
}

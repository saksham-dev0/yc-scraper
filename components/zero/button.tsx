import type { ComponentProps, ReactNode } from "react";

import { cn } from "./cn";

/* Actions: Button, IconButton, Kbd. Sizes and colours from reference.html. */

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex items-center rounded-z-sm bg-z-hover px-1.5 py-0.5 font-z-mono text-z-kbd text-z-fg-secondary",
        className
      )}
      {...props}
    />
  );
}

export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "destructive";
export type ButtonSize = "lg" | "md" | "sm" | "xs";

const base =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap border border-transparent font-z-sans transition-[background-color,color,border-color,filter] duration-150 ease-out disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-z-inverse font-medium text-z-inverse-fg hover:brightness-90",
  accent: "bg-z-blue font-medium text-white hover:brightness-110",
  secondary: "border-z-line-strong bg-z-raised text-z-fg hover:bg-z-hover",
  ghost: "bg-transparent text-z-fg-secondary hover:bg-z-raised hover:text-z-fg",
  destructive: "bg-z-danger-strong font-medium text-white hover:brightness-110",
};

const sizes: Record<ButtonSize, string> = {
  lg: "h-9 rounded-z-md px-3.5 text-z-ui [&_svg]:size-3.5", // 36
  md: "h-8 rounded-z-md px-3 text-z-ui [&_svg]:size-3.5", // 32
  sm: "h-[30px] rounded-[6px] px-2.5 text-z-caption [&_svg]:size-[13px]", // 30
  xs: "h-7 rounded-[6px] px-2.5 text-z-caption [&_svg]:size-[13px]", // 28
};

/** A trailing shortcut inside a button: `Send now ⌘↵`, `Cancel esc`. */
function ButtonShortcut({ variant, children }: { variant: ButtonVariant; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className={cn(
        "font-z-mono text-z-kbd font-normal",
        variant === "primary" ? "text-z-fg-disabled" : variant === "secondary" || variant === "ghost" ? "text-z-fg-tertiary" : "text-white/60"
      )}
    >
      {children}
    </span>
  );
}

export type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Leading icon. */
  icon?: ReactNode;
  /** Trailing keyboard hint, e.g. "⌘↵" or "esc". */
  shortcut?: string;
};

export function Button({
  variant = "secondary",
  size = "lg",
  icon,
  shortcut,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {icon}
      {children}
      {shortcut ? <ButtonShortcut variant={variant}>{shortcut}</ButtonShortcut> : null}
    </button>
  );
}

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Required: icon buttons have no visible text. */
  label: string;
  variant?: "secondary" | "ghost" | "destructive";
  size?: "md" | "sm" | "xs";
};

/** Square icon button, 32 / 30 / 28. */
export function IconButton({
  label,
  variant = "secondary",
  size = "sm",
  className,
  children,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        base,
        "p-0 [&_svg]:size-3.5",
        size === "md" ? "size-8 rounded-z-md" : size === "sm" ? "size-[30px] rounded-[6px]" : "size-7 rounded-[6px]",
        variant === "secondary" && "border-z-line-strong bg-z-raised text-z-fg-secondary hover:bg-z-hover hover:text-z-fg",
        variant === "ghost" && "bg-transparent text-z-fg-secondary hover:bg-z-hover hover:text-z-fg",
        variant === "destructive" && "bg-z-tint-danger text-z-danger-text hover:brightness-125",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

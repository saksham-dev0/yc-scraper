import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "./cn";

/* Marketing: Eyebrow, TwoToneHeading, Hero, CTABand, Footer. */

/** 13px tertiary section label above a heading. */
export function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("m-0 mb-3 text-z-ui font-normal text-z-fg-tertiary", className)}>{children}</p>;
}

/** Large heading: first line primary, second line tertiary. */
export function TwoToneHeading({
  first,
  second,
  as: Tag = "h2",
  size = "h2",
  className,
}: {
  first: ReactNode;
  second?: ReactNode;
  as?: "h1" | "h2" | "h3";
  size?: "display" | "h2";
  className?: string;
}) {
  return (
    <Tag className={cn("m-0", size === "display" ? "text-z-display" : "text-z-h2", className)}>
      {first}
      {second ? (
        <>
          <br />
          <span className="text-z-fg-tertiary">{second}</span>
        </>
      ) : null}
    </Tag>
  );
}

export function Hero({
  eyebrow,
  title,
  subtitle,
  children,
  badge,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Second, tertiary line of the headline. */
  subtitle?: ReactNode;
  /** 17px secondary paragraph, max 560 wide. */
  children?: ReactNode;
  /** Pill under the paragraph. */
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("border-b border-z-line-subtle pt-24 pb-[88px] text-center", className)}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <TwoToneHeading as="h1" size="display" first={title} second={subtitle} />
      {children ? <p className="mx-auto mt-6 mb-0 max-w-[560px] text-[17px] text-z-fg-secondary">{children}</p> : null}
      {badge ? <div className="mt-7">{badge}</div> : null}
    </header>
  );
}

/** The one gradient in the system: dusk band, dark heading and dark button. */
export function CTABand({
  eyebrow,
  title,
  children,
  action,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[20px] border border-z-line bg-z-dusk px-8 pt-24 pb-[72px] text-center text-z-inverse-fg",
        className
      )}
    >
      {eyebrow ? <p className="m-0 mb-3 text-z-ui text-[#1A1A1A]">{eyebrow}</p> : null}
      <h2 className="m-0 text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] sm:text-[56px]">{title}</h2>
      {children ? <p className="mt-6 mb-5 text-[#1A1A1A]">{children}</p> : null}
      {action ? (
        <Link
          href={action.href}
          className="inline-flex h-9 items-center rounded-z-md bg-z-base px-4 text-z-ui font-medium text-z-fg transition-[filter] duration-150 ease-out hover:text-z-fg hover:brightness-150"
        >
          {action.label}
        </Link>
      ) : null}
    </section>
  );
}

export function Footer({
  label,
  socials = [],
  columns,
  note,
  className,
}: {
  /** Small uppercase label at the top of the first column. */
  label?: ReactNode;
  socials?: { label: string; href: string; glyph: ReactNode }[];
  columns: { title: string; links: { label: string; href: string }[] }[];
  note?: ReactNode;
  className?: string;
}) {
  return (
    <footer
      className={cn(
        "flex flex-wrap justify-between gap-10 rounded-z-xl border border-z-line bg-z-surface p-8",
        className
      )}
    >
      <div className="flex flex-col gap-3">
        {label ? <p className="m-0 text-z-caption tracking-[0.02em] text-z-fg-tertiary uppercase">{label}</p> : null}
        {socials.length ? (
          <div className="flex gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="flex size-7 items-center justify-center rounded-full bg-z-hover text-z-caption text-z-fg"
              >
                {s.glyph}
              </a>
            ))}
          </div>
        ) : null}
        {note ? <p className="m-0 text-z-caption text-z-fg-tertiary">{note}</p> : null}
      </div>
      <div className="flex flex-wrap gap-14 text-z-ui">
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title} className="flex flex-col gap-2">
            <span className="text-z-caption text-z-fg-tertiary">{c.title}</span>
            {c.links.map((l) => (
              <Link key={l.label} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
    </footer>
  );
}

import Link from "next/link";

import { Logo } from "./logo";

import { cn } from "@/components/panelo-ui/lib/utils";

export const PRODUCT = "YC Scraper";

/** The product logo (follows the light/dark theme), linking home. */
export function BrandMark({ withName = true, className }: { withName?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <Logo size={36} />
      {withName ? (
        <span className="text-[15px] font-semibold tracking-[-0.015em]">{PRODUCT}</span>
      ) : (
        <span className="sr-only">{PRODUCT} home</span>
      )}
    </Link>
  );
}

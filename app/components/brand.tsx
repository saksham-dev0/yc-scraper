import Link from "next/link";
import { At } from "@keyline-icons/react";

import { cn } from "@/components/panelo-ui/lib/utils";

export const PRODUCT = "YC Scraper";

/** The product mark: a violet tile with an @, linking home. */
export function BrandMark({ withName = true, className }: { withName?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-[10px] bg-tone-violet-solid text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.12)]"
      >
        <At className="size-[18px]" strokeWidth={2.2} />
      </span>
      {withName ? (
        <span className="text-[15px] font-semibold tracking-[-0.015em]">{PRODUCT}</span>
      ) : (
        <span className="sr-only">{PRODUCT} home</span>
      )}
    </Link>
  );
}

import Image from "next/image";

import { cn } from "@/components/panelo-ui/lib/utils";

/* The product logo. public/logo-dark.png (white on black) and public/logo-light.png
   (black on white) are the originals; logo-mark-*.png are trimmed copies with a
   transparent background, so the mark sits on any surface without a box around it.
   - "dark": white mark, for dark surfaces (the landing page).
   - "light": black mark, for light surfaces.
   - "auto": follows the app's theme (the `dark` class on <html>). */

export function Logo({
  size = 32,
  variant = "auto",
  alt = "",
  className,
}: {
  size?: number;
  variant?: "auto" | "dark" | "light";
  /** Leave empty when the logo sits inside a link or label that already names it. */
  alt?: string;
  className?: string;
}) {
  const img = (file: "dark" | "light", extra?: string) => (
    <Image
      src={`/logo-mark-${file}.png`}
      alt={alt}
      width={size}
      height={size}
      priority
      className={cn("shrink-0 select-none", extra, className)}
      draggable={false}
    />
  );
  if (variant !== "auto") return img(variant);
  return (
    <>
      {img("light", "dark:hidden")}
      {img("dark", "hidden dark:block")}
    </>
  );
}

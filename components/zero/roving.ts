import type { KeyboardEvent } from "react";

/**
 * Arrow-key handling for a row of options (tabs, radios, segments):
 * Left/Right (and Up/Down) move and select, Home/End jump to the ends.
 * Focus follows selection; the caller renders tabIndex 0 on the selected item only.
 */
export function rovingKeyDown(
  e: KeyboardEvent<HTMLElement>,
  index: number,
  count: number,
  select: (i: number) => void
) {
  let next: number | null = null;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % count;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + count) % count;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = count - 1;
  if (next === null) return;
  e.preventDefault();
  select(next);
  const items = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-roving]");
  items?.[next]?.focus();
}

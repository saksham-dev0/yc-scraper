import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The z- type scale is font-size, not colour: tell tailwind-merge so
// `text-z-ui text-z-fg` keeps both classes instead of dropping one.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["z-display", "z-h2", "z-h3", "z-title", "z-body", "z-ui", "z-caption", "z-kbd"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

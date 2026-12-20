"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/components/zero";

/* The product shot under the hero: the real dashboard (/dashboard/preview, a finished
   sample run) in the reference's frame. It renders at a desktop width and is scaled to
   fit, so it looks the same at any window size. It is a picture here: not focusable,
   not clickable, hidden from screen readers. An iframe keeps the dashboard's own theme
   apart from the landing page's Zero tokens, whose variable names overlap. */

const RENDER_WIDTH = 1440; // the dashboard's own max width
const FRAME_HEIGHT = 913; // measured from the reference

export function DashboardFrame() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1278 / RENDER_WIDTH);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / RENDER_WIDTH));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="relative">
      {/* hairlines across the page, 8px in from each edge */}
      <div aria-hidden className="absolute inset-x-2 top-0 h-px bg-[#313135]" />
      <div aria-hidden className="absolute inset-x-2 bottom-0 h-px bg-[#313135]" />
      <div className="mx-auto max-w-[1280px] border-x border-[#313135] bg-[#141414]" style={{ height: FRAME_HEIGHT }}>
        <div ref={box} aria-hidden inert className="relative h-full w-full overflow-hidden">
          <iframe
            src="/dashboard/preview"
            title="Dashboard preview"
            tabIndex={-1}
            loading="eager"
            onLoad={() => setLoaded(true)}
            className={cn(
              "pointer-events-none absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-500 ease-out",
              loaded ? "opacity-100" : "opacity-0"
            )}
            style={{
              width: RENDER_WIDTH,
              height: FRAME_HEIGHT / scale,
              transform: `scale(${scale})`,
            }}
          />
          {/* soft fade at the bottom edge, so the cut-off reads as intentional */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[#141414]" />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useId, useState, type ReactNode } from "react";

import { Button } from "./button";
import { cn } from "./cn";

/* Composer: subject row, body, toolbar with inverse "Send now ⌘↵", "+ Add files" and a right-aligned hint.
   ⌘↵ / Ctrl+↵ inside the body sends. */

export function Composer({
  subject,
  defaultBody = "",
  onSend,
  onAddFiles,
  hint,
  className,
}: {
  subject: string;
  defaultBody?: string;
  onSend?: (body: string) => void;
  onAddFiles?: () => void;
  /** Right-aligned hint in the toolbar. */
  hint?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [body, setBody] = useState(defaultBody);
  const send = () => onSend?.(body);
  return (
    <div className={cn("overflow-hidden rounded-z-lg border border-z-line bg-z-surface", className)}>
      <div className="border-b border-z-line px-4 py-3 text-z-ui text-z-fg-secondary">{subject}</div>
      <label htmlFor={id} className="sr-only">
        Message
      </label>
      <textarea
        id={id}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); send(); }
        }}
        rows={3}
        className="block min-h-24 w-full resize-none [field-sizing:content] bg-transparent p-4 text-z-ui leading-[1.6] text-z-fg outline-none placeholder:text-z-fg-tertiary"
      />
      <div className="flex flex-wrap items-center gap-2 border-t border-z-line px-4 py-3">
        <Button variant="primary" size="sm" shortcut="⌘↵" onClick={send} className="px-3">
          Send now
        </Button>
        <Button variant="secondary" size="sm" onClick={onAddFiles}>
          + Add files
        </Button>
        <span className="flex-1" />
        {hint ? <span className="text-z-caption text-z-fg-tertiary">{hint}</span> : null}
      </div>
    </div>
  );
}

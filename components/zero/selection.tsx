"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { Check } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "./cn";
import { rovingKeyDown } from "./roving";

/* Selection controls: Checkbox, Radio + RadioGroup, Switch, Slider, SegmentedControl.
   Each wraps a real input or an ARIA-roled button, so keyboard and screen readers work. */

/** Controlled when `value` is given, uncontrolled from `defaultValue` otherwise. */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const set = (v: T) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  return [current, set] as const;
}

// ----------------------------------------------------------------- Checkbox

export function Checkbox({
  indeterminate = false,
  className,
  children,
  disabled,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { indeterminate?: boolean; children?: ReactNode }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cn("inline-flex items-center gap-2 text-z-ui text-z-fg", disabled ? "opacity-45" : "cursor-pointer", className)}>
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          ref={ref}
          type="checkbox"
          disabled={disabled}
          className="peer absolute inset-0 m-0 cursor-[inherit] appearance-none rounded-z-sm outline-none"
          {...props}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-z-sm border transition-[background-color,border-color,box-shadow] duration-150 ease-out peer-focus-visible:border-z-violet peer-focus-visible:shadow-z-focus",
            indeterminate
              ? "border-transparent bg-z-blue"
              : "border-z-fg-disabled bg-z-surface peer-checked:border-transparent peer-checked:bg-z-blue",
            disabled && "bg-z-raised"
          )}
        />
        {indeterminate ? (
          <span aria-hidden className="pointer-events-none relative h-0.5 w-2 bg-white" />
        ) : (
          <Check
            aria-hidden
            strokeWidth={3}
            className="pointer-events-none relative size-3 scale-50 text-white opacity-0 transition-[opacity,scale] duration-150 ease-out peer-checked:scale-100 peer-checked:opacity-100"
          />
        )}
      </span>
      {children}
    </label>
  );
}

// ----------------------------------------------------------------- Radio

const RadioContext = createContext<{ name: string; value: string; set: (v: string) => void } | null>(null);

export function Radio({
  value,
  className,
  children,
  disabled,
  ...props
}: Omit<ComponentProps<"input">, "type" | "value"> & { value: string; children?: ReactNode }) {
  const group = useContext(RadioContext);
  const groupProps = group
    ? { name: group.name, checked: group.value === value, onChange: () => group.set(value) }
    : {};
  return (
    <label className={cn("inline-flex items-center gap-2 text-z-ui text-z-fg", disabled ? "opacity-45" : "cursor-pointer", className)}>
      <span className="relative size-4 shrink-0">
        <input
          type="radio"
          value={value}
          disabled={disabled}
          className="peer absolute inset-0 m-0 cursor-[inherit] appearance-none rounded-full outline-none"
          {...groupProps}
          {...props}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full border border-z-fg-disabled transition-[border-width,border-color,background-color,box-shadow] duration-150 ease-out peer-checked:border-[5px] peer-checked:border-z-blue peer-checked:bg-white peer-focus-visible:shadow-z-focus",
            disabled && "bg-z-raised"
          )}
        />
      </span>
      {children}
    </label>
  );
}

/** A fieldset of radios with a legend; arrow keys move between them (native radio behaviour). */
export function RadioGroup({
  legend,
  name,
  value,
  defaultValue = "",
  onValueChange,
  className,
  children,
}: {
  legend: ReactNode;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  className?: string;
  children: ReactNode;
}) {
  const auto = useId();
  const [current, set] = useControllable(value, defaultValue, onValueChange);
  return (
    <RadioContext.Provider value={{ name: name ?? `r${auto}`, value: current, set }}>
      <fieldset className={cn("m-0 flex flex-col gap-2 border-0 p-0", className)}>
        <legend className="mb-2 p-0 text-z-caption text-z-fg-secondary">{legend}</legend>
        {children}
      </fieldset>
    </RadioContext.Provider>
  );
}

// ----------------------------------------------------------------- Switch

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  label,
  className,
  ...props
}: Omit<ComponentProps<"button">, "onChange" | "role"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (on: boolean) => void;
  /** Accessible name when there is no visible label pointing at it. */
  label?: string;
}) {
  const [on, set] = useControllable(checked, defaultChecked, onCheckedChange);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => set(!on)}
      className={cn(
        "flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-150 ease-out disabled:opacity-50",
        disabled ? "bg-z-hover" : on ? "bg-z-blue" : "bg-z-line-strong",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "size-5 rounded-full transition-[translate,background-color] duration-150 ease-out",
          on ? "translate-x-4" : "translate-x-0",
          disabled ? "bg-z-fg-disabled" : on ? "bg-white" : "bg-z-fg-secondary"
        )}
      />
    </button>
  );
}

// ----------------------------------------------------------------- Slider

export function Slider({
  label,
  value,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format = (v) => `${Math.round(((v - min) / (max - min)) * 100)}%`,
  className,
}: {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the value reads in the label row (mono). Defaults to a percentage. */
  format?: (v: number) => string;
  className?: string;
}) {
  const id = useId();
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const pct = ((v - min) / (max - min)) * 100;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex justify-between text-z-caption text-z-fg-secondary">
        <label htmlFor={id}>{label}</label>
        <span className="font-z-mono">{format(v)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => set(Number(e.target.value))}
        style={{ "--p": `${pct}%` } as CSSProperties}
        className={cn(
          "h-4 w-full cursor-pointer appearance-none bg-transparent outline-none",
          // WebKit / Blink
          "[&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:[background:linear-gradient(to_right,var(--text-primary)_var(--p),var(--border-strong)_var(--p))]",
          "[&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-z-fg [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(250,250,250,.12)] [&::-webkit-slider-thumb]:transition-shadow [&::-webkit-slider-thumb]:duration-150",
          "focus-visible:[&::-webkit-slider-thumb]:shadow-z-focus",
          // Firefox
          "[&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-z-line-strong",
          "[&::-moz-range-progress]:h-1 [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-z-fg",
          "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-z-fg [&::-moz-range-thumb]:shadow-[0_0_0_4px_rgba(250,250,250,.12)]",
          "focus-visible:[&::-moz-range-thumb]:shadow-z-focus"
        )}
      />
    </div>
  );
}

// ----------------------------------------------------------------- Segmented control

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  className,
}: {
  /** Accessible name of the group. */
  label: string;
  options: { value: T; label: ReactNode }[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (v: T) => void;
  className?: string;
}) {
  const layoutId = useId();
  const [current, set] = useControllable<T>(value, defaultValue ?? options[0].value, onValueChange);
  const index = options.findIndex((o) => o.value === current);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex rounded-z-md border border-z-line bg-z-raised p-[3px]", className)}
    >
      {options.map((o) => {
        const on = o.value === current;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-roving
            onClick={() => set(o.value)}
            onKeyDown={(e) => rovingKeyDown(e, index, options.length, (n) => set(options[n].value))}
            className={cn(
              "relative h-7 flex-1 rounded-[6px] text-z-caption transition-colors duration-150 ease-out",
              on ? "font-medium text-z-fg" : "text-z-fg-secondary hover:text-z-fg"
            )}
          >
            {on ? (
              <motion.span
                layoutId={`seg-${layoutId}`}
                className="absolute inset-0 rounded-[6px] bg-z-line-strong"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            ) : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

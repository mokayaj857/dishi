import type { ReactNode } from "react";

export function Field({
  label,
  hint,
  unit,
  children,
}: {
  label: string;
  hint?: string;
  unit?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between gap-2 text-[13px] text-ink-muted">
        <span>{label}</span>
        {hint ? <span className="text-[12px]">{hint}</span> : null}
      </span>
      <div className="relative">
        {children}
        {unit ? (
          <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-[12px] text-ink-muted">
            {unit}
          </span>
        ) : null}
      </div>
    </label>
  );
}

export const inputClass =
  "h-10 w-full rounded-md border border-line bg-surface px-2.5 text-[14px] text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-forest focus:ring-2 focus:ring-forest/15";

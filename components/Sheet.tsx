"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { lockScroll } from "@/lib/scroll";

/** Side sheet on a native dialog: focus trap, Escape and inert background come from the browser. */
export default function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) { d.showModal(); lockScroll(true); }
    if (!open && d.open) { d.close(); lockScroll(false); }
  }, [open]);
  return (
    <dialog
      ref={ref} className="sheet" aria-label={title} data-lenis-prevent
      onClose={() => { lockScroll(false); if (open) onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="sheet-in">
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="x-btn">
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="m4 4 12 12M16 4 4 16" /></svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Stepper({ value, onChange, min = 1, max, label }: { value: number; onChange: (n: number) => void; min?: number; max: number; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="One fewer" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span className="tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

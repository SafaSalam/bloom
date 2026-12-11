"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, X, type LucideIcon } from "lucide-react";
import { forwardRef, useEffect, useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ---------------- Button ---------------- */
type BtnVariant = "primary" | "soft" | "ghost" | "danger" | "white";
const btnStyles: Record<BtnVariant, string> = {
  primary: "bg-[#CFC5F3] text-ink hover:bg-[#C3B7EE] shadow-soft",
  soft: "bg-lavender text-ink hover:bg-[#d1c9f3]",
  ghost: "bg-transparent text-ink-soft hover:bg-lavender-soft hover:text-ink",
  danger: "bg-pink text-[#9c3d66] hover:bg-[#f3cbdc]",
  white: "bg-white text-ink shadow-soft hover:shadow-lift",
};

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" | "lg"; icon?: LucideIcon; loading?: boolean }
>(function Button({ variant = "primary", size = "md", icon: Icon, loading, className, children, disabled, ...p }, ref) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100 cursor-pointer disabled:cursor-not-allowed select-none",
        size === "sm" && "h-9 px-3.5 text-sm",
        size === "md" && "h-11 px-5 text-[15px]",
        size === "lg" && "h-13 px-7 text-base",
        btnStyles[variant],
        className,
      )}
      {...p}
    >
      {loading ? <Spinner /> : Icon ? <Icon size={size === "sm" ? 16 : 18} strokeWidth={2.4} /> : null}
      {children}
    </button>
  );
});

export function IconButton({ icon: Icon, label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn("grid h-10 w-10 place-items-center rounded-full text-ink-soft transition hover:bg-lavender-soft hover:text-ink active:scale-95 cursor-pointer", className)}
      {...p}
    >
      <Icon size={19} strokeWidth={2.2} />
    </button>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={cn("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} />;
}

/* ---------------- Card ---------------- */
export function Card({ className, children, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-[22px] bg-white shadow-soft", className)} {...p}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="text-lg font-semibold text-ink">{children}</h2>
      {action}
    </div>
  );
}

/* ---------------- Form fields ---------------- */
export function Field({ label, hint, error, children, htmlFor, optional }: { label: string; hint?: string; error?: string | null; children: ReactNode; htmlFor?: string; optional?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="flex items-baseline gap-2 text-sm font-bold text-ink">
        {label}
        {optional && <span className="text-xs font-semibold text-ink-faint">optional</span>}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-semibold text-[#c25584]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

const inputCls =
  "w-full rounded-2xl border-2 border-line bg-cream px-4 py-3 text-[15px] text-ink placeholder:text-ink-faint outline-none transition focus:border-plum focus:bg-white";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input({ className, invalid, ...p }, ref) {
  return <input ref={ref} className={cn(inputCls, invalid && "border-[#eaa5c4]", className)} {...p} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cn(inputCls, "min-h-[88px] resize-none leading-relaxed", className)} {...p} />;
});

export function Chip({ active, children, onClick, className, color = "bg-lavender" }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string; color?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-sm font-bold transition-all active:scale-95 cursor-pointer",
        active ? cn(color, "border-plum text-ink") : "border-line bg-white text-ink-soft hover:border-lavender",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors cursor-pointer", checked ? "bg-plum" : "bg-line")}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow", checked ? "right-1" : "left-1")} />
    </button>
  );
}

/* ---------------- Progress ---------------- */
export function ProgressRing({ value, size = 120, stroke = 12, color = "#A99BD8", track = "#EEEAFB", children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - v) }}
          transition={{ type: "spring", stiffness: 60, damping: 16 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function ProgressBar({ value, color = "bg-plum", className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-lavender-soft", className)}>
      <motion.div
        className={cn("h-full rounded-full", color)}
        initial={{ width: 0 }}
        animate={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }}
        transition={{ type: "spring", stiffness: 70, damping: 18 }}
      />
    </div>
  );
}

/* ---------------- Satisfying checkbox ---------------- */
export function CheckCircle({ checked, onClick, label, color = "#A99BD8", size = 34, half }: { checked: boolean; onClick: () => void; label: string; color?: string; size?: number; half?: boolean }) {
  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.85 }}
      className="relative grid shrink-0 place-items-center rounded-full cursor-pointer"
      style={{ width: size, height: size }}
    >
      <motion.span
        className="absolute inset-0 rounded-full border-[2.5px]"
        animate={{ backgroundColor: checked ? color : "rgba(255,255,255,0)", borderColor: checked ? color : "#DCD6F7", scale: checked ? [1, 1.18, 1] : 1 }}
        transition={{ duration: 0.35 }}
      />
      <AnimatePresence>
        {checked && (
          <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="relative text-white">
            <Check size={size * 0.55} strokeWidth={3.4} />
          </motion.span>
        )}
      </AnimatePresence>
      {checked && half && <span className="absolute -right-1 -bottom-1 rounded-full bg-butter px-1 text-[9px] font-extrabold text-ink">min</span>}
    </motion.button>
  );
}

/* ---------------- Confetti burst (petals!) ---------------- */
const BURST_COLORS = ["#F7C4D8", "#DCD6F7", "#FFE08A", "#CDEBDA", "#A99BD8"];
export function Burst({ show, count = 12 }: { show: boolean; count?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <AnimatePresence>
      {show && (
        <span className="pointer-events-none absolute inset-0 z-10 overflow-visible">
          {Array.from({ length: count }).map((_, i) => {
            const angle = (i / count) * Math.PI * 2;
            const dist = 38 + (i % 3) * 14;
            return (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-2.5 w-2 rounded-full"
                style={{ background: BURST_COLORS[i % BURST_COLORS.length] }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.6, rotate: 0 }}
                animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 1.1, rotate: 180 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: "easeOut" }}
              />
            );
          })}
        </span>
      )}
    </AnimatePresence>
  );
}

/** Flashes `true` for a moment whenever `trigger` changes to a new value */
export function usePulse(ms = 800) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [on, ms]);
  return [on, () => setOn(true)] as const;
}

/* ---------------- Bottom sheet / dialog ---------------- */
export function Sheet({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={id}>
          <motion.div className="absolute inset-0 bg-[#373447]/30 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className={cn("relative flex max-h-[92dvh] w-full flex-col rounded-t-[28px] bg-cream shadow-lift sm:rounded-[28px]", wide ? "sm:max-w-2xl" : "sm:max-w-lg")}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line sm:hidden" />
            <div className="flex items-center justify-between gap-3 px-6 pt-4 pb-2">
              <h2 id={id} className="text-xl font-semibold">{title}</h2>
              <IconButton icon={X} label="Close" onClick={onClose} />
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-4">{children}</div>
            {footer && <div className="safe-bottom border-t border-line px-6 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmSheet({ open, onClose, onConfirm, title, message, confirmLabel = "Delete" }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; confirmLabel?: string }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Keep it</Button>
          <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
        </div>
      }
    >
      <p className="text-ink-soft">{message}</p>
    </Sheet>
  );
}

/* ---------------- Empty / loading ---------------- */
export function EmptyState({ art, title, message, action }: { art?: ReactNode; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[22px] border-2 border-dashed border-line px-6 py-10 text-center">
      {art}
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-ink-soft">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[22px] bg-lavender-soft", className)} />;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

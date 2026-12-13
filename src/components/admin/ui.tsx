"use client";
// Shared building blocks for the admin screens.
import { useEffect, useState, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Loader2 } from "lucide-react";
import { Search, X } from "react-feather";

/** Text input / select style. Pass full = false for inline filters. */
export const inputClass = (hasError = false, full = true) =>
  `${full ? "w-full" : "w-auto"} border ${
    hasError ? "border-red-500" : "border-border-light"
  } bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors focus:border-forest disabled:bg-offwhite disabled:text-body-muted`;

export const labelClass = "text-[11.5px] font-bold tracking-[.06em] text-ink/70 uppercase";

export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 bg-forest hover:bg-ink text-white font-bold text-sm px-5 py-2.5 transition-colors disabled:opacity-60 disabled:cursor-not-allowed",
  secondary:
    "inline-flex items-center justify-center gap-2 border border-border-light bg-white hover:border-ink text-ink font-bold text-sm px-4 py-2.5 transition-colors disabled:opacity-60",
  danger:
    "inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-4 py-2.5 transition-colors disabled:opacity-60",
  ghostDanger:
    "inline-flex items-center gap-1.5 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 text-xs font-bold px-3 py-2 transition-colors",
  small:
    "inline-flex items-center gap-1.5 border border-border-light bg-white hover:border-forest hover:text-forest text-ink text-xs font-bold px-3 py-2 transition-colors",
};

export function Field({
  label,
  error,
  hint,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
      {error ? (
        <span className="text-red-600 text-xs">{error}</span>
      ) : hint ? (
        <span className="text-body-muted text-xs">{hint}</span>
      ) : null}
    </label>
  );
}

const BADGE_TONES = {
  green: "bg-[#E4F4EB] text-[#126B43]",
  amber: "bg-[#FFF3D6] text-[#8A5A00]",
  red: "bg-[#FDE7E7] text-[#B42318]",
  gray: "bg-[#EEF0EE] text-[#48504b]",
  blue: "bg-[#E3EEFB] text-[#1C4F8A]",
};

export function Badge({ tone = "gray", children }: { tone?: keyof typeof BADGE_TONES; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11.5px] font-bold whitespace-nowrap ${BADGE_TONES[tone]}`}>
      {children}
    </span>
  );
}

export function PageLoader() {
  return (
    <div className="flex justify-center py-24">
      <Loader2 className="animate-spin text-forest h-8 w-8" />
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="bg-white border border-border-light py-16 px-6 text-center">
      <p className="text-[18px] font-extrabold text-ink mb-1">{title}</p>
      {text && <p className="text-body-muted text-sm mb-5">{text}</p>}
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "warn" | "danger";
}) {
  const accent = tone === "danger" ? "border-t-red-500" : tone === "warn" ? "border-t-amber-500" : "border-t-forest";
  return (
    <div className={`bg-white border border-border-light border-t-4 ${accent} p-5`}>
      <div className={labelClass}>{label}</div>
      <div className="text-[26px] font-black text-ink mt-1.5 leading-tight">{value}</div>
      {hint && <div className="text-body-muted text-xs mt-1">{hint}</div>}
    </div>
  );
}

/** Search box that reports its value after the user stops typing. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  delay = 300,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  delay?: number;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (text === value) return;
    const t = setTimeout(() => onChange(text), delay);
    return () => clearTimeout(t);
  }, [text, value, onChange, delay]);
  return (
    <div className="relative flex-1 min-w-[220px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-body-muted" />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass()} pl-9`}
      />
    </div>
  );
}

/** Accessible dialog with its own open state (never shared between rows). */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-ink/50 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          className={`fixed z-[90] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-32px)] ${
            wide ? "max-w-[720px]" : "max-w-[460px]"
          } max-h-[calc(100vh-48px)] overflow-y-auto bg-white border border-border-light shadow-2xl p-6 focus:outline-none`}
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <DialogPrimitive.Title className="text-[19px] font-black text-ink">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="text-body-muted text-sm mt-1">
                  {description}
                </DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close className="text-body-muted hover:text-ink" aria-label="Close">
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * A button that asks for confirmation before running an action. Each
 * instance owns its dialog state, so confirming always acts on this row.
 */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  className = buttonClass.ghostDanger,
  tone = "danger",
}: {
  label: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<unknown>;
  className?: string;
  tone?: "danger" | "primary";
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      <Modal open={open} onOpenChange={(o) => !busy && setOpen(o)} title={title} description={description}>
        <div className="flex justify-end gap-2 mt-2">
          <button type="button" className={buttonClass.secondary} disabled={busy} onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button
            type="button"
            className={tone === "danger" ? buttonClass.danger : buttonClass.primary}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                setOpen(false);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </Modal>
    </>
  );
}

/** On/off switch with a label and explanation. */
export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex items-start gap-3 text-left disabled:opacity-60"
    >
      <span
        className={`mt-0.5 relative inline-flex h-6 w-11 shrink-0 items-center transition-colors ${
          checked ? "bg-forest" : "bg-border-light"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 bg-white shadow transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </span>
      <span>
        <span className="block text-sm font-bold text-ink">{label}</span>
        {description && <span className="block text-xs text-body-muted mt-0.5">{description}</span>}
      </span>
    </button>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="bg-white border border-border-light p-6">
      <h2 className="text-[17px] font-black text-ink">{title}</h2>
      {description && <p className="text-body-muted text-sm mt-0.5">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Pagination({
  page,
  pages,
  total,
  onPage,
}: {
  page: number;
  pages: number;
  total: number;
  onPage: (page: number) => void;
}) {
  if (pages <= 1) return <p className="text-body-muted text-xs mt-3">{total} total</p>;
  return (
    <div className="flex items-center justify-between gap-3 mt-4 text-sm">
      <span className="text-body-muted">
        Page {page} of {pages} · {total} total
      </span>
      <div className="flex gap-2">
        <button className={buttonClass.secondary} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button className={buttonClass.secondary} disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

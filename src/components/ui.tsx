import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import {
  ArrowRight,
  CaretRight,
  LockKey,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";

/* ---------- Avatar ---------- */

const avatarTones = [
  "#1c3159",
  "#3986ff",
  "#1f9d8f",
  "#8a63d2",
  "#c96a28",
  "#33415c",
];

export function Avatar({
  initials,
  name,
  size = "md",
}: {
  initials: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const tone = avatarTones[hash % avatarTones.length];
  const className =
    size === "sm"
      ? "avatar avatar-sm"
      : size === "lg"
        ? "avatar avatar-lg"
        : size === "xl"
          ? "avatar avatar-xl"
          : "avatar";

  return (
    <span
      className={className}
      style={{ background: tone }}
      aria-hidden="true"
      title={name}
    >
      {initials}
    </span>
  );
}

/* ---------- Badge ---------- */

export type BadgeTone =
  | "neutral"
  | "good"
  | "warning"
  | "critical"
  | "blue"
  | "restricted";

export function Badge({
  tone = "neutral",
  children,
  dot = false,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span className={`badge badge-${tone}`}>
      {dot ? <span className="badge-dot" /> : null}
      {children}
    </span>
  );
}

export function statusTone(
  status: string,
): BadgeTone {
  switch (status) {
    case "Active":
    case "Approved":
    case "Published":
    case "Hired":
      return "good";
    case "On leave":
    case "Pending":
    case "In review":
    case "Screening":
      return "warning";
    case "Declined":
    case "Former":
    case "Cancelled":
      return "critical";
    case "On probation":
      return "blue";
    default:
      return "neutral";
  }
}

/* ---------- Section header ---------- */

export function SectionHead({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {action}
    </div>
  );
}

/* ---------- Search field ---------- */

export function SearchField({
  value,
  onChange,
  placeholder = "Search",
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <div className="searchbar">
      <MagnifyingGlass size={18} weight="regular" aria-hidden="true" />
      <input
        type="search"
        value={value}
        aria-label={label ?? placeholder}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type="button"
          className="input-affix"
          style={{ position: "static" }}
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      ) : null}
    </div>
  );
}

/* ---------- Filter chips ---------- */

export function FilterRow({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="filter-row" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="chip"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Sheet ---------- */

export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="sheet-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={panel}
      >
        <div className="sheet-handle" />
        <div className="row-between" style={{ marginBottom: "var(--space-200)" }}>
          <h2 className="section-title">{title}</h2>
          <button
            type="button"
            className="icon-btn"
            style={{ background: "var(--cloud)", color: "var(--ink-2)" }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Empty state ---------- */

export function EmptyState({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-mark" aria-hidden="true">
        <MagnifyingGlass size={24} />
      </span>
      <div>
        <p className="card-title">{title}</p>
        <p className="caption" style={{ marginTop: 4 }}>
          {detail}
        </p>
      </div>
      {action}
    </div>
  );
}

/* ---------- Restricted panel ---------- */

export function RestrictedPanel({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="locked">
      <span className="locked-mark" aria-hidden="true">
        <LockKey size={26} weight="fill" />
      </span>
      <div>
        <p className="section-title">{title}</p>
        <p className="body-sm ink-3" style={{ marginTop: 6 }}>
          {detail}
        </p>
      </div>
      {action}
    </div>
  );
}

/* ---------- Row link ---------- */

export function RowLink({
  children,
  onClick,
  to,
}: {
  children: ReactNode;
  onClick?: () => void;
  to?: string;
}) {
  const content = (
    <>
      <span className="grow truncate">{children}</span>
      <CaretRight size={16} className="ink-4" aria-hidden="true" />
    </>
  );

  if (to) {
    return (
      <a className="card-nav" href={to}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className="card-nav" onClick={onClick}>
      {content}
    </button>
  );
}

/* ---------- Detail item ---------- */

export function DetailItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="detail-item">
      <span className="detail-key">{label}</span>
      <span className="detail-val">{value}</span>
    </div>
  );
}

/* ---------- Inline action link ---------- */

export function ActionLink({
  children,
  onClick,
  to,
}: {
  children: ReactNode;
  onClick?: () => void;
  to?: string;
}) {
  if (to) {
    return (
      <a className="link" href={to} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        {children}
        <ArrowRight size={14} />
      </a>
    );
  }
  return (
    <button
      type="button"
      className="link"
      onClick={onClick}
      style={{
        display: "inline-flex",
        gap: 6,
        alignItems: "center",
        background: "none",
        border: 0,
        color: "var(--blue)",
        fontSize: "var(--text-sm)",
        fontWeight: 600,
        cursor: "pointer",
        padding: 0,
      }}
    >
      {children}
      <ArrowRight size={14} />
    </button>
  );
}

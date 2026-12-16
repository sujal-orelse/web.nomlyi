import type { ReactNode } from 'react';
import { CheckCircle2, Clock, AlertCircle, XCircle, Award } from 'lucide-react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const toneMap: Record<StatusTone, string> = {
  success: 'bg-[var(--accent-soft)] text-[var(--ink)] border-[var(--border-strong)]',
  warning: 'bg-[var(--surface)] text-[var(--ink)] border-[var(--border-strong)]',
  danger: 'bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/30',
  info: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30',
  neutral: 'bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border-hairline)]',
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const s = status.toLowerCase();
  let tone: StatusTone = 'neutral';
  let Icon = Clock;

  if (s === 'approved' || s === 'confirmed' || s === 'qualified' || s === 'active') {
    tone = 'success';
    Icon = CheckCircle2;
  } else if (s === 'pending' || s === 'waitlisted' || s === 'new' || s === 'contacted') {
    tone = 'warning';
    Icon = Clock;
  } else if (s === 'declined' || s === 'cancelled' || s === 'inactive') {
    tone = 'danger';
    Icon = XCircle;
  } else if (s === 'featured') {
    tone = 'info';
    Icon = Award;
  } else {
    Icon = AlertCircle;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-medium capitalize whitespace-nowrap ${toneMap[tone]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>{label || status}</span>
    </span>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] text-[var(--ink)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-[var(--surface)] ${className}`}
    />
  );
}

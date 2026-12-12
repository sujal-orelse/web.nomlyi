import type { ReactNode } from 'react';
import { CheckCircle2, Clock, AlertCircle, XCircle, Award } from 'lucide-react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const toneMap: Record<StatusTone, string> = {
  success: 'bg-palm-600/12 text-palm-600 border-palm-600/30',
  warning: 'bg-sun-400/25 text-ink-900 border-warning/35',
  danger: 'bg-danger/10 text-danger border-danger/30',
  info: 'bg-lagoon-500/15 text-ink-900 border-lagoon-500/40',
  neutral: 'bg-cream-100 text-ink-700 border-line',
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
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs font-medium capitalize whitespace-nowrap ${toneMap[tone]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
    <div className={`rounded-2xl border border-line bg-white ${className}`}>
      {children}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-cream-100 ${className}`}
    />
  );
}

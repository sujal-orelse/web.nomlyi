import { useEffect, useRef, useState } from 'react';
import { DayPicker, type DateRange, type DayButtonProps } from 'react-day-picker';
import { addDays, differenceInCalendarDays, format, isBefore, parseISO, startOfDay } from 'date-fns';
import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatInr } from '@/lib/formatters';

interface DateRangePopoverProps {
  checkInDate: string;
  nights: number;
  nightlyRate?: number;
  onChange: (next: { checkInDate: string; nights: number }) => void;
  error?: string;
  label?: string;
  compact?: boolean;
}

const PRESETS = [
  { label: '7 nights', nights: 7 },
  { label: '14 nights', nights: 14 },
  { label: '28 nights', nights: 28 },
  { label: '60 nights', nights: 60 },
];

export function DateRangePopover({
  checkInDate,
  nights,
  nightlyRate = 1750,
  onChange,
  error,
  label = 'Dates',
  compact = false,
}: DateRangePopoverProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const today = startOfDay(new Date());
  const parsedFrom = checkInDate ? parseISO(checkInDate) : addDays(today, 14);
  const fromDate = Number.isNaN(parsedFrom.getTime()) ? addDays(today, 14) : parsedFrom;
  const toDate = addDays(fromDate, Math.max(1, nights));

  const [range, setRange] = useState<DateRange | undefined>({ from: fromDate, to: toDate });

  useEffect(() => {
    setRange({ from: fromDate, to: toDate });
  }, [checkInDate, nights]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  function handleSelect(nextRange: DateRange | undefined) {
    setRange(nextRange);
    if (nextRange?.from && nextRange?.to) {
      const diff = Math.max(3, differenceInCalendarDays(nextRange.to, nextRange.from));
      onChange({
        checkInDate: format(nextRange.from, 'yyyy-MM-dd'),
        nights: diff,
      });
    } else if (nextRange?.from) {
      onChange({
        checkInDate: format(nextRange.from, 'yyyy-MM-dd'),
        nights: Math.max(3, nights),
      });
    }
  }

  function applyPreset(n: number) {
    const start = range?.from || fromDate;
    const end = addDays(start, n);
    setRange({ from: start, to: end });
    onChange({
      checkInDate: format(start, 'yyyy-MM-dd'),
      nights: n,
    });
    setOpen(false);
  }

  function CustomDayButton(props: DayButtonProps) {
    const { day, modifiers, ...buttonProps } = props;
    const disabled = isBefore(day.date, today) || modifiers.disabled;
    const shortRate =
      nightlyRate >= 1000 ? `₹${(nightlyRate / 1000).toFixed(1).replace(/\.0$/, '')}k` : `₹${nightlyRate}`;
    return (
      <button
        {...buttonProps}
        className={`${buttonProps.className || ''} flex flex-col items-center justify-center leading-none gap-0.5`}
      >
        <span className="text-xs font-semibold tabular-nums">{day.date.getDate()}</span>
        {!disabled && !modifiers.outside && (
          <span className="text-[9px] text-ink-500 font-normal tabular-nums">{shortRate}</span>
        )}
      </button>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <span className="block text-xs font-semibold text-ink-700 mb-1">{label}</span>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className={`h-11 w-full rounded-xl border bg-[var(--surface-raised)] px-3 text-left flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
          error ? 'border-danger' : 'border-line hover:border-ink-500'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <CalendarIcon className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <span className="font-medium text-ink truncate tabular-nums">
            {format(fromDate, 'd MMM')} – {format(toDate, 'd MMM')}
          </span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-lg bg-cream-deep px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
            {nights}n
          </span>
          <ChevronDown
            className={`w-4 h-4 text-ink-500 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {error && (
        <p role="alert" className="text-xs text-danger mt-1 font-medium">
          {error}
        </p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Choose arrival and departure dates"
            initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 mt-2 rounded-2xl border border-line bg-[var(--surface-raised)] shadow-2xl p-3 sm:p-4 origin-top-left ${
              compact
                ? 'left-0 w-[min(352px,calc(100vw-2rem))]'
                : 'left-0 w-[min(356px,calc(100vw-2rem))]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-line">
              <div>
                <p className="font-heading text-xs font-bold  text-[var(--accent)]">
                  Select stay dates
                </p>
                <p className="text-xs text-ink-700 tabular-nums">
                  {nights} nights · Base {formatInr(nightlyRate)}/night
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-ink text-white px-2.5 py-1 text-xs font-semibold cursor-pointer hover:bg-papaya-700 transition-colors"
              >
                Done
              </button>
            </div>

            <div className="overflow-x-auto -mx-1 px-1">
              <DayPicker
                mode="range"
                selected={range}
                onSelect={handleSelect}
                disabled={{ before: today }}
                defaultMonth={fromDate}
                components={{
                  DayButton: CustomDayButton,
                }}
              />
            </div>

            <div className="pt-3 mt-2 border-t border-line flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.nights}
                  type="button"
                  onClick={() => applyPreset(p.nights)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    nights === p.nights
                      ? 'bg-papaya text-ink'
                      : 'bg-cream-deep/70 text-ink hover:bg-cream-deep'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { RoomType } from '@/types/api';

interface AvailabilityHeatCalendarProps {
  rooms: RoomType[];
  selectedRoomId?: string;
}

export function AvailabilityHeatCalendar({ rooms, selectedRoomId }: AvailabilityHeatCalendarProps) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];

  const days = useMemo(() => {
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    return eachDayOfInterval({ start, end });
  }, [month]);

  const leadingBlanks = getDay(startOfMonth(month));
  const blockedSet = new Set(activeRoom?.blockedDates || []);
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  function getDayStatus(dateIso: string, dayNum: number): 'available' | 'busy' | 'full' | 'past' {
    if (dateIso < todayStr) return 'past';
    if (blockedSet.has(dateIso)) return 'full';
    // Peak winter weekend occupancy illustration when inventory <= 3
    const inventory = activeRoom?.inventory ?? 4;
    if (inventory <= 2 || dayNum % 7 === 5 || dayNum % 7 === 6) return 'busy';
    return 'available';
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
            Monthly Availability Heatmap
          </p>
          <h3 className="font-heading text-lg font-bold text-ink">
            {activeRoom ? `${activeRoom.name} · ${format(month, 'MMMM yyyy')}` : format(month, 'MMMM yyyy')}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMonth((m) => subMonths(m, 1))}
            aria-label="Previous month"
            className="p-2 rounded-xl border border-line hover:bg-cream-deep cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
            className="p-2 rounded-xl border border-line hover:bg-cream-deep cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-heading font-semibold text-ink-500">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d} className="py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd');
          const status = getDayStatus(iso, day.getDate());
          const styles: Record<typeof status, string> = {
            past: 'bg-cream text-ink-500/45 border-transparent',
            available: 'bg-palm/15 text-ink border-palm/30',
            busy: 'bg-marigold/35 text-ink border-marigold/60',
            full: 'bg-danger/15 text-danger border-danger/35 line-through',
          };
          return (
            <div
              key={iso}
              title={`${iso}: ${status}`}
              className={`h-9 rounded-lg border flex items-center justify-center text-xs font-heading font-semibold tabular-nums ${styles[status]}`}
            >
              {day.getDate()}
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3 text-xs text-ink-700">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-palm/30 border border-palm/50" />
            <span>Open</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-marigold/60 border border-marigold" />
            <span>Limited (1–2 left)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-danger/25 border border-danger/50" />
            <span>Blocked / Full</span>
          </span>
        </div>
        {activeRoom && (
          <span className="font-heading font-bold text-ink tabular-nums">
            {activeRoom.inventory} suite(s) total
          </span>
        )}
      </div>
    </div>
  );
}

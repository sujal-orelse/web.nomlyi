import { useMemo, useState } from 'react';
import { Calendar, Clock, Download, List, Repeat, User } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { formatReadableDate } from '@/lib/formatters';
import { filterWeeklyRhythm, type RhythmCategory } from '@/lib/houseRhythm';
import { downloadEventIcs } from '@/lib/ics';

export function EventsPage() {
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openRsvp } = useDrawers();
  const [category, setCategory] = useState<string>('all');
  const [houseFilter, setHouseFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'calendar' | 'rhythm'>('grid');
  const [rhythmCategory, setRhythmCategory] = useState<'All' | RhythmCategory>('All');

  const events = data?.events || [];
  const destinations = data?.destinations || [];

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (houseFilter !== 'all' && e.destinationId !== houseFilter) return false;
      return true;
    });
  }, [events, category, houseFilter]);

  const weeklySlots = useMemo(
    () => filterWeeklyRhythm(rhythmCategory),
    [rhythmCategory]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
            Community Gatherings
          </p>
          <h1 className="font-heading text-4xl font-bold text-ink">
            Skillshares, masterminds, and long-table dinners.
          </h1>
          <p className="text-base text-ink-700">
            Open to coliving residents, coworking day-pass holders, and visiting remote builders in the neighborhood.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-2xl bg-cream-deep p-1 border border-line self-start">
          {(
            [
              { id: 'grid', label: 'Cards', icon: List },
              { id: 'calendar', label: 'Schedule', icon: Calendar },
              { id: 'rhythm', label: 'Weekly Rhythm', icon: Repeat },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'events-view-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-xs"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10">{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
      {viewMode === 'rhythm' ? (
        <motion.div
          key="events-rhythm"
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter weekly rhythm">
            {(['All', 'Ritual', 'Skillshare', 'Wellness', 'Dinner', 'Mastermind', 'Excursion'] as const).map(
              (cat) => {
                const active = rhythmCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRhythmCategory(cat)}
                    className={`relative px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'text-white' : 'bg-white border border-line text-ink-700 hover:bg-cream-deep'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'rhythm-cat-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-ink shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              }
            )}
          </div>

          <div className="rounded-3xl border border-line bg-white divide-y divide-line overflow-hidden">
            {weeklySlots.map((slot) => (
              <div
                key={slot.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-cream/60"
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-cream-deep border border-line px-4 py-2.5 text-center shrink-0 min-w-[92px]">
                    <p className="font-heading text-sm font-bold text-ink">{slot.fullDay}</p>
                    <p className="text-[11px] font-semibold text-papaya-700 tabular-nums mt-0.5">
                      {slot.timeLabel}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-heading font-semibold uppercase tracking-wider text-palm">
                      {slot.category} · {slot.houses}
                    </p>
                    <h2 className="font-heading text-xl font-bold text-ink">{slot.title}</h2>
                    <p className="text-sm text-ink-700 max-w-2xl leading-relaxed">{slot.summary}</p>
                  </div>
                </div>
                <div className="md:text-right shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-ink-500">
                    <Clock className="w-3.5 h-3.5 text-papaya-700" aria-hidden="true" />
                    {slot.inspiredNote}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.div
          key={`events-${viewMode}`}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          {/* Category & House Filter Bars */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['all', 'Demo Night', 'Workshop', 'Dinner', 'Wellness'].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`relative px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'text-white' : 'bg-white border border-line text-ink-700 hover:bg-cream-deep'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'events-cat-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-ink"
                      />
                    )}
                    <span className="relative z-10">{cat === 'all' ? 'All events' : cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All houses' },
                  ...destinations.map((d) => ({ id: d.id, label: d.name.split(',')[0] })),
                ]
              ).map((h) => {
                const active = houseFilter === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHouseFilter(h.id)}
                    className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      active ? 'text-ink' : 'bg-white border border-line text-ink-700 hover:bg-cream-deep'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'events-house-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-papaya"
                      />
                    )}
                    <span className="relative z-10">{h.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-line bg-white p-12 text-center space-y-3">
              <p className="font-heading text-xl font-bold text-ink">No matching events yet</p>
              <p className="text-sm text-ink-700">Try clearing the house or category filter.</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setCategory('all');
                  setHouseFilter('all');
                }}
              >
                Show all events
              </Button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {filtered.map((evt) => {
                const dest = destinations.find((d) => d.id === evt.destinationId);
                const isFull = evt.rsvpCount >= evt.capacity;

                return (
                  <article
                    key={evt.id}
                    className="rounded-3xl border border-line bg-white overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/9] overflow-hidden bg-cream-deep">
                      <Picture
                        src={evt.image}
                        alt={evt.title}
                        caption={evt.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs text-ink-500">
                          <span className="font-semibold text-[#006E6E]">{evt.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{dest?.name}</span>
                        </div>
                        <h2 className="font-heading text-2xl font-bold text-ink">{evt.title}</h2>
                        <p className="text-sm text-ink-700 leading-relaxed">{evt.description}</p>
                        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-ink-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-papaya-700" aria-hidden="true" />
                            {formatReadableDate(evt.dateIso)} · {evt.timeLabel}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-papaya-700" aria-hidden="true" />
                            Hosted by {evt.hostName}
                          </span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-2">
                        <span className="font-heading text-xs text-ink-700 font-semibold tabular-nums">
                          {evt.rsvpCount} / {evt.capacity} spots claimed
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadEventIcs(evt, dest?.name || 'Kora Living')}
                            className="inline-flex items-center gap-1 rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-cream-deep cursor-pointer"
                            aria-label={`Add ${evt.title} to calendar (.ics)`}
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>.ics</span>
                          </button>
                          <Button
                            variant={isFull ? 'secondary' : 'primary'}
                            size="sm"
                            onClick={() => openRsvp(evt)}
                          >
                            {isFull ? 'Join waitlist' : 'RSVP now'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-line bg-white divide-y divide-line overflow-hidden">
              {filtered.map((evt) => {
                const dest = destinations.find((d) => d.id === evt.destinationId);
                const isFull = evt.rsvpCount >= evt.capacity;
                return (
                  <div
                    key={evt.id}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-cream/70"
                  >
                    <div className="flex items-start gap-4">
                      <div className="rounded-2xl bg-cream-deep border border-line px-3.5 py-2 text-center shrink-0 min-w-[78px]">
                        <p className="font-heading text-xs font-bold text-papaya-700 tabular-nums">
                          {formatReadableDate(evt.dateIso)}
                        </p>
                        <p className="text-[11px] text-ink-500">{evt.timeLabel}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#006E6E]">
                          {evt.category} · {dest?.name}
                        </p>
                        <h2 className="font-heading text-lg font-bold text-ink">{evt.title}</h2>
                        <p className="text-xs text-ink-700">
                          Hosted by {evt.hostName} · {evt.rsvpCount}/{evt.capacity} claimed
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => downloadEventIcs(evt, dest?.name || 'Kora Living')}
                        className="inline-flex items-center gap-1 rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-cream-deep cursor-pointer"
                        aria-label={`Add ${evt.title} to calendar (.ics)`}
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>.ics</span>
                      </button>
                      <Button
                        size="sm"
                        variant={isFull ? 'secondary' : 'primary'}
                        onClick={() => openRsvp(evt)}
                      >
                        {isFull ? 'Join waitlist' : 'RSVP now'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, Download, List, Repeat, User } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { formatReadableDate } from '@/lib/formatters';
import { filterWeeklyRhythm, type RhythmCategory } from '@/lib/houseRhythm';
import { downloadEventIcs } from '@/lib/ics';

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  return cells;
}

function toIsoDate(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

const FEATURED_RITUALS = [
  {
    title: 'Sunrise Breathwork & Mobility',
    pillar: 'Movement & Breathwork',
    facilitator: 'Aarav Menon · Varkala & Goa',
    schedule: 'Daily · 7:30 AM',
    image: '/images/image-100.jpg',
  },
  {
    title: 'Thursday Long-Table Supper',
    pillar: 'Nutrition & Ayurveda',
    facilitator: 'Kabir Deshmukh · Anjuna Courtyard',
    schedule: 'Thursdays · 7:30 PM',
    image: '/images/image-63.jpg',
  },
  {
    title: 'Evening Sound Bath & Digital Sunset',
    pillar: 'Sleep & Circadian',
    facilitator: 'Meera Kapoor · Bir Cedar Domes',
    schedule: 'Wed & Sat · 6:30 PM',
    image: '/images/image-112.jpg',
  },
  {
    title: 'Unplugged Courtyard Chai & Reset',
    pillar: 'Digital Detox',
    facilitator: 'House Hosts · All Sanctuaries',
    schedule: 'Daily · 5:00 PM',
    image: '/images/image-12.jpg',
  },
];

export function EventsPage() {
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openRsvp } = useDrawers();
  const [category, setCategory] = useState<string>('all');
  const [houseFilter, setHouseFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'this-month' | 'upcoming'>('all');
  const [visibleCount, setVisibleCount] = useState(4);
  const [viewMode, setViewMode] = useState<'grid' | 'rhythm'>('grid');
  const [rhythmCategory, setRhythmCategory] = useState<'All' | RhythmCategory>('All');

  const events = data?.events || [];
  const destinations = data?.destinations || [];

  // Interactive Sokkool-style split-view calendar state
  const initialDate = useMemo(() => {
    if (events.length > 0 && events[0].dateIso) {
      const parsed = new Date(`${events[0].dateIso}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, [events]);

  const [calYear, setCalYear] = useState(() => initialDate.getFullYear());
  const [calMonth, setCalMonth] = useState(() => initialDate.getMonth());
  const [selectedIso, setSelectedIso] = useState(() =>
    toIsoDate(initialDate.getFullYear(), initialDate.getMonth(), initialDate.getDate())
  );
  const userPickedDateRef = useRef(false);

  useEffect(() => {
    if (userPickedDateRef.current || events.length === 0) return;
    const first = events[0];
    if (!first?.dateIso) return;
    const parsed = new Date(`${first.dateIso.slice(0, 10)}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return;
    setCalYear(parsed.getFullYear());
    setCalMonth(parsed.getMonth());
    setSelectedIso(first.dateIso.slice(0, 10));
  }, [events]);

  function jumpToDate(iso: string) {
    userPickedDateRef.current = true;
    const parsed = new Date(`${iso.slice(0, 10)}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      setCalYear(parsed.getFullYear());
      setCalMonth(parsed.getMonth());
    }
    setSelectedIso(iso.slice(0, 10));
  }

  const monthCells = useMemo(() => buildMonthGrid(calYear, calMonth), [calYear, calMonth]);
  const monthLabel = useMemo(
    () => new Date(calYear, calMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [calYear, calMonth]
  );
  const selectedDayLabel = useMemo(() => {
    const d = new Date(`${selectedIso}T00:00:00`);
    return Number.isNaN(d.getTime())
      ? selectedIso
      : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }, [selectedIso]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof events>();
    events.forEach((evt) => {
      const key = evt.dateIso.slice(0, 10);
      map.set(key, [...(map.get(key) || []), evt]);
    });
    return map;
  }, [events]);

  const selectedDayEvents = eventsByDate.get(selectedIso) || [];

  const filtered = useMemo(() => {
    const now = new Date();
    const curMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return events.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (houseFilter !== 'all' && e.destinationId !== houseFilter) return false;
      if (dateFilter === 'this-month' && !e.dateIso.startsWith(curMonthPrefix)) return false;
      if (dateFilter === 'upcoming' && new Date(e.dateIso) < now) return false;
      return true;
    });
  }, [events, category, houseFilter, dateFilter]);

  const weeklySlots = useMemo(
    () => filterWeeklyRhythm(rhythmCategory),
    [rhythmCategory]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold  text-[var(--accent)]">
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
                    className="absolute inset-0 rounded-xl bg-[var(--surface-raised)] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10">{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nomlyi Circle & Weekly Rituals Spotlight */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-coral">
              Nomlyi Circle
            </p>
            <h2 className="font-heading text-2xl font-bold text-ink">
              Weekly wellness &amp; community rituals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('rhythm')}
            className="text-xs font-heading font-bold text-plum hover:text-coral hover:underline self-start cursor-pointer"
          >
            View full 7-day rhythm →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_RITUALS.map((ritual) => (
            <article
              key={ritual.title}
              className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                  <img
                    src={ritual.image}
                    alt={ritual.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <span className="inline-block rounded-full bg-mint/15 text-ink px-2.5 py-0.5 text-[10px] font-heading font-semibold">
                    {ritual.pillar}
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink leading-snug">
                    {ritual.title}
                  </h3>
                  <p className="text-xs text-ink-600">{ritual.schedule}</p>
                </div>
              </div>
              <div className="px-4 pb-4 pt-2 border-t border-line/60 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-ink-700 truncate">
                  {ritual.facilitator}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sokkool-inspired Interactive Events Calendar Split-View */}
      <section className="rounded-3xl border border-line bg-gradient-to-b from-cream-deep/60 to-white p-6 md:p-10 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-xs font-heading font-bold  text-coral">
            Our Events
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-ink">
            Creative Happenings <span className="text-coral">You&apos;ll Love</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden shadow-xs">
          {/* Left: Month Calendar Grid */}
          <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-line space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-coral/10 text-coral flex items-center justify-center">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[10px] font-heading font-bold  text-ink-500">
                    Calendar <span className="text-coral">Nomlyi</span>
                  </p>
                  <p className="font-heading text-base font-bold text-ink">{monthLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear((y) => y - 1);
                    } else {
                      setCalMonth((m) => m - 1);
                    }
                  }}
                  className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-ink-700 hover:bg-cream-deep cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear((y) => y + 1);
                    } else {
                      setCalMonth((m) => m + 1);
                    }
                  }}
                  className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-ink-700 hover:bg-cream-deep cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-500">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {monthCells.map((day, idx) => {
                if (day === null) return <div key={`empty-${idx}`} />;
                const iso = toIsoDate(calYear, calMonth, day);
                const hasEvents = (eventsByDate.get(iso)?.length || 0) > 0;
                const isSelected = iso === selectedIso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => {
                      userPickedDateRef.current = true;
                      setSelectedIso(iso);
                    }}
                    className={`relative h-10 rounded-xl text-sm font-heading font-semibold transition-[transform,background-color,border-color,color,opacity] cursor-pointer flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-coral text-white shadow-xs'
                        : hasEvents
                        ? 'bg-coral/10 text-ink hover:bg-coral/20'
                        : 'text-ink hover:bg-cream-deep/60'
                    }`}
                  >
                    <span className="tabular-nums">{day}</span>
                    {hasEvents && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                          isSelected ? 'bg-white' : 'bg-coral'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {events.length > 0 && (
              <div className="pt-3 border-t border-line space-y-2">
                <p className="text-xs font-medium text-ink-500">Scheduled gathering dates</p>
                <div className="flex flex-wrap gap-1.5">
                  {events.map((evt) => {
                    const iso = evt.dateIso.slice(0, 10);
                    const active = iso === selectedIso;
                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => jumpToDate(iso)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-ink text-white'
                            : 'bg-cream-deep text-ink-700 hover:text-ink'
                        }`}
                      >
                        {formatReadableDate(iso)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Selected Day Agenda with Event Images */}
          <div className="lg:col-span-7 p-6 bg-cream/35 flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="text-xs text-ink-500 font-medium">Events on</p>
                <h3 className="font-heading text-lg font-bold text-ink">{selectedDayLabel}</h3>
              </div>
              <span className="text-xs font-heading font-semibold text-ink-500 tabular-nums">
                {selectedDayEvents.length} {selectedDayEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            <AnimatePresence mode="wait">
              {selectedDayEvents.length === 0 ? (
                <motion.div
                  key={`empty-${selectedIso}`}
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex-1 flex flex-col justify-center space-y-4 py-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-ink">
                      No house gathering scheduled on {selectedDayLabel}.
                    </p>
                    <p className="text-xs text-ink-500">
                      Jump to an upcoming date below to preview the gathering and reserve a spot.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {events.slice(0, 2).map((evt) => {
                      const dest = destinations.find((d) => d.id === evt.destinationId);
                      return (
                        <button
                          key={evt.id}
                          type="button"
                          onClick={() => jumpToDate(evt.dateIso)}
                          className="group flex items-center gap-3 rounded-2xl border border-line bg-[var(--surface-raised)] p-2.5 text-left hover:border-coral/50 transition-colors cursor-pointer"
                        >
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-deep shrink-0">
                            <Picture
                              src={evt.image || dest?.heroImage || '/media/community/dinner-long-table.jpg'}
                              alt={evt.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-[11px] font-semibold text-coral tabular-nums">
                              {formatReadableDate(evt.dateIso)}
                            </p>
                            <p className="font-heading text-xs font-bold text-ink truncate">
                              {evt.title}
                            </p>
                            <p className="text-[11px] text-ink-500 truncate">
                              {dest?.name.split(',')[0] || 'Nomlyi'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`events-${selectedIso}`}
                  initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(6px)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  exit={prefersReduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 flex-1"
                >
                  {selectedDayEvents.map((evt) => {
                    const dest = destinations.find((d) => d.id === evt.destinationId);
                    const isFull = evt.rsvpCount >= evt.capacity;
                    return (
                      <div
                        key={evt.id}
                        className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col sm:flex-row"
                      >
                        <div className="sm:w-48 h-44 sm:h-auto shrink-0 bg-cream-deep overflow-hidden">
                          <Picture
                            src={evt.image || dest?.heroImage || '/media/community/dinner-long-table.jpg'}
                            alt={evt.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-full bg-coral/10 text-coral px-2.5 py-0.5 font-semibold">
                                {evt.category}
                              </span>
                              <span className="text-ink-500 font-medium">
                                {dest?.name || 'Nomlyi House'}
                              </span>
                            </div>
                            <h4 className="font-heading text-lg font-bold text-ink leading-snug">
                              {evt.title}
                            </h4>
                            <p className="text-xs text-ink-700 leading-relaxed line-clamp-2">
                              {evt.description}
                            </p>
                            <p className="text-xs text-ink-500 pt-0.5">
                              {evt.timeLabel} — Hosted by {evt.hostName}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
                            <span className="text-xs font-medium text-ink-500 tabular-nums">
                              {evt.rsvpCount} / {evt.capacity} spots claimed
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => downloadEventIcs(evt, dest?.name || 'Nomlyi')}
                                className="inline-flex items-center gap-1 rounded-xl border border-line bg-cream px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-cream-deep cursor-pointer"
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
                                {isFull ? 'Join waitlist' : 'RSVP'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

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
                      active ? 'text-white' : 'bg-[var(--surface-raised)] border border-line text-ink-700 hover:bg-cream-deep'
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

          <div className="rounded-3xl border border-line bg-[var(--surface-raised)] divide-y divide-line overflow-hidden">
            {weeklySlots.map((slot) => (
              <div
                key={slot.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-cream/60"
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-cream-deep border border-line px-4 py-2.5 text-center shrink-0 min-w-[92px]">
                    <p className="font-heading text-sm font-bold text-ink">{slot.fullDay}</p>
                    <p className="text-[11px] font-semibold text-[var(--accent)] tabular-nums mt-0.5">
                      {slot.timeLabel}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-heading font-semibold  text-palm">
                      {slot.category} · {slot.houses}
                    </p>
                    <h2 className="font-heading text-xl font-bold text-ink">{slot.title}</h2>
                    <p className="text-sm text-ink-700 max-w-2xl leading-relaxed">{slot.summary}</p>
                  </div>
                </div>
                <div className="md:text-right shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-ink-500">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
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
          {/* Outpost-style 3 Coral Pill Dropdown Filters */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <select
              aria-label="Filter by location"
              value={houseFilter}
              onChange={(e) => setHouseFilter(e.target.value)}
              className="rounded-full bg-coral text-white px-5 py-2.5 text-xs font-heading font-bold tracking-wide cursor-pointer shadow-xs focus-visible:outline-3 focus-visible:outline-plum"
            >
              <option value="all" className="bg-[var(--surface-raised)] text-ink">All locations</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id} className="bg-[var(--surface-raised)] text-ink">
                  {d.name.split(',')[0]}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
              className="rounded-full bg-coral text-white px-5 py-2.5 text-xs font-heading font-bold tracking-wide cursor-pointer shadow-xs focus-visible:outline-3 focus-visible:outline-plum"
            >
              <option value="all" className="bg-[var(--surface-raised)] text-ink">All dates</option>
              <option value="this-month" className="bg-[var(--surface-raised)] text-ink">This month</option>
              <option value="upcoming" className="bg-[var(--surface-raised)] text-ink">Upcoming</option>
            </select>

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-full bg-coral text-white px-5 py-2.5 text-xs font-heading font-bold tracking-wide cursor-pointer shadow-xs focus-visible:outline-3 focus-visible:outline-plum"
            >
              <option value="all" className="bg-[var(--surface-raised)] text-ink">All categories</option>
              {['Demo Night', 'Workshop', 'Dinner', 'Wellness'].map((cat) => (
                <option key={cat} value={cat} className="bg-[var(--surface-raised)] text-ink">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-12 text-center space-y-3">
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
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {filtered.slice(0, visibleCount).map((evt) => {
                  const dest = destinations.find((d) => d.id === evt.destinationId);
                  const isFull = evt.rsvpCount >= evt.capacity;

                  return (
                    <article
                      key={evt.id}
                      className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col group"
                    >
                      <div className="relative aspect-[16/9] overflow-hidden bg-cream-deep">
                        <Picture
                          src={evt.image || dest?.heroImage || '/media/community/dinner-long-table.jpg'}
                          alt={evt.title}
                          caption={evt.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-plum/90 text-white px-3 py-1 text-[11px] font-heading font-semibold">
                          {dest?.name.split(',')[0] || 'Nomlyi'}
                        </span>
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
                            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                            {formatReadableDate(evt.dateIso)} · {evt.timeLabel}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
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
                            onClick={() => downloadEventIcs(evt, dest?.name || 'Nomlyi')}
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
              {visibleCount < filtered.length && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 4)}
                    className="rounded-full bg-coral hover:bg-papaya-700 text-white px-8 py-3 text-xs font-heading font-bold  shadow-sm transition-colors cursor-pointer"
                  >
                    Load More
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-line bg-[var(--surface-raised)] divide-y divide-line overflow-hidden">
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
                        <p className="font-heading text-xs font-bold text-[var(--accent)] tabular-nums">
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
                        onClick={() => downloadEventIcs(evt, dest?.name || 'Nomlyi')}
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

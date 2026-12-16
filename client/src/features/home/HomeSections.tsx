import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Wifi,
  Sun as SunIcon,
  Coffee,
  Moon,
  Check,
  X as XIcon,
  Calendar,
  Users,
  Compass,
  ChevronDown,
  Download,
  Home as HomeIcon,
} from 'lucide-react';
import {
  ArchMaskFrame,
  Blob,
  IconTile,
  Leaf,
  Marquee,
  Monstera,
  Palm,
  PatternFan,
  RouteLine,
  Sun,
} from '@/graphics';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { HousePhotoScrubber } from '@/components/ui/HousePhotoScrubber';
import { Skeleton } from '@/components/ui/StatusAndCard';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { calculateLongStaySavings } from '@/lib/stayCalculator';
import {
  WEEKLY_HOUSE_RHYTHM,
  calculateColivePlusValue,
  calculateRateMatrixRow,
  getHouseCuratorGuide,
  type RhythmDayId,
  type StayPlanMode,
} from '@/lib/houseRhythm';
import { downloadEventIcs } from '@/lib/ics';
import { formatInr, formatReadableDate } from '@/lib/formatters';
import { getHouseTheme, SITE_CONFIG } from '@/config/site';
import type {
  CommunityEvent,
  Destination,
  JournalPost,
  MemberStory,
  RoomType,
  SiteSettings,
} from '@/types/api';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const MISSION_TEXT =
  'We build quiet architectural homes across India’s coast and mountains so remote teams and independent builders never trade fiber speed or rest for a great place to live.';

/* -------------------------------------------------------------------------- */
/* Honest Operational Strip & Word-by-Word Scrubbing Mission Statement        */
/* -------------------------------------------------------------------------- */
export function OperationalStrip({ settings }: { settings?: SiteSettings }) {
  const words = MISSION_TEXT.split(' ');
  const pillars = [
    {
      value: settings?.trustStats.totalStaysLabel || '3 restored houses',
      label: 'Anjuna · Bir · Varkala open year round',
    },
    {
      value: settings?.trustStats.ratingLabel || '250–300 Mbps',
      label: 'Dual-ISP fiber with automatic generator failover',
    },
    {
      value: settings?.trustStats.returnRateLabel || '24/7 acoustic studios',
      label: 'Dedicated oak desks isolated from social patios',
    },
    {
      value: settings?.trustStats.monthlyEventsLabel || 'Weekly shared table',
      label: 'Thursday courtyard dinners & resident lightning demos',
    },
  ];

  return (
    <section className="border-b border-line bg-[var(--surface-raised)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p) => (
            <div key={p.value}>
              <p className="font-heading text-xl sm:text-2xl font-bold text-ink tabular-nums">
                {p.value}
              </p>
              <p className="text-xs text-ink-700 mt-1">{p.label}</p>
            </div>
          ))}
        </div>

        <div className="mission-scrub-wrap pt-8 border-t border-line max-w-4xl">
          <p className="font-heading text-2xl sm:text-3xl lg:text-4xl font-semibold leading-[1.3] text-ink">
            {words.map((word, idx) => (
              <span key={`${word}-${idx}`} className="mission-word inline-block mr-2">
                {word}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* How It Works + (01) (02) (03) Pillars on Full-Bleed Marigold Band          */
/* -------------------------------------------------------------------------- */
export function PillarsBandSection() {
  const prefersReduced = useReducedMotion();
  const steps = [
    { num: '01', title: 'Choose a house or trail', copy: 'Pick coast, mountains, or chain all three in one pass.' },
    { num: '02', title: 'Request dates without upfront lock-in', copy: 'Host verifies room availability within 24 hours.' },
    { num: '03', title: 'Arrive & plug into dual fiber', copy: 'Step straight into your sunlit room and acoustic desk.' },
  ];

  const pillars = [
    {
      num: '(01)',
      tone: 'papaya' as const,
      icon: HomeIcon,
      title: 'Live unhurried',
      copy: 'Lime-plaster suites, cedar ridge rooms, and shared chef kitchens without broker fees or 11-month lock-ins.',
    },
    {
      num: '(02)',
      tone: 'indigo' as const,
      icon: Wifi,
      title: 'Work in silence',
      copy: 'Acoustic-baffled halls isolated from social courtyards, enclosed phone pods, monitor rentals, and redundant power.',
    },
    {
      num: '(03)',
      tone: 'palm' as const,
      icon: Users,
      title: 'Belong naturally',
      copy: 'Long-stay minimums mean real continuity: Thursday courtyard dinners, coastal swims, and weekend trail walks.',
    },
  ];

  return (
    <>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-line">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.num} className="flex items-start gap-4">
              <span className="font-heading text-sm font-bold text-[var(--accent)] bg-cream-deep px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                {s.num}
              </span>
              <div>
                <h2 className="font-heading text-base font-bold text-ink">{s.title}</h2>
                <p className="text-xs text-ink-700 mt-1">{s.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[var(--surface)] text-[var(--ink)] border-b border-line">
        <PatternFan className="absolute inset-0 opacity-75" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 space-y-10">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-bold  text-ink/80">
              Three House Standards
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
              One roof, three bright rhythms.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {pillars.map((p, idx) => (
              <motion.div
                key={p.num}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: prefersReduced ? 0 : 0.4, delay: prefersReduced ? 0 : idx * 0.08 }}
                className="rounded-3xl bg-cream border border-ink/10 p-7 space-y-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-[transform,background-color,border-color,color,opacity] duration-300"
              >
                <div className="flex items-center justify-between">
                  <IconTile icon={p.icon} tone={p.tone} />
                  <span className="font-heading text-sm font-bold text-ink-500 tabular-nums">
                    {p.num}
                  </span>
                </div>
                <h3 className="font-heading text-xl font-bold text-ink">{p.title}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{p.copy}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Destinations: ArchMaskFrame + Coordinates + Scarcity + Card Tilt           */
/* -------------------------------------------------------------------------- */
type FilterTag = 'All' | 'Beach' | 'Mountains' | 'City' | 'Work-ready';

export function DestinationsCarouselSection({
  destinations,
  rooms,
  loading,
}: {
  destinations: Destination[];
  rooms: RoomType[];
  loading: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<FilterTag>('All');
  const trackRef = useRef<HTMLDivElement | null>(null);

  const visible = useMemo(() => {
    if (filter === 'All') return destinations;
    return destinations.filter((d) => d.tags?.includes(filter));
  }, [destinations, filter]);

  function scrollTrack(dir: -1 | 1) {
    trackRef.current?.scrollBy({ left: dir * 380, behavior: 'smooth' });
  }

  function handleTiltMove(e: React.MouseEvent<HTMLAnchorElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (((e.clientY - rect.top) / rect.height) - 0.5) * -5;
    const ry = (((e.clientX - rect.left) / rect.width) - 0.5) * 5;
    e.currentTarget.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  }

  function handleTiltLeave(e: React.MouseEvent<HTMLAnchorElement>) {
    e.currentTarget.style.transform = '';
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
        <div>
          <p className="text-xs font-semibold  text-[var(--accent)] mb-2">
            Destinations
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Houses shaped by sun, cedar, and sea breeze.
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll destinations left"
              className="w-10 h-10 rounded-xl border border-line bg-[var(--surface-raised)] flex items-center justify-center text-ink hover:bg-cream-deep cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll destinations right"
              className="w-10 h-10 rounded-xl border border-line bg-[var(--surface-raised)] flex items-center justify-center text-ink hover:bg-cream-deep cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <Link
            to="/destinations"
            className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-[var(--accent)] whitespace-nowrap"
          >
            <span>Map & all houses</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Filter Chips + RouteLine graphic */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Beach', 'Mountains', 'City', 'Work-ready'] as FilterTag[]).map((tag) => {
            const active = filter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setFilter(tag)}
                className={`relative rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-[var(--surface-raised)] text-ink-700 border border-line hover:bg-cream-deep'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'home-dest-filter-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-ink"
                  />
                )}
                <span className="relative z-10">{tag}</span>
              </button>
            );
          })}
        </div>
        <RouteLine className="hidden md:block w-52 h-8" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-[4/5] w-full" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-10 text-center space-y-3">
          <p className="font-heading text-lg font-semibold text-ink">
            No {filter} house open right now
          </p>
          <p className="text-sm text-ink-700">
            Browse our open coastal and Himalayan houses in Goa, Bir, and Varkala.
          </p>
          <Button variant="secondary" size="sm" onClick={() => setFilter('All')}>
            Show all open houses
          </Button>
        </div>
      ) : (
        <div
          ref={trackRef}
          data-cursor="Drag"
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-3 -mx-1 px-1"
        >
          {visible.map((dest) => {
            const theme = getHouseTheme(dest.slug);
            const curator = getHouseCuratorGuide(dest.slug);
            const houseRooms = rooms.filter((r) => r.destinationId === dest.id);
            const openUnits = houseRooms.reduce((sum, r) => sum + Math.max(0, r.inventory), 0);
            const biome = dest.slug.includes('bir')
              ? 'himachal'
              : dest.slug.includes('varkala')
                ? 'kerala'
                : 'goa';

            return (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                data-cursor="View"
                onMouseMove={handleTiltMove}
                onMouseLeave={handleTiltLeave}
                className="group relative snap-start shrink-0 w-[85%] sm:w-[46%] lg:w-[31.8%] block rounded-3xl transition-transform duration-150 focus-visible:outline-3 focus-visible:outline-lagoon"
              >
                <ArchMaskFrame className="aspect-[4/5] border border-line bg-cream-deep">
                  <HousePhotoScrubber
                    images={[dest.heroImage, ...(dest.gallery || []), ...houseRooms.map((r) => r.image)]}
                    alt={dest.name}
                    biome={biome}
                    captions={[
                      `${dest.name} — Courtyard & house`,
                      `${dest.name} — Workroom & desks`,
                      `${dest.name} — Private suite`,
                      `${dest.name} — Local surroundings`,
                    ]}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent z-10"
                  />

                  {/* Honest scarcity readout computed from inventory */}
                  <span
                    className="pointer-events-none absolute top-7 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-ink/85 backdrop-blur-sm border border-white/20 px-3 py-1 text-[11px] font-heading font-semibold text-white whitespace-nowrap tabular-nums"
                  >
                    {openUnits} suites listed · Season open
                  </span>

                  <div className="pointer-events-none absolute bottom-0 inset-x-0 z-20 p-6 text-white flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-heading font-semibold  text-marigold mb-1 tabular-nums">
                        {theme.coords}
                      </p>
                      <h3 className="font-heading text-2xl font-bold">{dest.name}</h3>
                      <p className="text-xs text-white/80 tabular-nums mt-0.5">
                        {dest.region} · {dest.wifiMbps} Mbps fiber
                      </p>
                    </div>
                    <span
                      className="text-xs font-heading font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap shrink-0"
                      style={{ backgroundColor: theme.accent, color: theme.accentText }}
                    >
                      Explore
                    </span>
                  </div>
                </ArchMaskFrame>

                <div className="mt-3 px-1 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <p className="text-ink-700 line-clamp-1">{dest.tagline}</p>
                    <span className="font-heading text-xs text-ink font-bold whitespace-nowrap ml-3 tabular-nums">
                      From {formatInr(dest.nightlyFromInr || Math.round(dest.monthlyFromInr / 28))}/n
                    </span>
                  </div>
                  <p className="text-xs text-ink-500 line-clamp-1">
                    Curator: {curator.hostName} · {curator.bestFor}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* A Day at Nomlyi: Scroll Sky Shift + Arcing Sun + Crossfading Scenes          */
/* -------------------------------------------------------------------------- */
const DAY_TABS = [
  {
    id: 'morning',
    label: 'Morning',
    icon: SunIcon,
    time: '07:00 – 09:30',
    biome: 'goa' as const,
    title: 'Coffee on the verandah before the first standup.',
    copy: 'Swim at Anjuna cove or walk the Bir pine ridge before pouring single-estate filter coffee with housemates.',
    image: '/media/goa/beach-morning.jpg',
  },
  {
    id: 'work',
    label: 'Work',
    icon: Coffee,
    time: '10:00 – 18:00',
    biome: 'work' as const,
    title: 'Acoustic quiet across dual-ISP fiber desks.',
    copy: 'Sound-isolated focus halls, ergonomic seating, external 27-inch monitors, and private phone pods keep sprints uninterrupted.',
    image: '/media/work/ergonomic-desks.jpg',
  },
  {
    id: 'evening',
    label: 'Evening',
    icon: Moon,
    time: '19:30 – 22:00',
    biome: 'community' as const,
    title: 'Long-table dinners, demo nights, and open skies.',
    copy: 'Laptops close at seven. Thursdays bring family-style regional suppers, acoustic evenings, and lightning-talk demos.',
    image: '/media/community/dinner-long-table.jpg',
  },
] as const;

export function DayInTheLifeSection() {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<'morning' | 'work' | 'evening'>('morning');
  const [activeDay, setActiveDay] = useState<RhythmDayId>('mon');

  const current = DAY_TABS.find((t) => t.id === activeId) || DAY_TABS[0];
  const currentDay =
    WEEKLY_HOUSE_RHYTHM.find((d) => d.id === activeDay) || WEEKLY_HOUSE_RHYTHM[0];

  return (
    <section className="day-nomlyi-band relative overflow-hidden border-y border-line bg-cream transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 space-y-14">
        <div>
          <div className="flex items-start justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold  text-[var(--accent)]">
                A day & week at Nomlyi
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
                Built around the rhythm of real deep work.
              </h2>
            </div>
            <Sun className="day-sun-arc hidden sm:block w-16 h-16 shrink-0" />
          </div>

          {/* Desktop interactive tabs + crossfading scene */}
          <div className="hidden md:grid grid-cols-12 gap-10 items-center">
            <div className="col-span-5 space-y-5">
              <div role="tablist" aria-label="Daily schedule" className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[var(--surface-raised)]/80 p-1.5 border border-line">
                {DAY_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.id === activeId;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveId(tab.id)}
                      className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-heading font-semibold transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-ink-700 hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : 'day-tab-active'}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-indigo-night shadow-xs"
                        />
                      )}
                      <Icon className="relative z-10 w-4 h-4" aria-hidden="true" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 shadow-sm overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    <p className="font-heading text-xs font-bold  text-[var(--accent)] tabular-nums">
                      {current.time}
                    </p>
                    <h3 className="font-heading text-xl font-bold text-ink">{current.title}</h3>
                    <p className="text-sm text-ink-700 leading-relaxed">{current.copy}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="col-span-7">
              <div className="aspect-[16/10] rounded-3xl overflow-hidden border border-line bg-cream-deep shadow-lg relative">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={prefersReduced ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0, scale: 0.99 }}
                    transition={{ duration: prefersReduced ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full"
                  >
                    <Picture
                      src={current.image}
                      alt={current.title}
                      biome={current.biome}
                      caption={`${current.label} · ${current.time}`}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Mobile stacked timeline cards (clean scroll without pin lock) */}
          <div className="md:hidden space-y-5">
            {DAY_TABS.map((tab) => (
              <div key={tab.id} className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden">
                <div className="aspect-[16/10] overflow-hidden">
                  <Picture
                    src={tab.image}
                    alt={tab.title}
                    biome={tab.biome}
                    caption={tab.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs font-bold  text-[var(--accent)] tabular-nums">
                    {tab.label} · {tab.time}
                  </p>
                  <h3 className="font-heading text-lg font-bold text-ink">{tab.title}</h3>
                  <p className="text-xs text-ink-700 leading-relaxed">{tab.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Standing Weekly House Rhythm (Mon–Sun cadence: Skillshares, Masterminds, Wellness & Dinners) */}
        <div className="pt-10 border-t border-line space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold  text-[var(--accent)]">
                Standing House Cadence
              </p>
              <h3 className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1">
                Weekly rituals across every house.
              </h3>
            </div>
            <Link
              to="/events"
              className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-[var(--accent)] whitespace-nowrap"
            >
              <span>Browse full house calendar</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            role="tablist"
            aria-label="Weekly house rhythm by day"
            className="flex sm:grid sm:grid-cols-7 gap-2 overflow-x-auto pb-1 snap-x"
          >
            {WEEKLY_HOUSE_RHYTHM.map((day) => {
              const selected = day.id === activeDay;
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveDay(day.id)}
                  className={`relative snap-start min-w-[48px] min-h-[44px] flex-1 sm:min-w-0 rounded-2xl border px-2 py-2.5 sm:py-3 text-center transition-colors cursor-pointer ${
                    selected
                      ? 'border-ink text-white shadow-sm'
                      : 'bg-[var(--surface-raised)] border-line text-ink hover:bg-cream-deep'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'week-day-active'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[15px] bg-ink"
                    />
                  )}
                  <span className="relative z-10 block font-heading text-xs sm:text-sm font-bold">
                    {day.shortDay}
                  </span>
                  <span
                    className={`relative z-10 hidden sm:block text-[11px] mt-0.5 truncate ${
                      selected ? 'text-marigold' : 'text-ink-500'
                    }`}
                  >
                    {day.category}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-8 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentDay.id}
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReduced ? 0 : 0.22, ease: 'easeOut' }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500 font-heading font-semibold ">
                    <span className="text-[var(--accent)]">{currentDay.fullDay}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentDay.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-ink">{currentDay.timeLabel}</span>
                  </div>
                  <h4 className="font-heading text-xl sm:text-2xl font-bold text-ink">
                    {currentDay.title}
                  </h4>
                  <p className="text-sm text-ink-700 leading-relaxed">{currentDay.summary}</p>
                </div>
                <div className="md:text-right shrink-0 space-y-1 border-t md:border-t-0 md:border-l border-line pt-4 md:pt-0 md:pl-6">
                  <p className="text-xs font-semibold  text-ink-500">
                    Where & Access
                  </p>
                  <p className="font-heading text-sm font-bold text-ink">{currentDay.houses}</p>
                  <p className="text-xs text-palm font-semibold">{currentDay.inspiredNote}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Restyled Stay Longer, Save More Interactive Calculator                     */
/* -------------------------------------------------------------------------- */
export function StayCalculatorSection({ destinations }: { destinations: Destination[] }) {
  const prefersReduced = useReducedMotion();
  const { openBooking } = useDrawers();
  const [selectedDestId, setSelectedDestId] = useState(destinations[0]?.id || '');
  const [nights, setNights] = useState(28);

  const activeDest =
    destinations.find((d) => d.id === selectedDestId) || destinations[0];
  const baseNightly = activeDest?.nightlyFromInr || 1750;
  const breakdown = useMemo(
    () => calculateLongStaySavings(baseNightly, nights),
    [baseNightly, nights]
  );

  const sliderPct = Math.round(((nights - 3) / (90 - 3)) * 100);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-cream-deep p-6 sm:p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <PatternFan className="absolute inset-0 opacity-70" />
        <div className="relative z-10 lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-semibold  text-[var(--accent)] mb-2">
              Stay longer, save more
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
              Rates drop automatically at 14, 28, and 60 nights.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {destinations.map((dest) => {
              const active = activeDest?.id === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setSelectedDestId(dest.id)}
                  className={`relative rounded-xl px-3.5 py-2 text-xs font-heading font-semibold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'bg-[var(--surface-raised)] border border-line text-ink hover:bg-cream'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'calc-dest-active'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-ink"
                    />
                  )}
                  <span className="relative z-10">{dest.name}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="stay-slider" className="text-sm font-semibold text-ink">
                Length of stay
              </label>
              <span className="rounded-full bg-papaya px-3 py-1 font-heading text-sm font-bold text-ink tabular-nums">
                {breakdown.nights} nights
              </span>
            </div>

            <div className="relative pt-2">
              <input
                id="stay-slider"
                type="range"
                min={3}
                max={90}
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                style={{ '--slider-pct': `${sliderPct}%` } as React.CSSProperties}
                className="nomlyi-slider w-full cursor-pointer"
              />
            </div>

            <div className="flex justify-between text-xs font-heading font-medium text-ink-500 tabular-nums">
              <span>3n</span>
              <span className={nights >= 14 ? 'text-palm font-bold' : ''}>14n (-12%)</span>
              <span className={nights >= 28 ? 'text-palm font-bold' : ''}>28n (-20%)</span>
              <span className={nights >= 60 ? 'text-palm font-bold' : ''}>60n (-28%)</span>
              <span>90n</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 lg:col-span-5 rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-7 shadow-lg space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold  text-ink-500">
              Estimated Quote
            </span>
            {breakdown.discountPercent > 0 && (
              <span className="rounded-full bg-marigold px-3 py-0.5 text-xs font-bold text-ink tabular-nums">
                Save {breakdown.discountPercent}%
              </span>
            )}
          </div>

          <div>
            <p className="font-heading text-3xl font-bold text-ink tabular-nums">
              {formatInr(breakdown.finalTotalInr)}
            </p>
            <p className="text-xs text-ink-700 mt-1 tabular-nums">
              {formatInr(breakdown.discountedNightlyInr)}/night · {breakdown.tierLabel}
            </p>
          </div>

          <div className="pt-4 border-t border-line space-y-2 text-xs">
            <div className="flex justify-between text-ink-700">
              <span>Standard rate ({breakdown.nights} × {formatInr(breakdown.baseNightlyInr)})</span>
              <span className="font-heading font-semibold tabular-nums">{formatInr(breakdown.baseTotalInr)}</span>
            </div>
            <div className="flex justify-between text-palm font-semibold">
              <span>Length-of-stay savings</span>
              <span className="font-heading font-bold tabular-nums">-{formatInr(breakdown.savingsInr)}</span>
            </div>
          </div>

          <Button
            className="w-full"
            size="lg"
            magnetic
            onClick={() => openBooking({ destinationId: activeDest?.id, nights: breakdown.nights })}
          >
            Request this {breakdown.nights}-night stay
          </Button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Transparent Included / Not Included + Rate Matrix Table                    */
/* -------------------------------------------------------------------------- */
export function IncludedAndRateMatrixSection({ rooms }: { rooms: RoomType[] }) {
  const prefersReduced = useReducedMotion();
  const { openBooking } = useDrawers();
  const [planMode, setPlanMode] = useState<StayPlanMode>('studio');

  const studio = rooms.find((r) => r.category === 'Private Studio');
  const ensuite = rooms.find((r) => r.category === 'En-suite Room');
  const loft = rooms.find((r) => r.category === 'Garden Loft');

  const matrixRows = [
    {
      name: 'En-suite Room',
      desc: 'Quiet private bedroom + shared kitchen & full studio entry',
      ...calculateRateMatrixRow({
        dailyRate: ensuite?.nightlyRateInr || 1650,
        monthlyRate: ensuite?.monthlyRateInr || 39000,
        planMode,
      }),
    },
    {
      name: 'Private Studio',
      desc: 'In-room oak desk, king/queen bed & private verandah',
      ...calculateRateMatrixRow({
        dailyRate: studio?.nightlyRateInr || 2100,
        monthlyRate: studio?.monthlyRateInr || 49000,
        planMode,
      }),
    },
    {
      name: 'Garden Loft',
      desc: 'Private kitchenette, balcony & 27-inch monitor included',
      ...calculateRateMatrixRow({
        dailyRate: loft?.nightlyRateInr || 2500,
        monthlyRate: loft?.monthlyRateInr || 59000,
        planMode,
      }),
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      {/* What's Included vs Optional Add-ons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4">
          <p className="text-xs font-bold  text-palm">
            Included in every stay
          </p>
          <ul className="space-y-2.5 text-sm text-ink">
            {[
              '24/7 ergonomic studio seat & soundproof phone booths',
              'Dual-ISP 250–300 Mbps fiber with solar/generator failover',
              'Housekeeping 3x/week & fresh bed linens',
              'Single-estate filter coffee bar & shared chef kitchen access',
              'Weekly Thursday long-table dinner, skillshares & masterminds',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4">
          <p className="text-xs font-bold  text-ink-500">
            Optional add-ons (priced upfront)
          </p>
          <ul className="space-y-2.5 text-sm text-ink-700">
            {[
              'All-Inclusive daily chef breakfast & home-cooked dinners (+₹650/night)',
              'Airport pickups (fixed local cab rates arranged at cost)',
              '27-inch USB-C monitor rental (₹1,500/mo or free on Garden Lofts)',
              'Personal laundry service & Saturday excursion guides',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <XIcon className="w-4 h-4 text-ink-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Clear Rate Matrix Table with All-Inclusive Switcher */}
      <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden shadow-xs">
        <div className="p-6 sm:p-7 border-b border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold  text-[var(--accent)]">
              Transparent Rate Card
            </p>
            <h3 className="font-heading text-2xl font-bold text-ink mt-1">
              Starting rates by room tier
            </h3>
            <p className="text-xs text-ink-500 mt-1">
              {planMode === 'all_inclusive'
                ? 'Showing All-Inclusive rates with daily breakfast, home-style dinners & 24/7 studio.'
                : 'Showing standard stay rates including 24/7 coworking studio & Thursday family dinner.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Stay meal plan mode"
              className="inline-flex items-center gap-1 rounded-2xl bg-cream-deep p-1 border border-line"
            >
              {(
                [
                  { id: 'studio', label: 'Room + Studio' },
                  { id: 'all_inclusive', label: 'All-Inclusive Meals' },
                ] as const
              ).map((opt) => {
                const active = planMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPlanMode(opt.id)}
                    className={`relative px-3.5 py-1.5 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'rate-plan-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[var(--surface-raised)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              to="/cowork?pass=day"
              className="text-xs font-heading font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Day pass from ₹750 →
            </Link>
          </div>
        </div>

        {/* Mobile stacked rate cards */}
        <div className="md:hidden divide-y divide-line">
          {matrixRows.map((row) => (
            <div key={row.name} className="p-5 space-y-3.5">
              <div>
                <p className="font-heading text-base font-bold text-ink">{row.name}</p>
                <p className="text-xs text-ink-500 mt-0.5">{row.desc}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-cream p-3 text-center border border-line/70">
                <div>
                  <p className="text-[10px] font-semibold  text-ink-500">Daily</p>
                  <p className="font-heading text-xs font-bold text-ink tabular-nums mt-0.5">
                    {formatInr(row.daily)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold  text-ink-500">7 nights</p>
                  <p className="font-heading text-xs font-bold text-ink tabular-nums mt-0.5">
                    {formatInr(row.weekly)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold  text-ink-500">28+ nights</p>
                  <p className="font-heading text-xs font-bold text-[var(--accent)] tabular-nums mt-0.5">
                    {formatInr(row.monthly)}
                  </p>
                </div>
              </div>
              <Button size="sm" variant="secondary" className="w-full" onClick={() => openBooking()}>
                Check dates
              </Button>
            </div>
          ))}
        </div>

        {/* Tablet & Desktop comparison table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-cream text-xs font-heading font-bold  text-ink-500">
                <th className="py-3.5 px-6">Room Category</th>
                <th className="py-3.5 px-4">Daily Rate</th>
                <th className="py-3.5 px-4">Weekly (7n)</th>
                <th className="py-3.5 px-4">Monthly (28n+)</th>
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {matrixRows.map((row) => (
                <tr key={row.name} className="hover:bg-cream/60">
                  <td className="py-4 px-6">
                    <p className="font-heading font-bold text-ink">{row.name}</p>
                    <p className="text-xs text-ink-500 mt-0.5">{row.desc}</p>
                  </td>
                  <td className="py-4 px-4 font-heading font-semibold text-ink tabular-nums">
                    {formatInr(row.daily)}
                  </td>
                  <td className="py-4 px-4 font-heading font-semibold text-ink tabular-nums">
                    {formatInr(row.weekly)}
                  </td>
                  <td className="py-4 px-4 font-heading font-bold text-[var(--accent)] tabular-nums">
                    {formatInr(row.monthly)}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openBooking()}
                    >
                      Check dates
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loghuts by Nomlyi (Dharamkot, Dharamshala) Nightly Rate Highlight */}
      <div className="rounded-3xl border border-line bg-cream-deep/65 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Loghuts by Nomlyi · Dharamkot, Dharamshala
          </p>
          <h3 className="font-heading text-xl font-bold text-ink">
            Tree House with Balcony (₹6,500/night) &amp; Sky Domes with Balcony (₹8,000/night)
          </h3>
          <p className="text-xs sm:text-sm text-ink-700">
            Rates for 2 guests with breakfast included, café &amp; restaurant, coworking/meeting space, and Wi-Fi. 15 min to McLeod Ganj · 45 min to Kangra Airport.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link to="/destinations/dharamkot-dharamshala">
            <Button variant="secondary" size="sm">
              View gallery &amp; rate card
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={() => openBooking({ destinationId: 'dest-dharamkot' })}
          >
            Book Loghuts
          </Button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Membership Photo-Led Strip, Break-Even Estimator & Tier Comparison         */
/* -------------------------------------------------------------------------- */
const MEMBERSHIP_HIGHLIGHTS = [
  {
    title: 'All Three Houses, One Key',
    meta: 'Anjuna · Bir · Varkala',
    desc: 'Switch effortlessly between coastal sun and Himalayan pine halls with 15% member stay savings stacked automatically.',
    image: '/media/hero/goa-courtyard.jpg',
    biome: 'goa' as const,
  },
  {
    title: '24/7 Dual-Fiber Focus Halls',
    meta: '300 Mbps · Call Pods',
    desc: 'Year-round keycard entry to ergonomic oak studios and private call booths across every house—even off-stay.',
    image: '/media/work/ergonomic-desks.jpg',
    biome: 'work' as const,
  },
  {
    title: 'Weekly Courtyard Suppers & Trails',
    meta: 'Community · Guest Passes',
    desc: 'Thursday family tables, two complimentary guest studio passes each month, and seasonal luggage holds.',
    image: '/media/community/dinner-long-table.jpg',
    biome: 'community' as const,
  },
] as const;

export function MembershipHomeSection({ settings }: { settings?: SiteSettings }) {
  const prefersReduced = useReducedMotion();
  const { openBooking } = useDrawers();
  const [billing, setBilling] = useState<'annual' | 'lifetime'>('annual');
  const [nightsPerYear, setNightsPerYear] = useState<number>(56);

  const annualFee = settings?.membershipAnnualInr || 9500;
  const valueBreakdown = useMemo(
    () =>
      calculateColivePlusValue({
        nightsPerYear,
        avgNightlyInr: 1750,
        annualFeeInr: billing === 'annual' ? annualFee : 32000,
      }),
    [nightsPerYear, billing, annualFee]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 border-t border-line space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold  text-[var(--accent)] mb-2">
            Colive+ Membership
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            One pass across coast, forest, and cliffs.
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 rounded-2xl bg-cream-deep p-1 border border-line self-start">
          {(
            [
              { id: 'annual', label: 'Annual Pass' },
              { id: 'lifetime', label: 'Lifetime Pass' },
            ] as const
          ).map((opt) => {
            const active = billing === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBilling(opt.id)}
                className={`relative px-4 py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-colors ${
                  active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'home-membership-billing-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[var(--surface-raised)] shadow-xs"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Photo-Led Member Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MEMBERSHIP_HIGHLIGHTS.map((item, idx) => (
          <motion.article
            key={item.title}
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: prefersReduced ? 0 : 0.36, delay: prefersReduced ? 0 : idx * 0.06, ease: EASE_OUT_EXPO }}
            className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-300"
          >
            <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
              <Picture
                src={item.image}
                alt={item.title}
                biome={item.biome}
                caption={item.meta}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </div>
            <div className="p-6 space-y-2 flex-1">
              <p className="text-xs font-medium text-ink-500">{item.meta}</p>
              <h3 className="font-heading text-lg font-bold text-ink">{item.title}</h3>
              <p className="text-xs text-ink-700 leading-relaxed">{item.desc}</p>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Interactive Annual Nights Break-Even Bar */}
      <div className="rounded-3xl border border-line bg-cream-deep/65 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <p className="text-xs font-heading font-bold  text-[var(--accent)]">
            Yearly stay calculator · Breaks even at {valueBreakdown.breakEvenNights} nights
          </p>
          <p className="text-sm text-ink-700">
            Select how many nights you travel across Nomlyi houses per year to preview your 15% Colive+ savings:
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[var(--surface-raised)] p-1 border border-line">
            {[14, 28, 56, 84].map((n) => {
              const active = nightsPerYear === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNightsPerYear(n)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-heading font-semibold cursor-pointer tabular-nums transition-colors ${
                    active ? 'text-white' : 'text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'home-colive-nights-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-ink"
                    />
                  )}
                  <span className="relative z-10">{n}n</span>
                </button>
              );
            })}
          </div>
          <div className="min-w-[160px] text-left lg:text-right">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${nightsPerYear}-${billing}`}
                initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.16 }}
                className="font-heading text-xl font-bold text-palm tabular-nums"
              >
                {formatInr(valueBreakdown.grossStaySavingsInr)} saved/yr
              </motion.p>
            </AnimatePresence>
            <p className="text-xs text-ink-500 tabular-nums">
              {valueBreakdown.paysForItself
                ? `Net +${formatInr(valueBreakdown.netAnnualBenefitInr)} after pass fee`
                : 'Upgrade to unlock full year perks'}
            </p>
          </div>
        </div>
      </div>

      {/* Photo-Led Tier Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
          <div className="aspect-[16/9] overflow-hidden bg-cream-deep relative">
            <Picture
              src="/media/kerala/room-1.jpg"
              alt="Private coastal suite in Varkala"
              biome="kerala"
              caption="Single-House Explorer"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
            />
            <span className="absolute bottom-3.5 left-6 text-xs font-heading font-semibold  text-white/95">
              Standard Stays
            </span>
          </div>

          <div className="p-7 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <p className="font-heading text-xl font-bold text-ink">Single-House Explorer</p>
              <p className="text-sm text-ink-700">
                Flexible stay requests at standard rates with 24/7 studio entry during active stays.
              </p>
              <p className="font-heading text-2xl font-bold text-ink pt-2 tabular-nums">
                From {formatInr(settings?.membershipMonthlyInr || 36000)}/mo
              </p>
            </div>
            <Button variant="secondary" onClick={() => openBooking()}>
              Book without membership
            </Button>
          </div>
        </article>

        <article className="group rounded-3xl bg-indigo-night text-white overflow-hidden flex flex-col justify-between shadow-[var(--shadow-elevated)]">
          <div className="aspect-[16/9] overflow-hidden bg-indigo-night relative">
            <Picture
              src="/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06__2__ec7e9a4d.jpeg"
              alt="Heated forest geodesic dome glowing under Himalayan deodar pines"
              biome="himachal"
              caption="Colive+ Multi-House Pass"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-indigo-night via-indigo-night/25 to-transparent"
            />
            <span className="absolute bottom-3.5 left-6 text-xs font-heading font-semibold  text-marigold">
              Multi-House Residency · 15% Off Stays
            </span>
          </div>

          <div className="p-7 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <p className="font-heading text-xl font-bold text-white">
                Colive+ {billing === 'annual' ? 'Annual' : 'Lifetime'}
              </p>
              <p className="text-sm text-white/80">
                15% off every stay, priority peak-season room holds, and drop-in coworking year round across all houses.
              </p>
              <div className="overflow-hidden pt-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={billing}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: prefersReduced ? 0 : 0.18 }}
                    className="font-heading text-2xl font-bold text-marigold tabular-nums"
                  >
                    {billing === 'annual'
                      ? `${formatInr(annualFee)}/year`
                      : '₹32,000 one-time'}
                  </motion.p>
                </AnimatePresence>
              </div>
              <ul className="space-y-1.5 text-xs text-white/85 pt-2">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-marigold shrink-0" aria-hidden="true" />
                  <span>Priority winter booking access in Goa & Varkala</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-marigold shrink-0" aria-hidden="true" />
                  <span>Unlimited studio day access even when staying off-site</span>
                </li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button magnetic onClick={() => openBooking({ voucherCode: 'COLIVEPLUS' })}>
                Apply Colive+ perks
              </Button>
              <Link to="/membership">
                <Button variant="secondary">Full membership details</Button>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* "First time in coliving? What to expect" Explainer Accordion               */
/* -------------------------------------------------------------------------- */
const FIRST_TIMER_FAQS = [
  {
    q: 'Do I share a bedroom or get my own space?',
    a: 'Every room type at Nomlyi—En-suite Room, Private Studio, and Garden Loft—is 100% private with its own lock and attached bathroom. Only dining courtyards, kitchens, and studios are shared.',
  },
  {
    q: 'Is it loud or distracting when I have client calls?',
    a: 'No. Bedrooms and quiet coworking halls are separated from social verandahs. Enclosed Zoom booths sit beside the coworking hall with 300 Mbps dual-fiber Wi-Fi.',
  },
  {
    q: 'How social do I have to be?',
    a: 'Join Thursday long-table dinners or weekend treks whenever you want, or put headphones on and cook quietly. Half our guests stay specifically for calm autonomy.',
  },
  {
    q: 'What if I am flying in alone for my first week?',
    a: 'Our house host greets every arrival, adds you to the house calendar, and introduces new arrivals at Monday morning coffee.',
  },
  {
    q: 'Can I split a month between two Nomlyi houses?',
    a: 'Yes—use our Nomlyi Trail Builder to sequence 2 or 3 houses (like 14 nights in Goa followed by 14 in Bir) so your stay discounts stack across both.',
  },
  {
    q: 'Are meals included or cooked together?',
    a: 'Fresh single-estate coffee is ready daily and shared chef kitchens are stocked with basics. Thursday courtyard dinners are hosted together; daily tiffins and local meals are optional.',
  },
];

export function FirstTimerAccordionSection() {
  const prefersReduced = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-line space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs font-semibold  text-[var(--accent)]">
          First time in coliving?
        </p>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
          What to expect when you move in.
        </h2>
      </div>

      <div className="rounded-3xl border border-line bg-[var(--surface-raised)] divide-y divide-line overflow-hidden">
        {FIRST_TIMER_FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="px-6 py-4">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer group"
              >
                <span className="font-heading text-base sm:text-lg font-bold text-ink group-hover:text-[var(--accent)] transition-colors">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-ink-500 shrink-0 transition-transform duration-200 ease-out ${
                    open ? 'rotate-180 text-[var(--accent)]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.24, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <p className="pt-2 pb-1 text-sm text-ink-700 leading-relaxed">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Full-Bleed Hibiscus Events Preview + ICS Calendar Export                   */
/* -------------------------------------------------------------------------- */
export function EventsPreviewBand({
  events,
  destinations,
}: {
  events: CommunityEvent[];
  destinations: Destination[];
}) {
  const prefersReduced = useReducedMotion();
  const { openRsvp } = useDrawers();
  if (events.length === 0) return null;

  return (
    <section className="bg-indigo-night text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-bold  text-marigold">
              Beds are limited, stories endless
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
              When to visit: house calendar.
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-white hover:text-marigold whitespace-nowrap transition-colors"
          >
            <span>All community events</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.slice(0, 3).map((evt, idx) => {
            const dest = destinations.find((d) => d.id === evt.destinationId);
            return (
              <motion.article
                key={evt.id}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: prefersReduced ? 0 : 0.36, delay: prefersReduced ? 0 : idx * 0.06, ease: EASE_OUT_EXPO }}
                className="group rounded-3xl bg-[var(--surface-raised)] text-ink overflow-hidden flex flex-col justify-between shadow-lg transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="aspect-[16/9] overflow-hidden bg-cream-deep">
                  <Picture
                    src={evt.image || '/media/community/dinner-long-table.jpg'}
                    alt={evt.title}
                    biome="community"
                    caption={evt.category}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-ink-500">
                      <span className="font-heading font-bold text-hibiscus ">
                        {evt.category}
                      </span>
                      <span className="font-heading font-semibold tabular-nums">
                        {formatReadableDate(evt.dateIso)}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-ink">{evt.title}</h3>
                    <p className="text-xs text-ink-700 leading-relaxed">{evt.description}</p>
                    <p className="text-xs font-medium text-ink-500">
                      {dest?.name} · {evt.timeLabel}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-line flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => downloadEventIcs(evt, dest?.name || 'Nomlyi')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 hover:text-[var(--accent)] cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to .ics</span>
                    </button>
                    <Button size="sm" onClick={() => openRsvp(evt)}>
                      {evt.rsvpCount >= evt.capacity ? 'Join waitlist' : 'RSVP'}
                    </Button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Resident Voices Carousel (Guarded with Sample Content badge)               */
/* -------------------------------------------------------------------------- */
export function StoriesCarouselSection({ stories }: { stories: MemberStory[] }) {
  const prefersReduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || stories.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % stories.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, stories.length]);

  if (stories.length === 0) return null;
  const active = stories[idx % stories.length];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <p className="text-xs font-semibold  text-[var(--accent)]">
              Resident Voices
            </p>
            {SITE_CONFIG.isDemoContent && (
              <span className="rounded-md border border-line bg-cream-deep px-2 py-0.5 text-[10px] font-heading font-bold  text-ink-700">
                {SITE_CONFIG.demoBadgeLabel}
              </span>
            )}
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Life around our courtyard tables.
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIdx((p) => (p - 1 + stories.length) % stories.length)}
            aria-label="Previous story"
            className="w-10 h-10 rounded-xl border border-line bg-[var(--surface-raised)] flex items-center justify-center hover:bg-cream-deep cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((p) => (p + 1) % stories.length)}
            aria-label="Next story"
            className="w-10 h-10 rounded-xl border border-line bg-[var(--surface-raised)] flex items-center justify-center hover:bg-cream-deep cursor-pointer transition-colors"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="rounded-3xl border border-line bg-[var(--surface-raised)] p-7 sm:p-10 shadow-sm space-y-6 overflow-hidden"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={prefersReduced ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: prefersReduced ? 0 : 0.28, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            <p className="font-heading text-xl sm:text-2xl font-medium text-ink leading-relaxed max-w-4xl">
              “{active.quote}”
            </p>

            <div className="pt-5 border-t border-line flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-heading text-base font-bold text-ink">{active.memberName}</p>
                <p className="text-xs text-ink-700">
                  {active.roleAndCompany} · {active.destinationName} · {active.stayDuration}
                </p>
              </div>
              <p className="font-heading text-xs font-semibold text-palm tabular-nums">
                {active.outcomeMetric}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-2 pt-1">
          {stories.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`View story from ${s.memberName}`}
              className={`h-2 rounded-full transition-[transform,background-color,border-color,color,opacity] duration-300 cursor-pointer ${
                i === idx ? 'w-7 bg-papaya' : 'w-2 bg-line hover:bg-ink-500/40'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* The Post Preview                                                           */
/* -------------------------------------------------------------------------- */
export function PostsPreviewSection({ posts }: { posts: JournalPost[] }) {
  const prefersReduced = useReducedMotion();
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-line">
      <div className="flex items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold  text-[var(--accent)] mb-2">
            The Post
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Essays on place, craft, and remote living.
          </h2>
        </div>
        <Link
          to="/the-post"
          className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-[var(--accent)] whitespace-nowrap"
        >
          <span>Read journal</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {posts.map((post, idx) => (
          <motion.div
            key={post.id}
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: prefersReduced ? 0 : 0.4, delay: prefersReduced ? 0 : idx * 0.08 }}
          >
            <Link
              to={`/the-post/${post.slug}`}
              data-cursor="View"
              className="group h-full rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-[transform,background-color,border-color,color,opacity] duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden bg-cream-deep">
                <Picture
                  src={post.image}
                  alt={post.title}
                  caption={post.category}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-ink-500">
                    <span className="font-semibold text-[var(--accent)]">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readMinutes} min read</span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-ink leading-snug group-hover:text-[var(--accent)] transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs text-ink-700 line-clamp-2 leading-relaxed">{post.excerpt}</p>
                </div>
                <p className="text-xs text-ink-500 pt-3 border-t border-line">
                  {post.authorName} · {formatReadableDate(post.publishedDate)}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Final CTA Banner with Scarcity Badge & Botanical Graphics                  */
/* -------------------------------------------------------------------------- */
export function FinalCtaSection({ rooms }: { rooms: RoomType[] }) {
  const { openBooking, openNewsletter } = useDrawers();
  const totalOpenUnits = rooms.reduce((sum, r) => sum + Math.max(0, r.inventory), 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-cream-deep px-6 py-12 md:px-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <Blob variant="papaya" className="absolute -right-12 -bottom-14 w-64 h-64 opacity-45" />
        <Palm className="hidden lg:block absolute right-56 -bottom-4 w-28 h-28 opacity-80" />
        <Leaf className="hidden md:block absolute -left-6 -top-6 w-20 h-20 opacity-50" />
        <Monstera className="hidden lg:block absolute right-12 -top-8 w-24 h-24 opacity-40" />

        <div className="relative z-10 space-y-2 max-w-xl">
          <p className="inline-flex items-center gap-2 text-xs font-heading font-bold  text-[var(--accent)] tabular-nums">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {totalOpenUnits > 0
                ? `${totalOpenUnits} suites currently listed across 3 houses`
                : 'Season 2026–27 bookings open'}
            </span>
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Trade your commute for ocean breeze or mountain cedar.
          </h2>
        </div>

        <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
          <Button size="lg" magnetic onClick={() => openBooking()}>
            Request a stay
          </Button>
          <Button variant="secondary" size="lg" onClick={openNewsletter}>
            Join dispatch
          </Button>
        </div>
      </div>
    </section>
  );
}

export { Marquee };

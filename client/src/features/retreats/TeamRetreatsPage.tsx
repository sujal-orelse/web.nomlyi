import { useMemo, useState } from 'react';
import { Check, ChevronDown, Users, Wifi } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { useSiteData } from '@/hooks/useSiteData';
import { calculateRetreatEstimate } from '@/lib/houseRhythm';
import { formatInr } from '@/lib/formatters';

const RETREAT_IMG = '/media/community/dinner-long-table.jpg';

const ITINERARY = [
  {
    day: 'Day 01',
    focus: 'Landing & Welcome Table',
    title: 'Arrivals, Villa Orientation & Fireside Kickoff',
    detail:
      'Airport transfers into Goa or Bir, ergonomic studio check-in, and an unhurried coastal or cedar-deck welcome dinner.',
    image: '/media/goa/beach-morning.jpg',
    biome: 'goa' as const,
    highlights: ['Coordinated airport pickups', 'Keycard & fiber onboarding', 'Family-style welcome dinner'],
  },
  {
    day: 'Day 02',
    focus: 'Deep Work Block',
    title: 'Quarterly Roadmap Sprint & Architecture Review',
    detail:
      'Morning deep-work block in the 4K studio followed by breakout sessions in quiet garden pods and chef lunch.',
    image: '/media/work/ergonomic-desks.jpg',
    biome: 'work' as const,
    highlights: ['Dedicated 4K whiteboard hall', '4 acoustic breakout pods', 'Farm-to-table chef lunch'],
  },
  {
    day: 'Day 03',
    focus: 'Outdoor Reset & Demos',
    title: 'Dawn Trail or Surf Morning + Unconference Demos',
    detail:
      'Half-day outdoor reset guided by local hosts, afternoon lightning talks, and live team prototyping.',
    image: '/media/community/trek.jpg',
    biome: 'community' as const,
    highlights: ['Guided ridge hike or coastal surf', 'Afternoon peer lightning demos', 'Sunset courtyard chai hour'],
  },
  {
    day: 'Day 04',
    focus: 'Synthesis & Celebration',
    title: 'Customer Deep-Dive & Farewell Long-Table Supper',
    detail:
      'Final synthesis workshops with whiteboard documentation and a curated multi-course farewell table under palm lanterns.',
    image: '/media/community/dinner-long-table.jpg',
    biome: 'community' as const,
    highlights: ['Whiteboard & decision archive', 'Private chef tasting menu', 'Bonfire acoustic wind-down'],
  },
  {
    day: 'Day 05',
    focus: 'Slow Departures',
    title: 'Slow Coffee & Staggered Transfers',
    detail:
      'Leisurely terrace breakfast, individual afternoon coworking desks if needed, and coordinated airport drops.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06_755a87f3.jpeg',
    biome: 'himachal' as const,
    highlights: ['Open terrace breakfast', 'Full-day studio desk hold', 'Staggered airport cabs'],
  },
] as const;

const TEAM_SIZES = [10, 18, 28] as const;
const RETREAT_NIGHTS = [4, 5, 7] as const;

const RETREAT_FAQS = [
  {
    q: 'What group sizes do your houses fit comfortably?',
    a: 'Full-house buyouts work best for 8 to 32 teammates across Anjuna, Bir, and Varkala, ensuring everyone sleeps in private or twin-private rooms.',
  },
  {
    q: 'Can you customize catering, workshop facilitation, and AV?',
    a: 'Yes. Every buyout includes dual 300 Mbps fiber, 4K screens, whiteboards, and flexible farm-to-table chef menus tailored to allergies and dietary needs.',
  },
  {
    q: 'How far in advance should we request a team retreat?',
    a: 'We recommend 6 to 10 weeks for winter coastal dates (Nov–Feb), though off-peak spring & mountain weeks can often be turned around in 3 weeks.',
  },
];

export function TeamRetreatsPage() {
  const prefersReduced = useReducedMotion();
  const { openRetreat } = useDrawers();
  const { data } = useSiteData();
  const destinations = data?.destinations || [];

  const [activeDayIdx, setActiveDayIdx] = useState<number>(0);
  const [teamSize, setTeamSize] = useState<number>(18);
  const [retreatNights, setRetreatNights] = useState<number>(5);
  const [includeMeals, setIncludeMeals] = useState<boolean>(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeTimeIdx, setActiveTimeIdx] = useState<number>(0);

  const TYPICAL_DAY_SLOTS = [
    { time: '07:00 - 07:30', title: 'Morning breathwork & coastal walk', detail: 'Optional sunrise stretch on the cedar deck or beach before coffee.' },
    { time: '08:00 - 09:00', title: 'Farm-to-table breakfast', detail: 'Fresh tropical fruit, filter coffee, and hot regional plates together.' },
    { time: '09:30 - 12:30', title: 'Deep work & roadmap sprint', detail: 'Dedicated 4K workshop hall + acoustic pods on 300 Mbps dual fiber.' },
    { time: '13:00 - 14:30', title: 'Chef lunch & siesta', detail: 'Balanced group lunch in the courtyard with time to recharge.' },
    { time: '16:00 - 18:00', title: 'Surf, trail hike, or unconference', detail: 'Guided outdoor reset or peer lightning demos.' },
    { time: '19:30 - 21:30', title: 'Long-table dinner & bonfire', detail: 'Curated multi-course supper and unhurried team connection.' },
  ];

  const activeDay = ITINERARY[activeDayIdx] || ITINERARY[0];

  const estimate = useMemo(
    () =>
      calculateRetreatEstimate({
        teammates: teamSize,
        nights: retreatNights,
        includeAllInclusiveMeals: includeMeals,
      }),
    [teamSize, retreatNights, includeMeals]
  );

  return (
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden bg-indigo-night text-white py-16 md:py-24">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-marigold">
              Nomlyi for Teams
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-semibold leading-tight">
              Private house buyouts for remote teams that actually ship together
            </h1>
            <p className="text-base text-white/85 leading-relaxed">
              Bring 8 to 32 teammates together without hotel conference sterility. Dedicated workshop studios, 300 Mbps dual fiber, private chefs, and curated outdoor experiences under one roof.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" magnetic onClick={() => openRetreat()}>
                Request retreat proposal
              </Button>
              <a href="#retreat-estimator">
                <Button size="lg" variant="secondary">
                  Estimate buyout budget
                </Button>
              </a>
            </div>
          </div>
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-white/15 shadow-2xl group bg-indigo-night">
            <Picture
              src={RETREAT_IMG}
              alt="Remote team sharing a courtyard long-table dinner at Nomlyi"
              biome="community"
              caption="Team Retreats · Anjuna & Bir"
              className="w-full h-full object-cover aspect-[16/10] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              eager
            />
          </div>
        </div>
      </section>

      {/* What Every Buyout Includes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Built for Offsites
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink mt-1">
            What every team buyout includes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: '01. Work & AV infrastructure',
              points: [
                'Dedicated 4K workshop room & whiteboards',
                '300 Mbps dual-ISP fiber + generator backup',
                '4 soundproof call booths for customer calls',
              ],
            },
            {
              title: '02. Culinary & logistics',
              points: [
                'Farm-to-table chef breakfast & lunch daily',
                'Signature farewell courtyard supper',
                'Coordinated airport pickups & local transport',
              ],
            },
            {
              title: '03. Breathable off-desk time',
              points: [
                'Guided ridge treks or coastal surf mornings',
                'Optional breathwork & mobility sessions',
                'Zero rigid hotel banquet scheduling',
              ],
            },
          ].map((pkg, idx) => (
            <motion.div
              key={pkg.title}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: prefersReduced ? 0 : 0.32, delay: prefersReduced ? 0 : idx * 0.06 }}
              className="rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4"
            >
              <h3 className="font-heading text-xl font-bold text-ink">{pkg.title}</h3>
              <ul className="space-y-2.5">
                {pkg.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-sm text-ink-700">
                    <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Photo-Led 5-Day Retreat Playbook */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-xl">
            <p className="text-xs font-semibold  text-[var(--accent)]">
              Sample Playbook
            </p>
            <h2 className="font-heading text-3xl font-bold text-ink mt-1">
              A balanced 5-day retreat rhythm
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="5-day retreat itinerary"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-cream-deep/75 p-1.5"
          >
            {ITINERARY.map((step, idx) => {
              const active = idx === activeDayIdx;
              return (
                <button
                  key={step.day}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveDayIdx(idx)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-colors tabular-nums ${
                    active ? 'text-white' : 'text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'retreat-day-tab'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-ink"
                    />
                  )}
                  <span className="relative z-10">{step.day}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeDay.day}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[320px] overflow-hidden bg-cream-deep">
              <Picture
                src={activeDay.image}
                alt={activeDay.title}
                biome={activeDay.biome}
                caption={`${activeDay.day} · ${activeDay.focus}`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-block rounded-lg bg-marigold px-2.5 py-0.5 font-heading text-xs font-bold text-ink tabular-nums">
                    {activeDay.day}
                  </span>
                  <span className="text-xs font-semibold text-ink-500">{activeDay.focus}</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-ink leading-snug">
                  {activeDay.title}
                </h3>
                <p className="text-sm text-ink-700 leading-relaxed">{activeDay.detail}</p>
                <ul className="space-y-2 pt-2">
                  {activeDay.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-ink">
                      <Check className="w-4 h-4 text-palm shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
                <span className="text-xs text-ink-500">
                  Day {activeDayIdx + 1} of {ITINERARY.length} · Fully customizable agenda
                </span>
                <Button size="sm" variant="secondary" onClick={() => openRetreat()}>
                  Customize agenda
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Interactive Retreat Buyout Estimator */}
      <section
        id="retreat-estimator"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl border border-line bg-cream-deep/60 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold  text-[var(--accent)]">
                Buyout Budget Estimator
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
                Model your offsite scope in seconds.
              </h2>
              <p className="text-sm text-ink-700 leading-relaxed">
                Includes full private villa buyout, ergonomic workshop room, AV setup, and fiber redundancy.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs font-heading font-semibold text-ink">Team headcount</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Team headcount">
                  {TEAM_SIZES.map((sz) => {
                    const active = teamSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setTeamSize(sz)}
                        className={`relative px-3.5 py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer tabular-nums transition-colors ${
                          active ? 'text-white' : 'bg-[var(--surface-raised)] border border-line text-ink-700 hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={prefersReduced ? undefined : 'retreat-size-pill'}
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-ink"
                          />
                        )}
                        <span className="relative z-10">{sz} people</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-heading font-semibold text-ink">Offsite length</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Retreat duration">
                  {RETREAT_NIGHTS.map((n) => {
                    const active = retreatNights === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRetreatNights(n)}
                        className={`relative px-3.5 py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer tabular-nums transition-colors ${
                          active ? 'text-ink' : 'bg-[var(--surface-raised)] border border-line text-ink-700 hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={prefersReduced ? undefined : 'retreat-nights-pill'}
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-marigold"
                          />
                        )}
                        <span className="relative z-10">{n} nights</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={includeMeals}
                onChange={(e) => setIncludeMeals(e.target.checked)}
                className="accent-papaya cursor-pointer w-4 h-4"
              />
              <span>Include All-Inclusive Farm-to-Table Chef Meals (+₹850/person night)</span>
            </label>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-line bg-[var(--surface-raised)] p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-ink-500">
              <span className="font-heading font-semibold  text-ink-700">
                Estimated Buyout
              </span>
              <span className="inline-flex items-center gap-1 font-heading font-semibold text-palm tabular-nums">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                {estimate.teammates} × {estimate.nights}n
              </span>
            </div>

            <div className="overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${estimate.teammates}-${estimate.nights}-${includeMeals}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReduced ? 0 : 0.18 }}
                >
                  <p className="font-heading text-3xl font-bold text-ink tabular-nums">
                    {formatInr(estimate.estimatedTotalInr)}
                  </p>
                  <p className="text-xs text-ink-700 mt-1 tabular-nums">
                    {formatInr(estimate.perPersonTotalInr)} per teammate ({formatInr(estimate.perPersonNightlyInr)}/night)
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-3 border-t border-line text-xs space-y-1">
              <p className="text-ink-500">Best house match</p>
              <p className="font-heading font-bold text-ink">{estimate.recommendedBuyout}</p>
            </div>

            <Button className="w-full" onClick={() => openRetreat()}>
              Request proposal for {estimate.teammates} people
            </Button>
          </div>
        </div>
      </section>

      {/* Photo-led Retreat Houses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Buyout Venues
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink">Choose your retreat house</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <article
              key={dest.id}
              className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-300"
            >
              <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                <Picture
                  src={dest.heroImage}
                  alt={dest.name}
                  caption={dest.region}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-500">
                    <span>{dest.region}</span>
                    <span className="inline-flex items-center gap-1 font-heading font-semibold text-palm tabular-nums">
                      <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                      {dest.wifiMbps} Mbps
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-ink">{dest.name}</h3>
                  <p className="text-sm text-ink-700 leading-relaxed">{dest.tagline}</p>
                </div>
                <Button variant="secondary" onClick={() => openRetreat(dest.id)} className="w-full">
                  Plan in {dest.name.split(',')[0]}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Outpost "A TYPICAL DAY" Interactive Schedule + Customizable Pill Tags */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-heading font-bold  text-coral">
            A Typical Day
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink">
            Rhythm designed for deep sprints &amp; real connection.
          </h2>
          <div className="space-y-2.5">
            {TYPICAL_DAY_SLOTS.map((slot, idx) => {
              const active = activeTimeIdx === idx;
              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setActiveTimeIdx(idx)}
                  className={`w-full text-left rounded-2xl px-5 py-3.5 transition-[transform,background-color,border-color,color,opacity] cursor-pointer flex items-center justify-between gap-4 ${
                    active
                      ? 'bg-coral text-white shadow-md'
                      : 'bg-[var(--surface-raised)] border border-line text-ink-500 hover:text-ink'
                  }`}
                >
                  <span className="font-heading text-xs font-bold tabular-nums shrink-0">
                    {slot.time}
                  </span>
                  <span className="font-heading text-sm font-bold flex-1 truncate">
                    {slot.title}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-sm text-ink-700 leading-relaxed bg-cream-deep/60 rounded-2xl p-4 border border-line">
            <strong className="text-ink">{TYPICAL_DAY_SLOTS[activeTimeIdx].time}:</strong>{' '}
            {TYPICAL_DAY_SLOTS[activeTimeIdx].detail}
          </p>
        </div>

        <div className="lg:col-span-6 relative rounded-3xl border border-line bg-[var(--surface-raised)] p-8 md:p-10 overflow-hidden space-y-6">
          
          <div className="relative z-10 space-y-3">
            <h3 className="font-heading text-2xl font-bold text-ink">
              Customizable team retreats
            </h3>
            <p className="text-sm text-ink-700 leading-relaxed">
              Mix and match facilitation, private chefs, airport transfers, and local excursions.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                'Full-House Buyouts',
                '4K Workshop Hall',
                'Private Chef Menus',
                'Airport Transfers',
                'Guided Surf & Treks',
                'Wellness & Breathwork',
                '24/7 Dual-Fiber Wi-Fi',
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-plum/30 px-4 py-1.5 text-xs font-heading font-semibold text-plum"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => openRetreat()}
                className="rounded-full bg-coral hover:bg-papaya-700 text-white px-7 py-3 text-sm font-heading font-bold shadow-sm transition-colors cursor-pointer"
              >
                Schedule a call
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Retreat FAQs with Smooth Height Collapse */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-ink">Retreat logistics FAQs</h2>
        <div className="divide-y divide-line border-y border-line">
          {RETREAT_FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-heading text-base font-bold text-ink">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-500 transition-transform duration-200 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="mt-2.5 text-sm text-ink-700 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

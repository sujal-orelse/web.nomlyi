import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Compass,
  HeartPulse,
  Sparkles,
  CalendarCheck,
  Plane,
  Sun,
  Users,
  Crown,
  ArrowRight,
  Check,
} from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const JOURNEY_STEPS = [
  {
    num: '01',
    title: 'Discover',
    sub: 'Spaces, wellness, experiences',
    detail: 'Explore sunlit heritage houses, acoustic coworking studios, and coastal or mountain wellness trails across Goa, Himachal, and Kerala.',
    highlights: ['4 architectural houses', 'Verified 250–300 Mbps fiber', 'Coastal, cedar & cliff biomes'],
    image: '/media/hero/goa-courtyard.jpg',
    to: '/destinations',
    cta: 'Explore houses',
    icon: Compass,
  },
  {
    num: '02',
    title: 'Assess and personalize',
    sub: 'Lifestyle, goals, preferences',
    detail: 'Run a 60-second Wellness and Burnout Check to calibrate your ideal work-rest rhythm, sleep environment, and daily movement.',
    highlights: ['60-second burnout check', 'Work-rest cadence score', 'Matched house biome'],
    image: '/media/community/yoga.jpg',
    to: '/wellness',
    cta: 'Take wellness check',
    icon: HeartPulse,
  },
  {
    num: '03',
    title: 'Plan with Nomi',
    sub: 'Itinerary, timing, recommendations',
    detail: 'Nomi AI maps multi-house trails, calendar-aware break suggestions, and hyperlocal therapies tailored to your sprint.',
    highlights: ['Multi-house trail routing', 'Calendar-aware break prompts', 'Hyperlocal studio & cafe picks'],
    image: '/media/himachal/mountain-desk.jpg',
    to: '/plan-with-nomi',
    cta: 'Plan with Nomi',
    icon: Sparkles,
  },
  {
    num: '04',
    title: 'Enquire and book',
    sub: 'Host-confirmed availability',
    detail: 'Lock in private suites, cowork desks, or full-team buyouts with transparent all-in rates and same-day host confirmation.',
    highlights: ['Transparent nightly & monthly rates', 'Zero hidden desk fees', 'Same-day concierge reply'],
    image: '/media/goa/room-1.jpg',
    to: '/colive',
    cta: 'View rooms & rates',
    icon: CalendarCheck,
  },
  {
    num: '05',
    title: 'Pre-stay',
    sub: 'Reminders and travel guidance',
    detail: 'Receive airport pickup coordination, local cafe maps, and house fiber readiness checks before you even land.',
    highlights: ['Airport & cab coordination', 'House arrival checklist', 'Local SIM & cafe guide'],
    image: '/media/kerala/backwaters.jpg',
    to: '/destinations',
    cta: 'See arrival guide',
    icon: Plane,
  },
  {
    num: '06',
    title: 'Stay, work, unwind',
    sub: 'Coliving, coworking, wellness, cafe',
    detail: 'Deep-work mornings on 300 Mbps dual fiber followed by breathwork, surf, or forest walks under Himalayan cedars.',
    highlights: ['24/7 acoustic cowork studio', 'Ergonomic seating & monitors', 'Daily breathwork & movement'],
    image: '/media/goa/rooftop-work.jpg',
    to: '/cowork',
    cta: 'Inspect studios',
    icon: Sun,
  },
  {
    num: '07',
    title: 'Community and events',
    sub: 'Workshops, gatherings, shared tables',
    detail: 'Thursday long-table suppers, founder demo nights, and skillshares across Nomlyi Circle.',
    highlights: ['Thursday family dinners', 'Builder demo nights', 'Guided weekend treks'],
    image: '/media/community/dinner-long-table.jpg',
    to: '/events',
    cta: 'Browse calendar',
    icon: Users,
  },
  {
    num: '08',
    title: 'Post-stay and Nomlyi One',
    sub: 'Memberships, journal, repeat visits',
    detail: 'Keep your private reflection journal, unlock loyalty perks, and seamlessly book your next seasonal trail.',
    highlights: ['Private reflection journal', '15% member stay savings', 'Priority seasonal drops'],
    image: '/media/kerala/cliff.jpg',
    to: '/membership',
    cta: 'Explore Nomlyi One',
    icon: Crown,
  },
];

const CORE_PILLARS = [
  {
    tag: 'Pillar 01',
    title: 'Wellness & Intentional Living',
    points: [
      'Wellness assessment',
      'Wellness score & reflection',
      'Yoga / meditation / therapies',
      'Retreats & experiences',
      'Burnout awareness',
    ],
    image: '/images/image-100.jpg',
    to: '/wellness',
  },
  {
    tag: 'Pillar 02',
    title: 'Spaces, Stay & Hospitality',
    points: [
      'Stays & coliving',
      'Coworking',
      'Cafés',
      'Partner spaces',
      'Availability & enquiry flow',
    ],
    image: '/images/image-35.jpg',
    to: '/colive',
  },
  {
    tag: 'Pillar 03',
    title: 'Community & Engagement',
    points: [
      'Nomlyi Circle',
      'Events & workshops',
      'Group journeys',
      'Referrals & rewards',
      'Continuous engagement',
    ],
    image: '/images/image-81.jpg',
    to: '/events',
  },
  {
    tag: 'Pillar 04',
    title: 'Nomlyi One Membership',
    points: [
      'Profile',
      'Private journal',
      'Participation reflection',
      'Loyalty / benefits',
      'Repeat journey building',
    ],
    image: '/images/image-124.jpg',
    to: '/membership',
  },
];

export function ExperienceJourneyBand() {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = JOURNEY_STEPS[activeIdx];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-20">
      {/* 8-Step Experience Journey — Horizontal Progression + Editorial Stage */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-[var(--accent)]">
              Experience journey, 01 to 08
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-ink">
              One continuous rhythm from discovery to belonging
            </h2>
          </div>
          <Link
            to={current.to}
            className="inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 py-2.5 text-xs font-heading font-semibold hover:bg-papaya-700 transition-colors self-start"
          >
            <span>{current.cta}</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        {/* Horizontal 8-step progression strip */}
        <div
          role="tablist"
          aria-label="Experience journey steps"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 border border-line divide-x divide-y lg:divide-y-0 divide-line bg-[var(--surface-raised)] rounded-2xl overflow-hidden"
        >
          {JOURNEY_STEPS.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={step.num}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(idx)}
                className={`relative p-3.5 text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-1.5 ${
                  active ? 'bg-cream-deep/80' : 'hover:bg-cream-deep/35'
                }`}
              >
                <span
                  className={`font-heading text-xs font-bold tabular-nums ${
                    active ? 'text-[var(--accent)]' : 'text-ink-500'
                  }`}
                >
                  {step.num}
                </span>
                <span
                  className={`font-heading text-xs font-semibold leading-snug line-clamp-2 ${
                    active ? 'text-ink' : 'text-ink-700'
                  }`}
                >
                  {step.title}
                </span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Full-width 12-column photo + narrative stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.num}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.2, ease: EASE_OUT }}
            className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden shadow-[var(--shadow-soft)] grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] w-full overflow-hidden bg-cream-deep">
              <SafeImage
                src={current.image}
                alt={`${current.title} — ${current.sub}`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                  Step {current.num} · {current.sub}
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-ink">
                  {current.title}
                </h3>
                <p className="text-sm sm:text-base text-ink-700 leading-relaxed">
                  {current.detail}
                </p>

                <ul className="pt-2 space-y-2 text-xs sm:text-sm text-ink-700">
                  {current.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-palm shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveIdx((i) => (i - 1 + JOURNEY_STEPS.length) % JOURNEY_STEPS.length)}
                    className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-ink-700 hover:border-ink/40 hover:text-ink transition-colors cursor-pointer"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((i) => (i + 1) % JOURNEY_STEPS.length)}
                    className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-ink-700 hover:border-ink/40 hover:text-ink transition-colors cursor-pointer"
                  >
                    Next →
                  </button>
                </div>
                <Link
                  to={current.to}
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
                >
                  <span>{current.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 4 Core Platform Pillars */}
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-[var(--accent)]">Nomlyi core platform</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-ink">
              Four pillars powering intentional living
            </h2>
          </div>
          <Link
            to="/ecosystem"
            className="inline-flex items-center gap-1.5 text-sm font-heading font-medium text-ink hover:text-[var(--accent)] transition-colors"
          >
            <span>View full ecosystem architecture</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CORE_PILLARS.map((pillar, i) => (
            <motion.div
              key={pillar.tag}
              initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(16px)' }}
              whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: prefersReduced ? 0 : 0.4, delay: prefersReduced ? 0 : i * 0.05, ease: EASE_OUT }}
            >
              <Link
                to={pillar.to}
                className="group flex flex-col h-full rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden hover:border-ink/30 transition-colors duration-200 shadow-xs"
              >
                <div className="h-48 overflow-hidden bg-cream-deep">
                  <SafeImage
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <span className="inline-block text-xs font-semibold text-[var(--accent)]">
                      {pillar.tag}
                    </span>
                    <h3 className="font-heading text-lg font-semibold text-ink leading-snug">
                      {pillar.title}
                    </h3>
                    <ul className="space-y-1.5 text-xs text-ink-700">
                      {pillar.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-[var(--accent)] shrink-0" aria-hidden="true" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-ink group-hover:text-[var(--accent)] transition-colors">
                    <span>Explore pillar</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

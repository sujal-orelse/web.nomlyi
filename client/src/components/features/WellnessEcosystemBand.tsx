import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Moon, Leaf, Wind, SmartphoneNfc, Sun, Laptop, Sparkles, ArrowRight } from 'lucide-react';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const WELLNESS_PILLARS = [
  {
    title: 'Sleep & Circadian',
    subtitle: 'Rest Deeply',
    desc: 'Blackout acoustic suites, natural ventilation, and evening wind-down lighting.',
    icon: Moon,
    image: '/images/image-12.jpg',
  },
  {
    title: 'Nutrition & Ayurveda',
    subtitle: 'Nourish Naturally',
    desc: 'Seasonal farm-to-table meals, herbal infusions, and gut-friendly daily menus.',
    icon: Leaf,
    image: '/images/image-63.jpg',
  },
  {
    title: 'Movement & Breathwork',
    subtitle: 'Move Mindfully',
    desc: 'Sunrise yoga, forest trails, and guided breathwork calibrated for remote workers.',
    icon: Wind,
    image: '/images/image-100.jpg',
  },
  {
    title: 'Digital Detox',
    subtitle: 'Disconnect to Reconnect',
    desc: 'Phone-free courtyard hours, cold plunges, and analog evening circles.',
    icon: SmartphoneNfc,
    image: '/images/image-112.jpg',
  },
];

const DAILY_RHYTHM = [
  {
    time: 'Morning',
    title: 'Ground & Awaken',
    desc: 'Sunrise breathwork, yoga, and nervous-system grounding before opening your laptop.',
    icon: Sun,
  },
  {
    time: 'Midday',
    title: 'Focus & Flow',
    desc: 'Deep work in sunlit acoustic studios paired with seasonal, nourishing meals.',
    icon: Laptop,
  },
  {
    time: 'Afternoon',
    title: 'Restore & Explore',
    desc: 'Guided forest trails, ocean walks, and screen-free herbal tea breaks.',
    icon: Wind,
  },
  {
    time: 'Evening',
    title: 'Unwind & Connect',
    desc: 'Sound baths, courtyard suppers, and restorative digital-sunset rituals.',
    icon: Sparkles,
  },
];

const RESET_PROGRAMS = [
  {
    days: '7-Day Reset',
    title: 'Recharge Your Energy',
    desc: 'A focused week of circadian alignment, clean nutrition, and deep-work cadence.',
    image: '/images/image-100.jpg',
  },
  {
    days: '14-Day Deepen',
    title: 'Build Your Rhythm',
    desc: 'Two weeks to build sustainable movement, breathwork, and digital-sunset habits.',
    image: '/images/image-63.jpg',
  },
  {
    days: '28-Day Transform',
    title: 'Shift Your Baseline',
    desc: 'A full-month residency combining coastal or mountain living with Nomi AI tracking.',
    image: '/images/image-112.jpg',
  },
];

export function WellnessEcosystemBand() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">
      {/* 1. Our Wellness Pillars */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-[var(--accent)]">The Nomlyi Ecosystem</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
              Built on four quiet foundations.
            </h2>
            <p className="text-sm text-[var(--ink-muted)] max-w-xl">
              No rigid bootcamps. Just simple, sustainable practices woven gently into your everyday stay.
            </p>
          </div>
          <Link
            to="/wellness"
            className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-[var(--accent)] hover:underline self-start"
          >
            <span>Explore your wellness score</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WELLNESS_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : idx * 0.06, ease: EASE_OUT }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col transition-colors hover:border-[var(--accent)]/40"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[var(--surface-raised)]">
                  <img
                    src={pillar.image}
                    alt={pillar.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                    <Icon className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-[var(--ink)]">{pillar.title}</h3>
                    <p className="text-xs font-medium text-[var(--accent)]">{pillar.subtitle}</p>
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{pillar.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 2. Your Daily Rhythm */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: prefersReduced ? 0 : 0.5, ease: EASE_OUT }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--accent)]">Work + Recovery Loop</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
            Your Daily Rhythm
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DAILY_RHYTHM.map((slot) => {
            const Icon = slot.icon;
            return (
              <div key={slot.time} className="flex items-start gap-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {slot.time}
                  </p>
                  <h3 className="font-heading text-lg font-semibold text-[var(--ink)]">{slot.title}</h3>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{slot.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* 3. Choose Your Reset */}
      <div className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[var(--accent)]">Structured Programs</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            Choose Your Reset
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {RESET_PROGRAMS.map((program, idx) => (
            <motion.div
              key={program.days}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: prefersReduced ? 0 : 0.5, delay: prefersReduced ? 0 : idx * 0.08, ease: EASE_OUT }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
            >
              <Link
                to="/wellness"
                className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex flex-col justify-end min-h-[260px] p-6 text-white"
              >
              <img
                src={program.image}
                alt={program.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/15"
              />
              <div className="relative z-10 space-y-1.5">
                <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-semibold">
                  {program.days}
                </span>
                <h3 className="font-heading text-2xl font-semibold">{program.title}</h3>
                <p className="text-sm text-white/85 leading-relaxed">{program.desc}</p>
              </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

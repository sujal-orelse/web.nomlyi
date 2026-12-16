import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Clock, Volume2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { COWORK_STUDIO_ZONES } from '@/lib/houseRhythm';
import { formatInr } from '@/lib/formatters';

type PassRateView = 'day' | 'weekly' | 'monthly';

export function CoworkPage() {
  const [searchParams] = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openCowork } = useDrawers();

  const initialDest = searchParams.get('destination') || 'all';
  const initialDesk = searchParams.get('deskType') || 'all';
  const passMode = searchParams.get('pass') === 'day';

  const [destSlug, setDestSlug] = useState(initialDest);
  const [deskType, setDeskType] = useState(initialDesk);
  const [passRateView, setPassRateView] = useState<PassRateView>('day');
  const [activeZoneId, setActiveZoneId] = useState<string>(COWORK_STUDIO_ZONES[0].id);

  const destinations = data?.destinations || [];
  const coworkSpaces = data?.coworkSpaces || [];

  const filtered = useMemo(() => {
    return coworkSpaces.filter((c) => {
      if (destSlug !== 'all') {
        const dest = destinations.find((d) => d.slug === destSlug || d.id === destSlug);
        if (dest && c.destinationId !== dest.id) return false;
      }
      if (deskType !== 'all' && c.deskType !== deskType) return false;
      return true;
    });
  }, [coworkSpaces, destinations, destSlug, deskType]);

  const activeZone = useMemo(
    () => COWORK_STUDIO_ZONES.find((z) => z.id === activeZoneId) || COWORK_STUDIO_ZONES[0],
    [activeZoneId]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-14">
      {/* Editorial Split Hero */}
      <section className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-8 sm:p-10 md:p-12 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-heading font-semibold text-[var(--accent)]">
              Coworking Studios
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink leading-[1.06] tracking-tight">
              Architectural studios engineered for uninterrupted focus.
            </h1>
            <p className="text-base text-ink-700 leading-relaxed max-w-xl">
              Book a single quiet oak desk by the day, week, or month, or reserve an enclosed acoustic studio for your visiting product team.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {/* Studio Pass Rate Switcher */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-heading font-semibold text-ink-500">
                Show studio rates as
              </p>
              <div
                role="group"
                aria-label="Coworking pass rate view"
                className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-line bg-cream-deep p-1"
              >
                {(
                  [
                    { id: 'day', label: 'Day Pass' },
                    { id: 'weekly', label: 'Weekly Sprint' },
                    { id: 'monthly', label: 'Monthly Dedicated' },
                  ] as const
                ).map((opt) => {
                  const active = passRateView === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPassRateView(opt.id)}
                      className={`relative px-3.5 py-2 rounded-xl text-xs font-heading font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : 'cowork-rate-mode'}
                          transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[var(--surface-raised)] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => openCowork({ deskType: 'Coworking space' })}>
                Reserve a desk
              </Button>
              <Link to="/plan-with-nomi">
                <Button variant="secondary">Plan with Nomi</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col border-t lg:border-t-0 lg:border-l border-line">
          <div className="flex-1 aspect-[16/10] lg:aspect-auto bg-cream-deep overflow-hidden">
            <img
              src="/media/work/ergonomic-desks.jpg"
              alt="Ergonomic oak coworking desks with natural daylight at Nomlyi"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-3 divide-x divide-line border-t border-line bg-cream/40 text-left">
            <div className="p-4">
              <p className="text-[11px] font-medium text-ink-500">Dual Fiber</p>
              <p className="font-heading text-sm font-bold text-ink mt-0.5 tabular-nums">250–300 Mbps</p>
            </div>
            <div className="p-4">
              <p className="text-[11px] font-medium text-ink-500">Studio Hours</p>
              <p className="font-heading text-sm font-bold text-ink mt-0.5 tabular-nums">08:00–22:00</p>
            </div>
            <div className="p-4">
              <p className="text-[11px] font-medium text-ink-500">Call Booths</p>
              <p className="font-heading text-sm font-bold text-ink mt-0.5">Included</p>
            </div>
          </div>
        </div>
      </section>

      {passMode && (
        <div className="rounded-3xl bg-marigold text-ink p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-ink/10">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-heading font-bold ">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Day Pass Selected
            </span>
            <p className="font-heading text-lg font-bold">
              Drop in for 08:00–22:00 studio access with espresso & call booth credits.
            </p>
          </div>
          <Button
            variant="forest"
            size="sm"
            onClick={() => openCowork({ deskType: 'Coworking space' })}
          >
            Reserve Day Pass
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { slug: 'all', label: 'All locations' },
              ...destinations.map((d) => ({ slug: d.slug, label: d.name })),
            ]
          ).map((loc) => {
            const active = destSlug === loc.slug;
            return (
              <button
                key={loc.slug}
                type="button"
                onClick={() => setDestSlug(loc.slug)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-white' : 'bg-cream-deep text-ink-700 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'cowork-loc-filter'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-ink"
                  />
                )}
                <span className="relative z-10">{loc.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'Coworking space', 'Private office'].map((dt) => {
            const active = deskType === dt;
            return (
              <button
                key={dt}
                type="button"
                onClick={() => setDeskType(dt)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-ink' : 'bg-cream-deep text-ink-700 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'cowork-desk-filter'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-papaya"
                  />
                )}
                <span className="relative z-10">{dt === 'all' ? 'All workspaces' : dt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Spaces Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filtered.map((space, idx) => {
          const dest = destinations.find((d) => d.id === space.destinationId);
          const weeklyRate = Math.round(space.dayPassInr * 5);
          const primaryPrice =
            passRateView === 'day'
              ? { amount: space.dayPassInr, unit: '/day', secondary: `${formatInr(space.monthlyDeskInr)}/month dedicated` }
              : passRateView === 'weekly'
                ? { amount: weeklyRate, unit: '/week', secondary: `${formatInr(space.dayPassInr)}/day drop-in · 6h call pods` }
                : { amount: space.monthlyDeskInr, unit: '/month', secondary: `${formatInr(space.dayPassInr)}/day · 24/7 keycard` };

          return (
            <motion.article
              key={space.id}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.36, delay: prefersReduced ? 0 : idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-300"
            >
              <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                <Picture
                  src={space.image}
                  alt={space.name}
                  caption={space.name}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-ink-500">
                    <span>{dest?.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{space.deskType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-heading font-semibold text-palm">
                      {space.seatsAvailable} seats available
                    </span>
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-ink">{space.name}</h2>
                  <p className="text-sm text-ink-700 leading-relaxed">{space.summary}</p>
                  <div className="flex items-center gap-2 text-xs text-ink-500 pt-1">
                    <Clock className="w-3.5 h-3.5 text-[#006E6E]" aria-hidden="true" />
                    <span>{space.hours}</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    {space.amenities.map((am) => (
                      <li key={am} className="flex items-center gap-1.5 text-xs text-ink">
                        <Check className="w-3.5 h-3.5 text-palm shrink-0" aria-hidden="true" />
                        <span>{am}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-line flex items-center justify-between gap-4">
                  <div className="overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`${space.id}-${passRateView}`}
                        initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
                        transition={{ duration: prefersReduced ? 0 : 0.16 }}
                      >
                        <p className="font-heading text-lg font-bold text-ink tabular-nums">
                          {formatInr(primaryPrice.amount)}
                          <span className="text-xs font-sans font-normal text-ink-500">
                            {primaryPrice.unit}
                          </span>
                        </p>
                        <p className="font-heading text-xs text-ink-500 tabular-nums">
                          {primaryPrice.secondary}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <Button
                    onClick={() =>
                      openCowork({ destinationId: space.destinationId, deskType: space.deskType })
                    }
                  >
                    Enquire workspace
                  </Button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Interactive Studio Architecture & Acoustic Zones */}
      <section className="space-y-6 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-xl space-y-1.5">
            <p className="text-xs font-semibold  text-[var(--accent)]">
              Studio Architecture
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              Four zones tuned to how your workday actually flows.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Studio workspace zones"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-cream-deep/75 p-1.5"
          >
            {COWORK_STUDIO_ZONES.map((zone) => {
              const active = zone.id === activeZone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveZoneId(zone.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-colors ${
                    active ? 'text-white' : 'text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'cowork-zone-tab'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-ink"
                    />
                  )}
                  <span className="relative z-10">{zone.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeZone.id}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-cream-deep">
              <Picture
                src={activeZone.image}
                alt={activeZone.label}
                biome={activeZone.biome}
                caption={activeZone.label}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-xl bg-cream-deep px-3 py-1.5 text-xs font-heading font-semibold text-ink">
                  <Volume2 className="w-3.5 h-3.5 text-palm shrink-0" aria-hidden="true" />
                  <span>{activeZone.acousticRating}</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-ink leading-snug">
                  {activeZone.headline}
                </h3>
                <p className="text-sm text-ink-700 leading-relaxed">{activeZone.summary}</p>
                <ul className="space-y-2 pt-1">
                  {activeZone.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-2 text-sm text-ink">
                      <Check className="w-4 h-4 text-palm shrink-0" aria-hidden="true" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-line">
                <Button onClick={() => openCowork({ deskType: 'Coworking space' })}>
                  Book this studio environment
                </Button>
                <Link
                  to="/destinations"
                  className="link-draw inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-[var(--accent)] ml-1"
                >
                  <span>Inspect houses</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Desk Plan Comparison Table */}
      <section className="space-y-5 pt-2">
        <div>
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Pass Comparison
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1">
            Compare coworking tiers
          </h2>
        </div>

        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden">
          <div className="md:hidden divide-y divide-line">
            {[
              {
                plan: 'Day Pass',
                rate: '₹800 – ₹950 / day',
                hours: '08:00 – 22:00',
                perks: 'Hot desk + shared espresso bar',
                deskType: 'Coworking space' as const,
              },
              {
                plan: 'Weekly Sprint Pass',
                rate: '₹4,200 / week',
                hours: '24/7 Keycard',
                perks: '6 hrs call booth booking included',
                deskType: 'Coworking space' as const,
              },
              {
                plan: 'Dedicated Monthly Desk',
                rate: '₹9,800 – ₹12,500 / mo',
                hours: '24/7 Keycard',
                perks: 'Fixed oak desk + locker + monitor dock',
                deskType: 'Coworking space' as const,
              },
              {
                plan: 'Private Team Studio',
                rate: '₹42,000 / mo (6–10 seats)',
                hours: '24/7 Private Key',
                perks: '4K display + whiteboards + acoustic glass',
                deskType: 'Private office' as const,
              },
            ].map((row) => (
              <div key={row.plan} className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-base font-bold text-ink">{row.plan}</p>
                    <p className="font-heading text-xs font-semibold text-[var(--accent)] tabular-nums mt-0.5">
                      {row.rate}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-ink-500 shrink-0">{row.hours}</span>
                </div>
                <p className="text-xs text-ink-700">{row.perks}</p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  onClick={() => openCowork({ deskType: row.deskType })}
                >
                  Enquire
                </Button>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-deep text-xs  text-ink-700">
                <tr>
                  <th className="py-4 px-5">Plan</th>
                  <th className="py-4 px-5">Typical Rate</th>
                  <th className="py-4 px-5">Access Window</th>
                  <th className="py-4 px-5">Call Pods & Monitors</th>
                  <th className="py-4 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  {
                    plan: 'Day Pass',
                    rate: '₹800 – ₹950 / day',
                    hours: '08:00 – 22:00',
                    perks: 'Hot desk + shared espresso bar',
                    deskType: 'Coworking space' as const,
                  },
                  {
                    plan: 'Weekly Sprint Pass',
                    rate: '₹4,200 / week',
                    hours: '24/7 Keycard',
                    perks: '6 hrs call booth booking included',
                    deskType: 'Coworking space' as const,
                  },
                  {
                    plan: 'Dedicated Monthly Desk',
                    rate: '₹9,800 – ₹12,500 / mo',
                    hours: '24/7 Keycard',
                    perks: 'Fixed oak desk + locker + monitor dock',
                    deskType: 'Coworking space' as const,
                  },
                  {
                    plan: 'Private Team Studio',
                    rate: '₹42,000 / mo (6–10 seats)',
                    hours: '24/7 Private Key',
                    perks: '4K display + whiteboards + acoustic glass',
                    deskType: 'Private office' as const,
                  },
                ].map((row) => (
                  <tr key={row.plan} className="hover:bg-cream/60">
                    <td className="py-4 px-5 font-heading font-bold text-ink">{row.plan}</td>
                    <td className="py-4 px-5 font-heading text-xs font-semibold text-ink tabular-nums">
                      {row.rate}
                    </td>
                    <td className="py-4 px-5 text-xs text-ink-700">{row.hours}</td>
                    <td className="py-4 px-5 text-xs text-ink-700">{row.perks}</td>
                    <td className="py-4 px-5 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openCowork({ deskType: row.deskType })}
                      >
                        Enquire
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Photo-led Coworker Weekly Social & Skillshare Inclusions */}
      <section className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[260px] overflow-hidden bg-cream-deep">
          <Picture
            src="/media/community/game-night.jpg"
            alt="Coworking members unwinding at dusk community table"
            biome="community"
            caption="Weekly House Rhythm"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div className="lg:col-span-7 p-7 sm:p-9 bg-cream-deep/55 flex flex-col justify-center space-y-4">
          <p className="text-xs font-heading font-bold  text-[var(--accent)]">
            Included with every pass
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            More than a desk: join our weekly house rhythm.
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Day-pass and monthly coworking members get full access to Tuesday Skillshare Lunch & Learns, Wednesday Dusk Chai Hours, and Friday Builders Masterminds.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button onClick={() => openCowork({ deskType: 'Coworking space' })}>
              Book a studio trial day
            </Button>
            <Link to="/events">
              <Button variant="secondary">
                <span>View house calendar</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

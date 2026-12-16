import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Wifi } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { calculateColivePlusValue } from '@/lib/houseRhythm';
import { formatInr } from '@/lib/formatters';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const MEMBERSHIP_PASS_PILLARS = [
  {
    title: 'Multi-house seasonal hopping',
    summary: 'Move fluidly between coastal Goa, Himachal cedar ridges, and Varkala cliffs with 15% member savings stacked on stays.',
    image: '/media/goa/rooftop-work.jpg',
    biome: 'goa' as const,
    meta: 'Anjuna · Bir · Varkala',
  },
  {
    title: '24/7 studio & monitor privileges',
    summary: 'Keycard access across every ergonomic focus hall year round—even when staying off-site with friends or family.',
    image: '/media/work/ergonomic-desks.jpg',
    biome: 'work' as const,
    meta: 'Dual 300 Mbps fiber · Call pods',
  },
  {
    title: 'Shared courtyard rituals',
    summary: 'Bring up to 2 guests to acoustic studios monthly plus priority seats at Thursday suppers and founder demos.',
    image: '/media/community/dinner-long-table.jpg',
    biome: 'community' as const,
    meta: 'Weekly dinners & luggage storage',
  },
] as const;

const NIGHT_OPTIONS = [14, 28, 56, 84] as const;

export function MembershipPage() {
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openBooking, openNewsletter } = useDrawers();
  const [tierMode, setTierMode] = useState<'annual' | 'lifetime'>('annual');
  const [plannedNights, setPlannedNights] = useState<number>(56);

  const settings = data?.settings;
  const destinations = data?.destinations || [];
  const monthly = settings?.membershipMonthlyInr || 36000;
  const annual = settings?.membershipAnnualInr || 9500;

  const valueBreakdown = useMemo(
    () =>
      calculateColivePlusValue({
        nightsPerYear: plannedNights,
        avgNightlyInr: 1750,
        annualFeeInr: tierMode === 'annual' ? annual : 32000,
      }),
    [plannedNights, annual, tierMode]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">
      {/* Photo-led Split Hero */}
      <section className="rounded-3xl border border-line bg-cream-deep/65 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 sm:p-10 md:p-12 flex flex-col justify-center space-y-5">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Nomlyi One Membership · Colive+ Pass
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink leading-[1.08]">
            One pass across every coastal & mountain house.
          </h1>
          <p className="text-base text-ink-700 leading-relaxed max-w-xl">
            Built for remote engineers, founders, and intentional travelers who split their year between Goa, Bir, and Varkala. Includes your private reflection journal, wellness score tracking, 15% Colive+ stay savings, and repeat trail building.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button magnetic onClick={() => openBooking({ nights: 28, voucherCode: 'LONGSTAY20' })}>
              Request stay with member code
            </Button>
            <Link to="/account/bookings">
              <Button variant="secondary">Open Nomlyi One Journal</Button>
            </Link>
            <Button variant="secondary" onClick={openNewsletter}>
              Join waitlist
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[380px] overflow-hidden bg-cream-deep">
          <Picture
            src="/media/hero/goa-courtyard.jpg"
            alt="Sunlit Anjuna courtyard palms at Nomlyi"
            biome="goa"
            caption="Anjuna · Bir · Varkala"
            className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
            eager
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent"
          />
          <div className="absolute bottom-5 left-5 right-5 text-white flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-heading font-semibold  text-marigold">
                Year-round keycard
              </p>
              <p className="font-heading text-lg font-bold">Goa · Himachal · Kerala</p>
            </div>
            <span className="text-xs font-heading font-semibold tabular-nums text-white/90">
              15% off stays
            </span>
          </div>
        </div>
      </section>

      {/* Photo-led Member Architecture Pillars */}
      <section className="space-y-6">
        <div className="max-w-xl space-y-1.5">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Member Privileges
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Designed around how remote residents actually travel.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MEMBERSHIP_PASS_PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.title}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: prefersReduced ? 0 : 0.36, delay: prefersReduced ? 0 : idx * 0.06, ease: EASE_OUT_EXPO }}
              className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-300"
            >
              <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                <Picture
                  src={pillar.image}
                  alt={pillar.title}
                  biome={pillar.biome}
                  caption={pillar.meta}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6 space-y-2 flex-1">
                <p className="text-xs font-medium text-ink-500">{pillar.meta}</p>
                <h3 className="font-heading text-xl font-bold text-ink">{pillar.title}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{pillar.summary}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Interactive Annual Value & Break-Even Calculator */}
      <section className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Membership Estimator
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            How many nights do you plan to stay this year?
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Colive+ breaks even automatically after roughly {valueBreakdown.breakEvenNights} coastal or mountain nights on the annual pass. Select your yearly cadence to preview savings.
          </p>
          <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Estimated annual nights">
            {NIGHT_OPTIONS.map((n) => {
              const active = plannedNights === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPlannedNights(n)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-colors tabular-nums ${
                    active ? 'text-white' : 'bg-cream-deep text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'membership-nights-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-ink"
                    />
                  )}
                  <span className="relative z-10">{n} nights / yr</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-line bg-cream-deep/65 p-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-700">
            <span>Estimated stay savings (15%)</span>
            <span className="tabular-nums font-heading text-ink">{plannedNights} nights</span>
          </div>
          <div className="overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${plannedNights}-${tierMode}`}
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReduced ? 0 : 0.18 }}
                className="font-heading text-3xl font-bold text-palm tabular-nums"
              >
                {formatInr(valueBreakdown.grossStaySavingsInr)} saved
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="pt-3 border-t border-line space-y-1.5 text-xs">
            <div className="flex justify-between text-ink-700">
              <span>Standard annual total</span>
              <span className="tabular-nums font-semibold">{formatInr(valueBreakdown.grossStayCostInr)}</span>
            </div>
            <div className="flex justify-between font-semibold text-ink">
              <span>Net after {tierMode === 'annual' ? 'annual' : 'lifetime'} fee</span>
              <span className={`tabular-nums ${valueBreakdown.paysForItself ? 'text-palm' : 'text-[var(--accent)]'}`}>
                {valueBreakdown.netAnnualBenefitInr >= 0
                  ? `+${formatInr(valueBreakdown.netAnnualBenefitInr)} net gain`
                  : `${formatInr(Math.abs(valueBreakdown.netAnnualBenefitInr))} to break even`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Photo-Led Tier Cards */}
      <section className="space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs font-semibold  text-[var(--accent)]">
              Residency Tiers
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1">
              Choose how you travel with Nomlyi
            </h2>
          </div>
          <div className="inline-flex items-center gap-1 rounded-2xl bg-cream-deep p-1 border border-line">
            {(['annual', 'lifetime'] as const).map((mode) => {
              const active = tierMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTierMode(mode)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'membership-page-billing-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[var(--surface-raised)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10 capitalize">{mode}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
            <div className="aspect-[16/9] overflow-hidden bg-cream-deep relative">
              <Picture
                src="/media/goa/room-1.jpg"
                alt="Single-house flexible courtyard room in Goa"
                biome="goa"
                caption="Flexible single-house residency"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
              />
              <span className="absolute bottom-4 left-6 text-xs font-heading font-semibold  text-white/95">
                Flexible Pass · Single Stays
              </span>
            </div>

            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h3 className="font-heading text-2xl font-bold text-ink">Colive+ Quarterly</h3>
                <p className="font-heading text-3xl font-bold text-ink tabular-nums">
                  {formatInr(monthly)}
                  <span className="text-sm font-sans text-ink-500 font-normal">/mo stay avg</span>
                </p>
                <ul className="space-y-2.5 pt-2">
                  {[
                    '10% off 14+ night stays in Goa, Bir & Varkala (code NOMLYI10)',
                    'Unlimited coworking drop-ins during active residency',
                    'Priority window 30 days ahead of seasonal openings',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-ink-700">
                      <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="secondary" onClick={() => openBooking({ voucherCode: 'NOMLYI10' })}>
                Request stay with NOMLYI10
              </Button>
            </div>
          </article>

          <article className="group rounded-3xl bg-indigo-night text-white overflow-hidden flex flex-col justify-between shadow-xl">
            <div className="aspect-[16/9] overflow-hidden bg-indigo-night relative">
              <Picture
                src="/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06__2__ec7e9a4d.jpeg"
                alt="Heated forest geodesic dome glowing under Himalayan deodar pines"
                biome="himachal"
                caption="All-house multi-season residency"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-indigo-night via-indigo-night/25 to-transparent"
              />
              <span className="absolute bottom-4 left-6 text-xs font-heading font-semibold  text-marigold">
                {tierMode === 'annual' ? 'Annual Residence · 15% Off' : 'Lifetime Founder Pass · 15% Off'}
              </span>
            </div>

            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h3 className="font-heading text-2xl font-bold">
                  Colive+ {tierMode === 'annual' ? 'Annual' : 'Lifetime'}
                </h3>
                <div className="overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={tierMode}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: prefersReduced ? 0 : 0.18 }}
                      className="font-heading text-3xl font-bold tabular-nums text-marigold"
                    >
                      {tierMode === 'annual' ? formatInr(annual) : '₹32,000'}
                      <span className="text-sm font-sans text-white/75 font-normal">
                        {tierMode === 'annual' ? '/year' : ' one-time'}
                      </span>
                    </motion.p>
                  </AnimatePresence>
                </div>
                <ul className="space-y-2.5 pt-2">
                  {[
                    '20% off monthly 28+ night stays (code LONGSTAY20)',
                    'Complimentary 27" monitor & ergonomic kit reservation',
                    '2 guest day-passes per month + luggage storage between seasons',
                    'Direct concierge line & complimentary airport pickup once per quarter',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-white/85">
                      <Check className="w-4 h-4 text-marigold shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => openBooking({ nights: 28, voucherCode: 'LONGSTAY20' })}
                  className="flex-1"
                >
                  Book with LONGSTAY20
                </Button>
                <Button variant="secondary" onClick={openNewsletter}>
                  Join waitlist
                </Button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Houses Included Under Colive+ */}
      {destinations.length > 0 && (
        <section className="space-y-6 pt-4 border-t border-line">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold  text-[var(--accent)]">
                Included Houses
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1">
                One keycard opens every door
              </h2>
            </div>
            <Link
              to="/destinations"
              className="link-draw inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-[var(--accent)] whitespace-nowrap"
            >
              <span>All destinations</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:shadow-md transition-[transform,background-color,border-color,color,opacity] duration-300"
              >
                <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                  <Picture
                    src={dest.heroImage}
                    alt={dest.name}
                    caption={dest.region}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-ink group-hover:text-[var(--accent)] transition-colors">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-ink-700 mt-0.5">{dest.region}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-heading font-semibold text-palm tabular-nums">
                    <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                    {dest.wifiMbps}M
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

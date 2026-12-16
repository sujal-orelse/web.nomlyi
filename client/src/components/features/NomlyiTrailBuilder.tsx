import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Compass, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RouteLine } from '@/graphics';
import { Button } from '@/components/ui/Button';
import { DateRangePopover } from '@/components/ui/DateRangePopover';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { calculateTrailPricing } from '@/lib/bookingLogic';
import { defaultFutureDate, formatInr } from '@/lib/formatters';
import { getHouseTheme } from '@/config/site';

interface TrailLeg {
  id: string;
  destinationId: string;
  nights: number;
}

export interface TrailPresetSignal {
  key: number;
  legs: ReadonlyArray<{ destinationId: string; nights: number }>;
}

export function NomlyiTrailBuilder({
  compact = false,
  presetSignal,
}: {
  compact?: boolean;
  presetSignal?: TrailPresetSignal | null;
}) {
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openBooking } = useDrawers();
  const destinations = data?.destinations || [];

  const [legs, setLegs] = useState<TrailLeg[]>([
    { id: 'leg-1', destinationId: 'dest-goa', nights: 14 },
    { id: 'leg-2', destinationId: 'dest-bir', nights: 14 },
  ]);
  const [startDate, setStartDate] = useState(defaultFutureDate(21));
  const [includeColivePlus, setIncludeColivePlus] = useState(true);

  useEffect(() => {
    if (!presetSignal || presetSignal.legs.length < 2) return;
    setLegs(
      presetSignal.legs.slice(0, 3).map((item, idx) => ({
        id: `preset-${presetSignal.key}-${idx}`,
        destinationId: item.destinationId,
        nights: item.nights,
      }))
    );
  }, [presetSignal]);

  const enrichedLegs = useMemo(() => {
    return legs
      .map((leg) => {
        const dest =
          destinations.find((d) => d.id === leg.destinationId) || destinations[0];
        if (!dest) return null;
        return {
          ...leg,
          dest,
          nightlyRateInr: dest.nightlyFromInr || Math.round(dest.monthlyFromInr / 28),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [legs, destinations]);

  const pricing = useMemo(
    () =>
      calculateTrailPricing(
        enrichedLegs.map((l) => ({
          destinationId: l.dest.id,
          destinationName: l.dest.name,
          nightlyRateInr: l.nightlyRateInr,
          nights: l.nights,
        })),
        includeColivePlus
      ),
    [enrichedLegs, includeColivePlus]
  );

  function addLeg() {
    if (legs.length >= 3 || destinations.length === 0) return;
    const unused = destinations.find((d) => !legs.some((l) => l.destinationId === d.id)) || destinations[2] || destinations[0];
    setLegs((prev) => [
      ...prev,
      { id: `leg-${Date.now()}`, destinationId: unused.id, nights: 14 },
    ]);
  }

  function removeLeg(id: string) {
    if (legs.length <= 2) return;
    setLegs((prev) => prev.filter((l) => l.id !== id));
  }

  function moveLeg(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= legs.length) return;
    setLegs((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function updateLegDest(id: string, destinationId: string) {
    setLegs((prev) => prev.map((l) => (l.id === id ? { ...l, destinationId } : l)));
  }

  function updateLegNights(id: string, nights: number) {
    setLegs((prev) =>
      prev.map((l) => (l.id === id ? { ...l, nights: Math.max(7, Math.min(60, nights)) } : l))
    );
  }

  function handleRequestTrail() {
    const firstLeg = enrichedLegs[0];
    if (!firstLeg) return;
    const summaryText = enrichedLegs
      .map((l, idx) => `Stop ${idx + 1}: ${l.dest.name} (${l.nights} nights)`)
      .join(' → ');
    openBooking({
      destinationId: firstLeg.dest.id,
      checkInDate: startDate,
      nights: pricing.totalNights,
      voucherCode: pricing.totalNights >= 28 ? 'LONGSTAY20' : 'NOMLYI10',
    });
    // Note: Drawer displays selected stay details; trail leg summary is ready in quote
    void summaryText;
  }

  if (destinations.length === 0) return null;

  return (
    <div
      className={`rounded-3xl border border-line bg-[var(--surface-raised)] shadow-sm relative ${
        compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-line">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold  text-[var(--accent)]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Nomlyi Trail · Multi-House Sequencer</span>
          </div>
          <h3 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Chain 2 or 3 houses into one seasonal pass.
          </h3>
          <p className="text-sm text-ink-700">
            Reorder stops between coast and mountains. Total nights stack automatically toward 14n, 28n, and Colive+ tiers.
          </p>
        </div>

        <div className="w-full lg:w-64 shrink-0">
          <RouteLine className="w-full h-14" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        <div className="lg:col-span-8 space-y-4">
          <AnimatePresence initial={false}>
            {enrichedLegs.map((leg, idx) => {
              const theme = getHouseTheme(leg.dest.slug);
              return (
                <motion.div
                  layout={!prefersReduced}
                  key={leg.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-line bg-cream/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-heading text-sm font-bold shrink-0"
                      style={{ backgroundColor: theme.accent, color: theme.accentText }}
                    >
                      0{idx + 1}
                    </div>
                    <div className="w-16 h-12 rounded-xl overflow-hidden border border-line shrink-0">
                      <Picture
                        src={leg.dest.heroImage}
                        alt={leg.dest.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`trail-dest-${leg.id}`} className="sr-only">
                        Stop {idx + 1} house
                      </label>
                      <select
                        id={`trail-dest-${leg.id}`}
                        value={leg.dest.id}
                        onChange={(e) => updateLegDest(leg.id, e.target.value)}
                        className="w-full rounded-xl border border-line bg-[var(--surface-raised)] px-3 py-2 text-sm font-heading font-semibold text-ink"
                      >
                        {destinations.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.region})
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-ink-500 mt-1 tabular-nums">
                        {theme.coords} · {formatInr(leg.nightlyRateInr)}/night
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label htmlFor={`trail-nights-${leg.id}`} className="text-xs font-semibold text-ink-700">
                      Nights:
                    </label>
                    <select
                      id={`trail-nights-${leg.id}`}
                      value={leg.nights}
                      onChange={(e) => updateLegNights(leg.id, Number(e.target.value))}
                      className="rounded-xl border border-line bg-[var(--surface-raised)] px-2.5 py-2 text-xs font-heading font-semibold text-ink tabular-nums"
                    >
                      {[7, 14, 21, 28, 42].map((n) => (
                        <option key={n} value={n}>
                          {n} nights
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center border border-line rounded-xl bg-[var(--surface-raised)] p-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveLeg(idx, -1)}
                        aria-label="Move stop up"
                        className="p-1.5 text-ink-700 hover:text-ink disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === enrichedLegs.length - 1}
                        onClick={() => moveLeg(idx, 1)}
                        aria-label="Move stop down"
                        className="p-1.5 text-ink-700 hover:text-ink disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {legs.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeLeg(leg.id)}
                        className="text-xs font-semibold text-danger px-2 py-1 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {legs.length < 3 ? (
              <Button variant="secondary" size="sm" onClick={addLeg}>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add 3rd house stop</span>
              </Button>
            ) : (
              <span className="text-xs font-semibold text-palm inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3-house coastal & mountain circuit complete</span>
              </span>
            )}

            <div className="w-full sm:w-64">
              <DateRangePopover
                label="Trail start date"
                checkInDate={startDate}
                nights={pricing.totalNights}
                nightlyRate={Math.round(pricing.baseTotalInr / Math.max(1, pricing.totalNights))}
                onChange={({ checkInDate: nextDate }) => setStartDate(nextDate)}
                compact
              />
            </div>
          </div>
        </div>

        {/* Trail Price Card */}
        <div className="lg:col-span-4 rounded-2xl border border-line bg-cream-deep/55 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold  text-ink-700">
                Trail Summary
              </span>
              {pricing.totalDiscountPercent > 0 && (
                <span className="rounded-md bg-marigold px-2.5 py-0.5 text-xs font-bold text-ink tabular-nums">
                  -{pricing.totalDiscountPercent}% stacked
                </span>
              )}
            </div>

            <div className="overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${pricing.finalTotalInr}-${pricing.totalNights}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReduced ? 0 : 0.18 }}
                >
                  <p className="font-heading text-3xl font-bold text-ink tabular-nums">
                    {formatInr(pricing.finalTotalInr)}
                  </p>
                  <p className="text-xs text-ink-700 mt-1 tabular-nums">
                    {pricing.totalNights} total nights across {enrichedLegs.length} houses
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="space-y-1.5 pt-3 border-t border-line text-xs">
              <div className="flex justify-between text-ink-700">
                <span>Combined base stay</span>
                <span className="tabular-nums font-semibold">{formatInr(pricing.baseTotalInr)}</span>
              </div>
              <div className="flex justify-between text-palm font-semibold">
                <span>Stacked stay + member savings</span>
                <span className="tabular-nums">-{formatInr(pricing.savingsInr)}</span>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-ink pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={includeColivePlus}
                onChange={(e) => setIncludeColivePlus(e.target.checked)}
                className="accent-papaya cursor-pointer"
              />
              <span>Apply Colive+ 15% multi-house pass</span>
            </label>
          </div>

          <Button size="lg" magnetic className="w-full" onClick={handleRequestTrail}>
            Request this trail
          </Button>
        </div>
      </div>
    </div>
  );
}

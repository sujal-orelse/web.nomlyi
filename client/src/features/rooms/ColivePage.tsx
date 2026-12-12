import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, SlidersHorizontal, ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Picture } from '@/components/ui/Picture';
import { Skeleton } from '@/components/ui/StatusAndCard';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { calculateLongStaySavings } from '@/lib/stayCalculator';
import { defaultFutureDate, formatInr } from '@/lib/formatters';

export function ColivePage() {
  const [searchParams] = useSearchParams();
  const prefersReduced = useReducedMotion();
  const { data, loading } = useSiteData();
  const { openBooking } = useDrawers();

  const initialDest = searchParams.get('destination') || 'all';
  const checkInParam = searchParams.get('checkIn') || defaultFutureDate(14);
  const nightsParam = Number(searchParams.get('nights') || 14);
  const voucherParam = searchParams.get('voucher') || '';

  const [selectedDestSlug, setSelectedDestSlug] = useState(initialDest);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewNights, setPreviewNights] = useState<7 | 14 | 28>(
    nightsParam >= 28 ? 28 : nightsParam >= 14 ? 14 : 7
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [studioPeekIds, setStudioPeekIds] = useState<Record<string, boolean>>({});

  const destinations = data?.destinations || [];
  const rooms = data?.roomTypes || [];
  const coworkSpaces = data?.coworkSpaces || [];

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (selectedDestSlug !== 'all') {
        const dest = destinations.find((d) => d.slug === selectedDestSlug || d.id === selectedDestSlug);
        if (dest && room.destinationId !== dest.id) return false;
      }
      if (selectedCategory !== 'all' && room.category !== selectedCategory) return false;
      return true;
    });
  }, [rooms, destinations, selectedDestSlug, selectedCategory]);

  const compareRooms = useMemo(
    () => rooms.filter((r) => compareIds.includes(r.id)),
    [rooms, compareIds]
  );

  function toggleCompare(roomId: string) {
    setCompareIds((prev) => {
      if (prev.includes(roomId)) return prev.filter((id) => id !== roomId);
      if (prev.length >= 3) return [...prev.slice(1), roomId];
      return [...prev, roomId];
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
            Coliving Rooms
          </p>
          <h1 className="font-heading text-4xl font-bold text-ink">
            Private suites & garden lofts built for long-stay work.
          </h1>
          <p className="text-sm sm:text-base text-ink-700">
            Every booking includes 24/7 ergonomic studio access, dual-fiber internet, housekeeping, and community dinners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {voucherParam && (
            <div className="rounded-xl border border-palm/30 bg-palm/10 px-3.5 py-2 text-xs text-ink font-semibold">
              Voucher <span className="font-heading tracking-wide">{voucherParam}</span> ready to apply
            </div>
          )}
          <Link to="/cowork?pass=day">
            <Button variant="secondary" size="sm">
              Just need a Day Pass?
            </Button>
          </Link>
          {compareIds.length > 0 && (
            <Button variant="forest" size="sm" onClick={() => setCompareOpen(true)}>
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              <span>Compare ({compareIds.length}/3)</span>
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-line bg-white p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 mr-2">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            House:
          </span>
          {(
            [
              { slug: 'all', label: 'All houses' },
              ...destinations.map((d) => ({ slug: d.slug, label: d.name })),
            ]
          ).map((item) => {
            const active = selectedDestSlug === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSelectedDestSlug(item.slug)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-white' : 'bg-cream-deep text-ink-700 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'colive-house-filter'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-ink"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', 'Private Studio', 'En-suite Room', 'Garden Loft'].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-ink' : 'bg-cream-deep text-ink-700 hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'colive-cat-filter'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-papaya"
                  />
                )}
                <span className="relative z-10">{cat === 'all' ? 'All room types' : cat}</span>
              </button>
            );
          })}
        </div>

        {/* Stay Duration Pricing Tier Switcher */}
        <div className="w-full pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-ink-700">
            Preview long-stay rate tier:
          </span>
          <div
            role="group"
            aria-label="Stay duration pricing tier"
            className="inline-flex items-center gap-1 rounded-2xl bg-cream-deep p-1"
          >
            {(
              [
                { nights: 7, label: '7 nights' },
                { nights: 14, label: '14 nights (-12%)' },
                { nights: 28, label: '28 nights (-20%)' },
              ] as const
            ).map((opt) => {
              const active = previewNights === opt.nights;
              return (
                <button
                  key={opt.nights}
                  type="button"
                  onClick={() => setPreviewNights(opt.nights)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-heading font-semibold transition-colors cursor-pointer tabular-nums ${
                    active ? 'text-white' : 'text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'colive-stay-tier'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-palm"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="rounded-3xl border border-line bg-white p-12 text-center space-y-3">
          <p className="font-heading text-xl font-bold text-ink">No rooms match this filter</p>
          <p className="text-sm text-ink-700">Try selecting another house or room category.</p>
          <Button
            variant="secondary"
            onClick={() => {
              setSelectedDestSlug('all');
              setSelectedCategory('all');
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredRooms.map((room, idx) => {
            const dest = destinations.find((d) => d.id === room.destinationId);
            const houseStudio = coworkSpaces.find((c) => c.destinationId === room.destinationId);
            const studioImg = houseStudio?.image || '/media/work/ergonomic-desks.jpg';
            const showingStudio = Boolean(studioPeekIds[room.id]);
            const displaySrc = showingStudio ? studioImg : room.image;
            const isComparing = compareIds.includes(room.id);
            const lowInventory = room.inventory <= 2;
            const effectiveNights = Math.max(room.minNights, previewNights);
            const stayBreakdown = calculateLongStaySavings(room.nightlyRateInr, effectiveNights);

            return (
              <motion.article
                key={room.id}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.34,
                  delay: prefersReduced ? 0 : idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group rounded-3xl border border-line bg-white overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={displaySrc}
                      initial={prefersReduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0 }}
                      transition={{ duration: prefersReduced ? 0 : 0.25 }}
                      className="w-full h-full"
                    >
                      <Picture
                        src={displaySrc}
                        alt={showingStudio ? `${room.name} — Included 24/7 studio` : room.name}
                        caption={showingStudio ? 'Included 24/7 Studio' : room.name}
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <span
                    className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-heading font-bold shadow-xs tabular-nums ${
                      lowInventory ? 'bg-marigold text-ink' : 'bg-white/95 text-ink'
                    }`}
                  >
                    {lowInventory ? `Only ${room.inventory} left` : `${room.inventory} suites open`}
                  </span>
                  <label className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 border border-line px-2.5 py-1 text-xs font-semibold text-ink cursor-pointer shadow-xs">
                    <input
                      type="checkbox"
                      checked={isComparing}
                      onChange={() => toggleCompare(room.id)}
                      className="accent-papaya cursor-pointer"
                    />
                    <span>Compare</span>
                  </label>

                  <div
                    role="group"
                    aria-label={`Photo view for ${room.name}`}
                    className="absolute bottom-3 left-3 inline-flex items-center gap-0.5 rounded-xl bg-ink/85 backdrop-blur-sm border border-white/15 p-0.5"
                  >
                    <button
                      type="button"
                      aria-pressed={!showingStudio}
                      onClick={() =>
                        setStudioPeekIds((prev) => ({ ...prev, [room.id]: false }))
                      }
                      className={`relative px-2.5 py-1 rounded-lg text-[11px] font-heading font-semibold cursor-pointer transition-colors ${
                        !showingStudio ? 'text-ink' : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {!showingStudio && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : `room-peek-${room.id}`}
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-white"
                        />
                      )}
                      <span className="relative z-10">Suite</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={showingStudio}
                      onClick={() =>
                        setStudioPeekIds((prev) => ({ ...prev, [room.id]: true }))
                      }
                      className={`relative px-2.5 py-1 rounded-lg text-[11px] font-heading font-semibold cursor-pointer transition-colors ${
                        showingStudio ? 'text-ink' : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {showingStudio && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : `room-peek-${room.id}`}
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-white"
                        />
                      )}
                      <span className="relative z-10">Studio</span>
                    </button>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-ink-500">
                      <span>{dest?.name || 'Kora House'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{room.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Min {room.minNights}n</span>
                    </div>
                    <h2 className="font-heading text-2xl font-bold text-ink">{room.name}</h2>
                    <p className="text-xs text-ink-700 leading-relaxed">{room.description}</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
                      {room.amenities.slice(0, 4).map((am) => (
                        <li key={am} className="flex items-center gap-1.5 text-xs text-ink">
                          <Check className="w-3.5 h-3.5 text-palm shrink-0" aria-hidden="true" />
                          <span className="truncate">{am}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
                    <div className="overflow-hidden">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`${room.id}-${effectiveNights}`}
                          initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                          transition={{ duration: prefersReduced ? 0 : 0.16 }}
                        >
                          <p className="font-heading text-base font-bold text-ink tabular-nums">
                            {formatInr(stayBreakdown.discountedNightlyInr)}
                            <span className="text-xs font-sans text-ink-500 font-normal">/night</span>
                            {stayBreakdown.discountPercent > 0 && (
                              <span className="ml-1.5 text-[11px] font-heading font-bold text-palm">
                                -{stayBreakdown.discountPercent}%
                              </span>
                            )}
                          </p>
                          <p className="font-heading text-xs text-ink-500 tabular-nums">
                            {formatInr(stayBreakdown.finalTotalInr)} / {effectiveNights} nights
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                    <Button
                      size="sm"
                      onClick={() =>
                        openBooking({
                          destinationId: room.destinationId,
                          roomTypeId: room.id,
                          checkInDate: checkInParam,
                          nights: effectiveNights,
                          voucherCode: voucherParam,
                        })
                      }
                    >
                      Request to book
                    </Button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Side-by-side Sticky Room Comparison Table Drawer */}
      <Drawer
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare Rooms"
        subtitle={`Side-by-side specifications (${compareRooms.length} of 3 selected)`}
        size="lg"
      >
        {compareRooms.length === 0 ? (
          <p className="text-sm text-ink-700">Select up to 3 rooms using the Compare checkboxes.</p>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-white overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-cream-deep text-ink">
                  <tr>
                    <th className="py-3 px-3.5 font-heading font-bold w-28 sticky left-0 bg-cream-deep">
                      Metric
                    </th>
                    {compareRooms.map((room) => (
                      <th key={room.id} className="py-3 px-3.5 font-heading font-bold min-w-[160px]">
                        <div className="flex items-start justify-between gap-2">
                          <span>{room.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleCompare(room.id)}
                            className="text-[11px] font-sans font-semibold text-ink-500 hover:text-danger cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      House
                    </td>
                    {compareRooms.map((r) => {
                      const d = destinations.find((item) => item.id === r.destinationId);
                      return (
                        <td key={r.id} className="py-2.5 px-3.5 font-semibold text-ink">
                          {d?.name || 'Kora House'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      Category
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 text-ink-700">
                        {r.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      Nightly rate
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 font-heading font-bold text-ink tabular-nums">
                        {formatInr(r.nightlyRateInr)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      14n (-12%)
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 font-heading font-bold text-palm tabular-nums">
                        {formatInr(Math.round(r.nightlyRateInr * 0.88 * 14))}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      Monthly rate
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 font-heading font-bold text-ink tabular-nums">
                        {formatInr(r.monthlyRateInr)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      w/ All-Inclusive meals
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 font-heading font-bold text-papaya-700 tabular-nums">
                        {formatInr(r.monthlyRateInr + 14000)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      Min stay
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 font-heading font-semibold text-ink tabular-nums">
                        {r.minNights} nights
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white">
                      Availability
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 font-heading font-semibold text-ink tabular-nums">
                        {r.inventory} unit(s)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3.5 font-semibold text-ink-500 sticky left-0 bg-white align-top">
                      Desk & amenities
                    </td>
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-2.5 px-3.5 text-ink-700 leading-relaxed">
                        {r.amenities.slice(0, 4).join(' · ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3.5 sticky left-0 bg-white" />
                    {compareRooms.map((r) => (
                      <td key={r.id} className="py-3 px-3.5">
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            setCompareOpen(false);
                            openBooking({
                              destinationId: r.destinationId,
                              roomTypeId: r.id,
                              nights: Math.max(r.minNights, nightsParam),
                            });
                          }}
                        >
                          Request stay
                        </Button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

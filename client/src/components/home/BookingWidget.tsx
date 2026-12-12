import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Tag,
  ArrowRight,
  Briefcase,
  ChevronDown,
  Minus,
  Plus,
  Check,
  CalendarCheck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Blob } from '@/graphics';
import { Button } from '@/components/ui/Button';
import { DateRangePopover } from '@/components/ui/DateRangePopover';
import { Drawer } from '@/components/ui/Drawer';
import { SafeImage } from '@/components/ui/SafeImage';
import { useSiteData } from '@/hooks/useSiteData';
import { apiRequest } from '@/lib/api';
import { validateBookingWidgetSubmission } from '@/lib/bookingLogic';
import { calculateLongStaySavings } from '@/lib/stayCalculator';
import { defaultFutureDate, formatInr } from '@/lib/formatters';

type BookingTab = 'live' | 'cowork' | 'daypass';

export function BookingWidget() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const destinations = data?.destinations || [];
  const coworkSpaces = data?.coworkSpaces || [];
  const priceLabel = data?.settings.heroPriceLabel || 'Colive+ from ₹36,000/mo';

  const [tab, setTab] = useState<BookingTab>('live');
  const [destinationSlug, setDestinationSlug] = useState('');
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);
  const [checkInDate, setCheckInDate] = useState(defaultFutureDate(14));
  const [nights, setNights] = useState(14);
  const [guests, setGuests] = useState(1);
  const [showVoucher, setShowVoucher] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherStatus, setVoucherStatus] = useState<{
    valid: boolean;
    discountPercent?: number;
    reason?: string;
  } | null>(null);
  const [deskType, setDeskType] = useState<'Coworking space' | 'Private office'>('Coworking space');
  const [dayCount, setDayCount] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Mobile stepper drawer
  const [mobileStepperOpen, setMobileStepperOpen] = useState(false);
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3>(1);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const selectedDest = destinations.find((d) => d.slug === destinationSlug) || destinations[0];
  const explicitDest = destinations.find((d) => d.slug === destinationSlug);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDestDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!voucherCode.trim() || voucherCode.trim().length < 4) {
      setVoucherStatus(null);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<{ valid: boolean; discountPercent?: number; reason?: string }>(
        '/vouchers/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code: voucherCode.trim(), nights }),
        }
      )
        .then((res) => setVoucherStatus(res))
        .catch(() => setVoucherStatus(null));
    }, 280);
    return () => clearTimeout(timer);
  }, [voucherCode, nights]);

  // Live quote preview right underneath the widget
  const liveQuote = useMemo(() => {
    if (tab === 'live') {
      const nightly = selectedDest?.nightlyFromInr || 1750;
      const tier = calculateLongStaySavings(nightly, nights);
      const voucherPct = voucherStatus?.valid && voucherStatus.discountPercent ? voucherStatus.discountPercent : 0;
      const afterVoucher =
        voucherPct > 0 ? Math.round(tier.finalTotalInr * (1 - voucherPct / 100)) : tier.finalTotalInr;
      return {
        label: explicitDest ? `${explicitDest.name} · ${nights} nights` : `Estimated from ${nights} nights`,
        totalInr: afterVoucher,
        subnote:
          tier.discountPercent > 0
            ? `${formatInr(Math.round(afterVoucher / nights))}/night · includes ${tier.discountPercent}% length-of-stay savings`
            : `${formatInr(nightly)}/night base rate`,
      };
    }

    const matchingCowork = coworkSpaces.find(
      (c) => (!explicitDest || c.destinationId === explicitDest.id) && c.deskType === deskType
    );

    if (tab === 'daypass') {
      const rate = matchingCowork?.dayPassInr || 750;
      return {
        label: `Day Pass · ${dayCount} day${dayCount > 1 ? 's' : ''}`,
        totalInr: rate * dayCount,
        subnote: `${formatInr(rate)}/day · includes 300 Mbps fiber, call pods & pour-over coffee`,
      };
    }

    const monthlyRate = matchingCowork?.monthlyDeskInr || (deskType === 'Private office' ? 14500 : 11500);
    return {
      label: `${deskType} · Monthly pass`,
      totalInr: monthlyRate,
      subnote: `Includes 24/7 studio access, locker storage & event passes`,
    };
  }, [tab, selectedDest, explicitDest, nights, voucherStatus, coworkSpaces, deskType, dayCount]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const order: BookingTab[] = ['live', 'cowork', 'daypass'];
    const curIdx = order.indexOf(tab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setTab(order[(curIdx + 1) % order.length]);
      setErrors({});
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setTab(order[(curIdx - 1 + order.length) % order.length]);
      setErrors({});
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const todayStr = new Date().toISOString().slice(0, 10);
    const result = validateBookingWidgetSubmission(
      { tab, destinationSlug, checkInDate, nights, voucherCode, deskType },
      todayStr
    );
    if (!result.valid) {
      setErrors(result.errors as Record<string, string>);
      return;
    }
    setErrors({});
    if (result.targetUrl) {
      setMobileStepperOpen(false);
      navigate(result.targetUrl);
    }
  }

  const tabLabels: Record<BookingTab, string> = {
    live: 'Live and Work',
    cowork: 'Cowork Only',
    daypass: 'Day Pass',
  };

  return (
    <div className="relative max-w-5xl mx-auto">
      {/* Subtle layered Burle-Marx organic accent shapes */}
      <Blob
        variant="marigold"
        className="hidden md:block absolute -left-14 -top-10 w-44 h-44 opacity-50 -z-10"
      />
      <Blob
        variant="papaya"
        className="hidden md:block absolute -right-12 -bottom-10 w-40 h-40 opacity-45 -z-10"
      />

      {/* Tablet & Desktop BookingWidget */}
      <div className="hidden md:block w-full rounded-[24px] border border-line bg-white/95 backdrop-blur-md shadow-2xl p-5 md:p-6 text-ink">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5 mb-4">
          <div
            role="tablist"
            aria-label="Booking mode"
            className="inline-flex items-center gap-1 rounded-2xl bg-cream-deep/75 p-1"
          >
            {(['live', 'cowork', 'daypass'] as const).map((mode) => {
              const active = tab === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  id={`tab-${mode}`}
                  aria-selected={active}
                  aria-controls="panel-booking"
                  tabIndex={active ? 0 : -1}
                  onClick={() => {
                    setTab(mode);
                    setErrors({});
                  }}
                  onKeyDown={handleTabKeyDown}
                  className={`relative px-4 py-2 text-sm font-heading font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'booking-tab-pill'}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tabLabels[mode]}</span>
                </button>
              );
            })}
          </div>

          <Link
            to="/membership"
            className="text-xs font-semibold text-papaya-700 hover:underline whitespace-nowrap tabular-nums"
          >
            {priceLabel}
          </Link>
        </div>

        <form id="panel-booking" role="tabpanel" onSubmit={handleSubmit} noValidate>
          {tab === 'live' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                {/* Destination Thumbnail Popover Selector */}
                <div ref={dropdownRef} className="md:col-span-6 lg:col-span-4 relative">
                  <label
                    htmlFor="bw-destination-btn"
                    className="block text-xs font-semibold text-ink-700 mb-1"
                  >
                    Destination
                  </label>
                  <button
                    id="bw-destination-btn"
                    type="button"
                    aria-expanded={destDropdownOpen}
                    aria-haspopup="listbox"
                    onClick={() => setDestDropdownOpen((v) => !v)}
                    className={`h-11 w-full rounded-xl border bg-white px-3 text-left flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
                      errors.destinationSlug ? 'border-danger' : 'border-line hover:border-ink-500'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {explicitDest ? (
                        <>
                          <SafeImage
                            src={explicitDest.heroImage}
                            alt={explicitDest.name}
                            className="w-7 h-7 rounded-md object-cover shrink-0"
                          />
                          <span className="font-medium text-ink truncate">
                            {explicitDest.name}
                          </span>
                        </>
                      ) : (
                        <>
                          <MapPin className="w-4 h-4 text-ink-500 shrink-0" aria-hidden="true" />
                          <span className="text-ink-500 truncate">Choose a house...</span>
                        </>
                      )}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-ink-500 shrink-0 transition-transform ${
                        destDropdownOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence>
                    {destDropdownOpen && (
                      <motion.div
                        role="listbox"
                        aria-label="Choose a destination"
                        initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 top-full mt-2 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-line bg-white shadow-2xl p-2 z-50 space-y-1 origin-top-left"
                      >
                        {destinations.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            role="option"
                            aria-selected={destinationSlug === d.slug}
                            onClick={() => {
                              setDestinationSlug(d.slug);
                              setDestDropdownOpen(false);
                              setErrors((prev) => ({ ...prev, destinationSlug: '' }));
                            }}
                            className={`w-full flex items-center gap-3 rounded-xl p-2 text-left transition-colors cursor-pointer ${
                              destinationSlug === d.slug ? 'bg-cream-deep/80' : 'hover:bg-cream'
                            }`}
                          >
                            <SafeImage
                              src={d.heroImage}
                              alt={d.name}
                              className="w-12 h-11 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-heading text-sm font-semibold text-ink truncate">
                                {d.name}
                              </p>
                              <p className="text-xs text-ink-700 truncate tabular-nums">
                                {d.region} · From{' '}
                                {formatInr(d.nightlyFromInr || Math.round(d.monthlyFromInr / 28))}/night
                              </p>
                            </div>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {errors.destinationSlug && (
                    <p role="alert" className="text-xs text-danger mt-1 font-medium">
                      {errors.destinationSlug}
                    </p>
                  )}
                </div>

                {/* Custom Calendar Date-Range Popover */}
                <div className="md:col-span-6 lg:col-span-4">
                  <DateRangePopover
                    label="Arrival & Departure"
                    checkInDate={checkInDate}
                    nights={nights}
                    nightlyRate={selectedDest?.nightlyFromInr || 1750}
                    onChange={({ checkInDate: nextDate, nights: nextNights }) => {
                      setCheckInDate(nextDate);
                      setNights(nextNights);
                      setErrors((prev) => ({ ...prev, checkInDate: '' }));
                    }}
                    error={errors.checkInDate}
                  />
                </div>

                {/* Guests Stepper */}
                <div className="md:col-span-5 lg:col-span-2">
                  <span className="block text-xs font-semibold text-ink-700 mb-1">Guests</span>
                  <div className="h-11 rounded-xl border border-line bg-white px-2 flex items-center justify-between">
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="p-1.5 text-ink-700 hover:text-ink cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="text-sm font-heading font-semibold tabular-nums whitespace-nowrap">
                      {guests} {guests === 1 ? 'guest' : 'guests'}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      onClick={() => setGuests((g) => Math.min(2, g + 1))}
                      className="p-1.5 text-ink-700 hover:text-ink cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7 lg:col-span-2 lg:pt-5">
                  <Button type="submit" magnetic className="w-full">
                    Stay with us
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {!showVoucher ? (
                  <button
                    type="button"
                    onClick={() => setShowVoucher(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 hover:text-papaya-700 cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>I have a voucher code</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="bw-voucher" className="text-xs font-semibold text-ink-700">
                      Voucher:
                    </label>
                    <input
                      id="bw-voucher"
                      type="text"
                      placeholder="KORA10"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                      className="h-8 w-32 rounded-lg border border-line px-2.5 text-xs font-heading font-semibold uppercase text-ink"
                    />
                    {voucherStatus?.valid && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-palm/15 px-2.5 py-0.5 text-[11px] font-semibold text-palm tabular-nums">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Applied · {voucherStatus.discountPercent}% off
                      </span>
                    )}
                    {voucherStatus && !voucherStatus.valid && (
                      <span className="text-[11px] text-danger font-medium">
                        {voucherStatus.reason}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowVoucher(false);
                        setVoucherCode('');
                        setVoucherStatus(null);
                      }}
                      className="text-xs text-ink-500 hover:text-ink cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <span className="text-xs text-ink-500">
                  Includes 24/7 ergonomic desk & dual-ISP fiber Wi-Fi
                </span>
              </div>
            </div>
          ) : tab === 'cowork' ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-6 lg:col-span-5">
                <label htmlFor="bw-cw-destination" className="block text-xs font-semibold text-ink-700 mb-1">
                  Destination
                </label>
                <div className="relative flex items-center">
                  {explicitDest ? (
                    <SafeImage
                      src={explicitDest.heroImage}
                      alt={explicitDest.name}
                      className="w-7 h-7 rounded-md object-cover absolute left-2.5 pointer-events-none"
                    />
                  ) : (
                    <MapPin
                      className="w-4 h-4 text-ink-500 absolute left-3 pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                  <select
                    id="bw-cw-destination"
                    value={destinationSlug}
                    onChange={(e) => {
                      setDestinationSlug(e.target.value);
                      setErrors((prev) => ({ ...prev, destinationSlug: '' }));
                    }}
                    className={`h-11 w-full rounded-xl border bg-white ${
                      explicitDest ? 'pl-11' : 'pl-9'
                    } pr-3 text-sm text-ink ${
                      errors.destinationSlug ? 'border-danger' : 'border-line'
                    }`}
                  >
                    <option value="">Choose a house...</option>
                    {destinations.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.destinationSlug && (
                  <p role="alert" className="text-xs text-danger mt-1 font-medium">
                    {errors.destinationSlug}
                  </p>
                )}
              </div>

              <div className="md:col-span-6 lg:col-span-4">
                <label htmlFor="bw-desk-type" className="block text-xs font-semibold text-ink-700 mb-1">
                  Workspace type
                </label>
                <div className="relative flex items-center">
                  <Briefcase
                    className="w-4 h-4 text-ink-500 absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="bw-desk-type"
                    value={deskType}
                    onChange={(e) => setDeskType(e.target.value as typeof deskType)}
                    className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm text-ink"
                  >
                    <option value="Coworking space">Coworking space</option>
                    <option value="Private office">Private office</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-12 lg:col-span-3 lg:pt-5">
                <Button type="submit" magnetic className="w-full">
                  Find workspace
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-6 lg:col-span-5">
                <label htmlFor="bw-dp-destination" className="block text-xs font-semibold text-ink-700 mb-1">
                  House
                </label>
                <select
                  id="bw-dp-destination"
                  value={destinationSlug}
                  onChange={(e) => {
                    setDestinationSlug(e.target.value);
                    setErrors((prev) => ({ ...prev, destinationSlug: '' }));
                  }}
                  className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-ink ${
                    errors.destinationSlug ? 'border-danger' : 'border-line'
                  }`}
                >
                  <option value="">Choose a house...</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {errors.destinationSlug && (
                  <p role="alert" className="text-xs text-danger mt-1 font-medium">
                    {errors.destinationSlug}
                  </p>
                )}
              </div>

              <div className="md:col-span-6 lg:col-span-4">
                <span className="block text-xs font-semibold text-ink-700 mb-1">Day Passes</span>
                <div className="h-11 rounded-xl border border-line bg-white px-3 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Decrease days"
                    onClick={() => setDayCount((c) => Math.max(1, c - 1))}
                    className="p-1 text-ink-700 hover:text-ink cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-sm font-heading font-semibold tabular-nums">
                    {dayCount} {dayCount === 1 ? 'day' : 'days'} (8am–9pm)
                  </span>
                  <button
                    type="button"
                    aria-label="Increase days"
                    onClick={() => setDayCount((c) => Math.min(14, c + 1))}
                    className="p-1 text-ink-700 hover:text-ink cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="md:col-span-12 lg:col-span-3 lg:pt-5">
                <Button type="submit" magnetic className="w-full">
                  Book day pass
                </Button>
              </div>
            </div>
          )}

          {/* Live Estimated Quote Strip */}
          <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-ink-700">
              <CalendarCheck className="w-3.5 h-3.5 text-papaya-700 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-ink">{liveQuote.label}</span>
              <span className="text-ink-500">· {liveQuote.subnote}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-500">Estimated quote</span>
              <span className="font-heading text-base font-bold text-ink tabular-nums">
                {formatInr(liveQuote.totalInr)}
              </span>
            </div>
          </div>
        </form>
      </div>

      {/* Mobile collapsed trigger */}
      <div className="md:hidden w-full">
        <button
          type="button"
          onClick={() => {
            setMobileStep(1);
            setMobileStepperOpen(true);
          }}
          className="w-full rounded-2xl bg-white/95 backdrop-blur-md border border-line px-4 py-3.5 text-left flex items-center justify-between gap-3 shadow-xl cursor-pointer"
        >
          <div>
            <p className="font-heading text-sm font-semibold text-ink">
              {explicitDest
                ? `${explicitDest.name} · ${tabLabels[tab]}`
                : 'Where to? Choose house & dates'}
            </p>
            <p className="text-xs text-ink-700 mt-0.5 tabular-nums">
              {liveQuote.label} · Est. {formatInr(liveQuote.totalInr)}
            </p>
          </div>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-papaya text-ink shrink-0">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>
      </div>

      {/* Mobile Bottom Sheet Stepper */}
      <Drawer
        open={mobileStepperOpen}
        onClose={() => setMobileStepperOpen(false)}
        title="Plan your Kora stay"
        subtitle={`Step ${mobileStep} of 3`}
      >
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  step <= mobileStep ? 'bg-papaya' : 'bg-line'
                }`}
              />
            ))}
          </div>

          {mobileStep === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink">What are you looking for?</p>
              {(['live', 'cowork', 'daypass'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setTab(mode);
                    setMobileStep(2);
                  }}
                  className={`w-full rounded-2xl border p-4 text-left cursor-pointer ${
                    tab === mode ? 'border-papaya bg-cream-deep/60' : 'border-line bg-white'
                  }`}
                >
                  <p className="font-heading font-semibold text-sm text-ink">{tabLabels[mode]}</p>
                  <p className="text-xs text-ink-700 mt-1">
                    {mode === 'live'
                      ? 'Private room + 24/7 coworking studio + community dinners'
                      : mode === 'cowork'
                        ? 'Monthly oak desks or private team studio'
                        : 'Single-day work pass (8am–9pm) with dual-ISP fiber'}
                  </p>
                </button>
              ))}
            </div>
          )}

          {mobileStep === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink">Where to?</p>
              <div className="space-y-2">
                {destinations.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDestinationSlug(d.slug);
                      setMobileStep(3);
                    }}
                    className={`w-full flex items-center gap-3 rounded-2xl border p-3 text-left cursor-pointer ${
                      destinationSlug === d.slug
                        ? 'border-papaya bg-cream-deep/60'
                        : 'border-line bg-white'
                    }`}
                  >
                    <SafeImage
                      src={d.heroImage}
                      alt={d.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div>
                      <p className="font-heading text-sm font-semibold text-ink">{d.name}</p>
                      <p className="text-xs text-ink-700">{d.region}</p>
                    </div>
                  </button>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => setMobileStep(1)}>
                Back
              </Button>
            </div>
          )}

          {mobileStep === 3 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'live' ? (
                <DateRangePopover
                  label="Select arrival & departure dates"
                  checkInDate={checkInDate}
                  nights={nights}
                  nightlyRate={selectedDest?.nightlyFromInr || 1750}
                  onChange={({ checkInDate: nextDate, nights: nextNights }) => {
                    setCheckInDate(nextDate);
                    setNights(nextNights);
                  }}
                  compact
                />
              ) : tab === 'cowork' ? (
                <div>
                  <label htmlFor="mob-desk" className="block text-xs font-semibold text-ink mb-1">
                    Workspace type
                  </label>
                  <select
                    id="mob-desk"
                    value={deskType}
                    onChange={(e) => setDeskType(e.target.value as typeof deskType)}
                    className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
                  >
                    <option value="Coworking space">Coworking space</option>
                    <option value="Private office">Private office</option>
                  </select>
                </div>
              ) : (
                <p className="text-sm text-ink-700">
                  Day passes include 8am–9pm studio access, call booths, and pour-over coffee.
                </p>
              )}

              <div className="rounded-xl bg-cream-deep/60 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Estimated quote</span>
                <span className="font-heading text-sm font-bold text-ink tabular-nums">
                  {formatInr(liveQuote.totalInr)}
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="secondary" onClick={() => setMobileStep(2)}>
                  Back
                </Button>
                <Button type="submit" className="flex-1">
                  Continue
                </Button>
              </div>
            </form>
          )}
        </div>
      </Drawer>
    </div>
  );
}

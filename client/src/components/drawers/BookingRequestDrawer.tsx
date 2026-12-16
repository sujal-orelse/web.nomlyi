import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { DateRangePopover } from '@/components/ui/DateRangePopover';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks/useAuth';
import { useSiteData } from '@/hooks/useSiteData';
import { ApiError, apiRequest } from '@/lib/api';
import { defaultFutureDate, formatInr, formatReadableDate } from '@/lib/formatters';
import type { BookingRequest } from '@/types/api';
import { useDrawers } from './DrawerContext';

interface QuoteResponse {
  availability: { available: boolean; reason?: string; remainingUnits: number };
  quote: { baseAmountInr: number; discountInr: number; totalAmountInr: number; appliedVoucher?: string };
}

export function BookingRequestDrawer() {
  const { active, closeDrawer } = useDrawers();
  const { data } = useSiteData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const isOpen = active.type === 'booking';
  const destinations = data?.destinations || [];
  const roomTypes = data?.roomTypes || [];

  const [destinationId, setDestinationId] = useState('');
  const [roomTypeId, setRoomTypeId] = useState('');
  const [checkInDate, setCheckInDate] = useState(defaultFutureDate(14));
  const [nights, setNights] = useState(14);
  const [guestsCount, setGuestsCount] = useState(1);
  const [voucherCode, setVoucherCode] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [needMonitor, setNeedMonitor] = useState(false);
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');

  const formOpenedAt = useRef<number>(Date.now());
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedBooking, setSubmittedBooking] = useState<BookingRequest | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    formOpenedAt.current = Date.now();
    setSubmittedBooking(null);
    setErrors({});
    setWebsite('');
    const initialDest = active.destinationId || destinations[0]?.id || '';
    setDestinationId(initialDest);
    const destRooms = roomTypes.filter((r) => r.destinationId === initialDest);
    const initialRoom =
      (active.roomTypeId && roomTypes.find((r) => r.id === active.roomTypeId)?.id) ||
      destRooms[0]?.id ||
      '';
    setRoomTypeId(initialRoom);
    setCheckInDate(active.checkInDate || defaultFutureDate(14));
    setNights(active.nights || 14);
    setGuestsCount(active.guestsCount || 1);
    setVoucherCode(active.voucherCode || '');
    if (user) {
      setGuestName((prev) => prev || user.name);
      setGuestEmail((prev) => prev || user.email);
    }
  }, [isOpen, active, destinations, roomTypes, user]);

  const filteredRooms = useMemo(
    () => roomTypes.filter((r) => r.destinationId === destinationId),
    [roomTypes, destinationId]
  );

  const selectedRoom = filteredRooms.find((r) => r.id === roomTypeId);

  useEffect(() => {
    if (filteredRooms.length > 0 && !filteredRooms.some((r) => r.id === roomTypeId)) {
      setRoomTypeId(filteredRooms[0].id);
    }
  }, [filteredRooms, roomTypeId]);

  useEffect(() => {
    if (!isOpen || !roomTypeId || !checkInDate || !nights) return;
    let cancelled = false;
    apiRequest<QuoteResponse>('/bookings/quote', {
      method: 'POST',
      body: JSON.stringify({ roomTypeId, checkInDate, nights, voucherCode }),
    })
      .then((res) => {
        if (!cancelled) setQuote(res);
      })
      .catch(() => {
        if (!cancelled) setQuote(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, roomTypeId, checkInDate, nights, voucherCode]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const localErrors: Record<string, string> = {};
    if (!destinationId) localErrors.destinationId = 'Select a destination.';
    if (!roomTypeId) localErrors.roomTypeId = 'Select a room type.';
    if (!guestName.trim() || guestName.trim().length < 2) localErrors.guestName = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) localErrors.guestEmail = 'Valid email is required.';
    if (guestPhone.trim().length < 7) localErrors.guestPhone = 'Valid phone / WhatsApp is required.';
    if (!checkInDate) localErrors.checkInDate = 'Choose a check-in date.';
    if (nights < 3) localErrors.nights = 'Minimum stay is 3 nights.';

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const booking = await apiRequest<BookingRequest>('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          destinationId,
          roomTypeId,
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          country: country.trim() || undefined,
          needMonitor,
          checkInDate,
          nights,
          guestsCount,
          voucherCode: voucherCode.trim() || undefined,
          notes: notes.trim() || undefined,
          submittedAfterMs: Math.max(500, Date.now() - formOpenedAt.current),
          website,
        }),
      });
      setSubmittedBooking(booking);
      showToast(`Booking request ${booking.reference} submitted.`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) setErrors(err.fields);
        else setErrors({ _form: err.message });
      } else {
        setErrors({ _form: 'Unable to submit booking request. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title="Request a coliving stay"
      subtitle="No upfront payment required. House host confirms within 24 hours."
    >
      {submittedBooking ? (
        <div className="space-y-5 relative pt-4">
          <ConfettiBurst active />
          <div className="rounded-2xl border border-palm/30 bg-palm/10 p-5 space-y-3">
            <div className="flex items-center gap-2 text-ink font-semibold font-heading">
              <CheckCircle2 className="w-5 h-5 text-palm" />
              <span>Request received — we'll reply within 24 hours</span>
            </div>
            <p className="text-sm text-ink-700 leading-relaxed">
              Your stay request has been logged for{' '}
              <strong className="text-ink">{formatReadableDate(submittedBooking.checkInDate)}</strong> (
              {submittedBooking.nights} nights).
            </p>
            <div className="pt-3 border-t border-palm/20 flex items-center justify-between text-xs text-ink">
              <span>Reference</span>
              <span className="font-heading font-bold tabular-nums">{submittedBooking.reference}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-ink">
              <span>Estimated Total</span>
              <span className="font-heading font-bold tabular-nums">
                {formatInr(submittedBooking.totalAmountInr)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/account/bookings" onClick={closeDrawer} className="flex-1">
              <Button variant="secondary" className="w-full">
                View in My Bookings
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button onClick={closeDrawer} className="flex-1">
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errors._form && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {errors._form}
            </div>
          )}

          {/* Hidden honeypot against bots */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <Select
            label="Destination"
            required
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            error={errors.destinationId}
            options={destinations.map((d) => ({ value: d.id, label: d.name }))}
          />

          <Select
            label="Room type"
            required
            value={roomTypeId}
            onChange={(e) => setRoomTypeId(e.target.value)}
            error={errors.roomTypeId}
            options={filteredRooms.map((r) => ({
              value: r.id,
              label: `${r.name} · ${formatInr(r.nightlyRateInr)}/night (min ${r.minNights}n)`,
            }))}
          />

          <DateRangePopover
            label="Check-in & Check-out"
            checkInDate={checkInDate}
            nights={nights}
            nightlyRate={selectedRoom?.nightlyRateInr || 1750}
            onChange={({ checkInDate: nextDate, nights: nextNights }) => {
              setCheckInDate(nextDate);
              setNights(nextNights);
            }}
            error={errors.checkInDate || errors.nights}
            compact
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Guests"
              value={String(guestsCount)}
              onChange={(e) => setGuestsCount(Number(e.target.value))}
              error={errors.guestsCount}
              options={[
                { value: '1', label: '1 guest' },
                { value: '2', label: '2 guests' },
              ]}
            />
            <Input
              label="Voucher code"
              placeholder="e.g. NOMLYI10"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
              error={errors.voucherCode}
            />
          </div>

          {quote && (
            <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-500">Availability</span>
                <span
                  className={
                    quote.availability.available
                      ? 'text-palm font-semibold'
                      : 'text-danger font-semibold'
                  }
                >
                  {quote.availability.available
                    ? `${quote.availability.remainingUnits} room(s) available`
                    : quote.availability.reason}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-700">
                <span>Stay total ({nights} nights)</span>
                <span className="tabular-nums font-heading font-semibold">{formatInr(quote.quote.baseAmountInr)}</span>
              </div>
              {quote.quote.discountInr > 0 && (
                <div className="flex items-center justify-between text-xs text-palm font-medium">
                  <span>Voucher ({quote.quote.appliedVoucher})</span>
                  <span className="tabular-nums font-heading font-semibold">-{formatInr(quote.quote.discountInr)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-line flex items-center justify-between text-sm font-semibold text-ink">
                <span>Estimated due on approval</span>
                <span className="tabular-nums font-heading font-bold">{formatInr(quote.quote.totalAmountInr)}</span>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-line space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Full name"
                required
                placeholder="Aarav Mehta"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                error={errors.guestName}
              />
              <Input
                label="Country / Region"
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Email"
                type="email"
                required
                placeholder="you@company.com"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                error={errors.guestEmail}
              />
              <Input
                label="Phone / WhatsApp"
                type="tel"
                required
                placeholder="+91 98200 11223"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                error={errors.guestPhone}
              />
            </div>

            <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[var(--surface-raised)] px-3.5 py-2.5 text-xs font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={needMonitor}
                onChange={(e) => setNeedMonitor(e.target.checked)}
                className="accent-papaya cursor-pointer"
              />
              <span>Reserve a 27-inch USB-C external monitor at my desk</span>
            </label>

            <Textarea
              label="Work setup or room preferences"
              placeholder="Tell us if you prefer ground-floor access or late arrival."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Submit stay request
          </Button>
        </form>
      )}
    </Drawer>
  );
}

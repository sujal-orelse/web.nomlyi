import type { BookingRequest, EventRsvp, RoomType, Voucher } from '../types/models';

export function addDaysIso(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function enumerateNightDates(checkInDate: string, nights: number): string[] {
  const dates: string[] = [];
  for (let i = 0; i < nights; i++) {
    dates.push(addDaysIso(checkInDate, i));
  }
  return dates;
}

export function isFutureDate(dateStr: string, todayStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && dateStr >= todayStr;
}

export function datesOverlap(
  startA: string,
  nightsA: number,
  startB: string,
  nightsB: number
): boolean {
  const endA = addDaysIso(startA, nightsA);
  const endB = addDaysIso(startB, nightsB);
  return startA < endB && startB < endA;
}

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
  remainingUnits: number;
}

export function checkRoomAvailability(params: {
  room: Pick<RoomType, 'id' | 'inventory' | 'minNights' | 'blockedDates' | 'published'>;
  checkInDate: string;
  nights: number;
  existingBookings: Array<Pick<BookingRequest, 'roomTypeId' | 'checkInDate' | 'nights' | 'status'>>;
  todayStr: string;
}): AvailabilityResult {
  const { room, checkInDate, nights, existingBookings, todayStr } = params;

  if (!room.published) {
    return { available: false, reason: 'This room type is currently unavailable.', remainingUnits: 0 };
  }
  if (!isFutureDate(checkInDate, todayStr)) {
    return { available: false, reason: 'Check-in date must be today or in the future.', remainingUnits: 0 };
  }
  if (nights < room.minNights) {
    return {
      available: false,
      reason: `Minimum stay for this room is ${room.minNights} nights.`,
      remainingUnits: room.inventory,
    };
  }

  const stayDates = enumerateNightDates(checkInDate, nights);
  const blockedSet = new Set(room.blockedDates);
  const blockedHit = stayDates.find((d) => blockedSet.has(d));
  if (blockedHit) {
    return {
      available: false,
      reason: `Selected dates include a maintenance/retreat block (${blockedHit}).`,
      remainingUnits: 0,
    };
  }

  const overlappingApproved = existingBookings.filter(
    (b) =>
      b.roomTypeId === room.id &&
      b.status === 'approved' &&
      datesOverlap(checkInDate, nights, b.checkInDate, b.nights)
  ).length;

  const remainingUnits = Math.max(0, room.inventory - overlappingApproved);
  if (remainingUnits <= 0) {
    return {
      available: false,
      reason: 'No inventory remains for the selected dates.',
      remainingUnits: 0,
    };
  }

  return { available: true, remainingUnits };
}

export interface PricingResult {
  baseAmountInr: number;
  discountInr: number;
  totalAmountInr: number;
  appliedVoucher?: string;
}

export function calculateBookingPrice(params: {
  room: Pick<RoomType, 'nightlyRateInr' | 'monthlyRateInr'>;
  nights: number;
  voucher?: Voucher | null;
  todayStr: string;
}): PricingResult {
  const { room, nights, voucher, todayStr } = params;
  // Monthly rate applies proportionally when booking 28+ nights
  const baseAmountInr =
    nights >= 28
      ? Math.round((room.monthlyRateInr / 30) * nights)
      : room.nightlyRateInr * nights;

  let discountInr = 0;
  let appliedVoucher: string | undefined;

  if (
    voucher &&
    voucher.active &&
    voucher.expiresAt >= todayStr &&
    nights >= voucher.minNights
  ) {
    discountInr = Math.round((baseAmountInr * voucher.discountPercent) / 100);
    appliedVoucher = voucher.code;
  }

  return {
    baseAmountInr,
    discountInr,
    totalAmountInr: Math.max(0, baseAmountInr - discountInr),
    appliedVoucher,
  };
}

export function evaluateEventRsvp(params: {
  capacity: number;
  existingRsvps: Array<Pick<EventRsvp, 'email' | 'status'>>;
  email: string;
}): { allowed: boolean; status?: 'confirmed' | 'waitlisted'; error?: string } {
  const normalized = params.email.trim().toLowerCase();
  const duplicate = params.existingRsvps.some(
    (r) => r.email.trim().toLowerCase() === normalized
  );
  if (duplicate) {
    return { allowed: false, error: 'This email is already registered for this event.' };
  }
  const confirmedCount = params.existingRsvps.filter((r) => r.status === 'confirmed').length;
  const status = confirmedCount < params.capacity ? 'confirmed' : 'waitlisted';
  return { allowed: true, status };
}

export function nextSequenceReference(prefix: string, existingRefs: string[], year: number): string {
  const yearPrefix = `${prefix}-${year}-`;
  let maxSeq = 0;
  for (const ref of existingRefs) {
    if (ref.startsWith(yearPrefix)) {
      const num = Number.parseInt(ref.slice(yearPrefix.length), 10);
      if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
    }
  }
  return `${yearPrefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

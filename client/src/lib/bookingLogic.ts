import { calculateLongStaySavings } from './stayCalculator';

export interface BookingWidgetState {
  tab: 'live' | 'cowork' | 'daypass';
  destinationSlug: string;
  checkInDate: string;
  nights: number;
  voucherCode: string;
  deskType: 'Coworking space' | 'Private office';
}

export interface BookingWidgetValidation {
  valid: boolean;
  errors: Partial<Record<'destinationSlug' | 'checkInDate' | 'deskType', string>>;
  targetUrl?: string;
}

export function validateBookingWidgetSubmission(
  state: BookingWidgetState,
  todayStr: string
): BookingWidgetValidation {
  const errors: BookingWidgetValidation['errors'] = {};

  if (!state.destinationSlug.trim()) {
    errors.destinationSlug = 'Choose a destination to continue.';
  }

  if (state.tab === 'live') {
    if (!state.checkInDate.trim()) {
      errors.checkInDate = 'Select an arrival date.';
    } else if (state.checkInDate < todayStr) {
      errors.checkInDate = 'Check-in date must be today or later.';
    }
    if (Object.keys(errors).length > 0) {
      return { valid: false, errors };
    }
    const params = new URLSearchParams({
      destination: state.destinationSlug,
      checkIn: state.checkInDate,
      nights: String(Math.max(3, state.nights || 14)),
    });
    if (state.voucherCode.trim()) {
      params.set('voucher', state.voucherCode.trim().toUpperCase());
    }
    return { valid: true, errors: {}, targetUrl: `/colive?${params.toString()}` };
  }

  if (state.tab === 'daypass') {
    if (Object.keys(errors).length > 0) {
      return { valid: false, errors };
    }
    const params = new URLSearchParams({
      destination: state.destinationSlug,
      pass: 'day',
    });
    return { valid: true, errors: {}, targetUrl: `/cowork?${params.toString()}` };
  }

  if (!state.deskType) {
    errors.deskType = 'Choose a workspace option.';
  }
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }
  const params = new URLSearchParams({
    destination: state.destinationSlug,
    deskType: state.deskType,
  });
  return { valid: true, errors: {}, targetUrl: `/cowork?${params.toString()}` };
}

export interface TrailLegInput {
  destinationId: string;
  destinationName: string;
  nightlyRateInr: number;
  nights: number;
}

export interface TrailPricingSummary {
  totalNights: number;
  baseTotalInr: number;
  stayTierPercent: number;
  memberDiscountPercent: number;
  totalDiscountPercent: number;
  savingsInr: number;
  finalTotalInr: number;
}

export function calculateTrailPricing(
  legs: TrailLegInput[],
  includeColivePlus: boolean
): TrailPricingSummary {
  const totalNights = legs.reduce((acc, l) => acc + Math.max(0, l.nights), 0);
  const baseTotalInr = legs.reduce(
    (acc, l) => acc + Math.max(0, l.nights) * Math.max(0, l.nightlyRateInr),
    0
  );

  if (totalNights === 0 || baseTotalInr === 0) {
    return {
      totalNights: 0,
      baseTotalInr: 0,
      stayTierPercent: 0,
      memberDiscountPercent: 0,
      totalDiscountPercent: 0,
      savingsInr: 0,
      finalTotalInr: 0,
    };
  }

  const avgNightly = baseTotalInr / totalNights;
  const stayTier = calculateLongStaySavings(avgNightly, totalNights);
  const stayTierPercent = stayTier.discountPercent;
  const memberDiscountPercent = includeColivePlus ? 15 : 0;
  // Cap combined discount cleanly at 35%
  const totalDiscountPercent = Math.min(35, stayTierPercent + memberDiscountPercent);
  const savingsInr = Math.round(baseTotalInr * (totalDiscountPercent / 100));
  const finalTotalInr = baseTotalInr - savingsInr;

  return {
    totalNights,
    baseTotalInr,
    stayTierPercent,
    memberDiscountPercent,
    totalDiscountPercent,
    savingsInr,
    finalTotalInr,
  };
}

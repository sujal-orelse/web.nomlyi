export interface NightlyRateBreakdown {
  nights: number;
  baseNightlyInr: number;
  discountedNightlyInr: number;
  discountPercent: number;
  tierLabel: string;
  baseTotalInr: number;
  finalTotalInr: number;
  savingsInr: number;
}

export function calculateLongStaySavings(
  baseNightlyInr: number,
  nights: number
): NightlyRateBreakdown {
  const clampedNights = Math.max(3, Math.min(90, Math.round(nights)));
  let discountPercent = 0;
  let tierLabel = 'Standard flexible stay';

  if (clampedNights >= 60) {
    discountPercent = 28;
    tierLabel = '60+ night seasonal residency (28% off)';
  } else if (clampedNights >= 28) {
    discountPercent = 20;
    tierLabel = '28+ night monthly stay (20% off)';
  } else if (clampedNights >= 14) {
    discountPercent = 12;
    tierLabel = '14+ night fortnight rate (12% off)';
  }

  const discountedNightlyInr = Math.round(baseNightlyInr * (1 - discountPercent / 100));
  const baseTotalInr = baseNightlyInr * clampedNights;
  const finalTotalInr = discountedNightlyInr * clampedNights;
  const savingsInr = Math.max(0, baseTotalInr - finalTotalInr);

  return {
    nights: clampedNights,
    baseNightlyInr,
    discountedNightlyInr,
    discountPercent,
    tierLabel,
    baseTotalInr,
    finalTotalInr,
    savingsInr,
  };
}

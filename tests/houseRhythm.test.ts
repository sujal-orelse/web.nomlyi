import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_INCLUSIVE_MEAL_ADDON_INR,
  COWORK_STUDIO_ZONES,
  CURATED_TRAIL_ROUTES,
  WEEKLY_HOUSE_RHYTHM,
  calculateColivePlusValue,
  calculateRateMatrixRow,
  calculateRetreatEstimate,
  filterWeeklyRhythm,
  getHouseCuratorGuide,
} from '../client/src/lib/houseRhythm';

test('WEEKLY_HOUSE_RHYTHM covers all 7 days and filterWeeklyRhythm filters accurately', () => {
  assert.equal(WEEKLY_HOUSE_RHYTHM.length, 7);
  assert.deepEqual(
    WEEKLY_HOUSE_RHYTHM.map((d) => d.id),
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
  );

  const all = filterWeeklyRhythm('All');
  assert.equal(all.length, 7);

  const skillshares = filterWeeklyRhythm('Skillshare');
  assert.equal(skillshares.length, 1);
  assert.equal(skillshares[0].id, 'tue');

  const masterminds = filterWeeklyRhythm('Mastermind');
  assert.equal(masterminds.length, 1);
  assert.equal(masterminds[0].id, 'fri');
});

test('calculateRateMatrixRow computes Studio vs All-Inclusive Meal Plan rates deterministically', () => {
  const studio = calculateRateMatrixRow({
    dailyRate: 2100,
    monthlyRate: 49000,
    planMode: 'studio',
  });
  assert.equal(studio.daily, 2100);
  assert.equal(studio.weekly, Math.round(2100 * 7 * 0.92));
  assert.equal(studio.monthly, 49000);

  const allInclusive = calculateRateMatrixRow({
    dailyRate: 2100,
    monthlyRate: 49000,
    planMode: 'all_inclusive',
  });
  assert.equal(allInclusive.daily, 2100 + ALL_INCLUSIVE_MEAL_ADDON_INR.daily);
  assert.equal(
    allInclusive.weekly,
    Math.round(2100 * 7 * 0.92) + ALL_INCLUSIVE_MEAL_ADDON_INR.weekly
  );
  assert.equal(allInclusive.monthly, 49000 + ALL_INCLUSIVE_MEAL_ADDON_INR.monthly);
});

test('getHouseCuratorGuide returns distinct local immersion guides with fallback', () => {
  const bir = getHouseCuratorGuide('bir-himachal');
  assert.equal(bir.hostName, 'Rohan Kulkarni');
  assert.ok(bir.walkablePlaces.length >= 3);

  const fallback = getHouseCuratorGuide('unknown-slug');
  assert.equal(fallback.hostName, 'Ananya Deshmukh');
});

test('calculateColivePlusValue computes annual savings and break-even nights accurately', () => {
  const stay56 = calculateColivePlusValue({ nightsPerYear: 56, avgNightlyInr: 1750, annualFeeInr: 9500 });
  assert.equal(stay56.grossStayCostInr, 98000);
  assert.equal(stay56.grossStaySavingsInr, 14700);
  assert.equal(stay56.netAnnualBenefitInr, 5200);
  assert.equal(stay56.paysForItself, true);
  assert.equal(stay56.breakEvenNights, 37);

  const shortStay = calculateColivePlusValue({ nightsPerYear: 14, avgNightlyInr: 1750, annualFeeInr: 9500 });
  assert.equal(shortStay.paysForItself, false);
});

test('calculateRetreatEstimate scales buyout totals and house recommendations', () => {
  const smallTeam = calculateRetreatEstimate({ teammates: 10, nights: 5, includeAllInclusiveMeals: false });
  assert.equal(smallTeam.estimatedTotalInr, 10 * 5 * 2850);
  assert.ok(smallTeam.recommendedBuyout.includes('Bir'));

  const largeTeamMeals = calculateRetreatEstimate({ teammates: 24, nights: 4, includeAllInclusiveMeals: true });
  assert.equal(largeTeamMeals.estimatedTotalInr, 24 * 4 * (2850 + 850));
  assert.ok(largeTeamMeals.recommendedBuyout.includes('Anjuna'));
});

test('curated trail presets and cowork studio zones have valid media references', () => {
  assert.equal(CURATED_TRAIL_ROUTES.length, 3);
  assert.equal(COWORK_STUDIO_ZONES.length, 4);
  for (const preset of CURATED_TRAIL_ROUTES) {
    assert.ok(preset.legs.length >= 2);
    assert.ok(preset.image.startsWith('/media/') || preset.image.startsWith('/assets/aistudio/'));
  }
  for (const zone of COWORK_STUDIO_ZONES) {
    assert.ok(zone.specs.length >= 3);
    assert.ok(zone.image.startsWith('/media/') || zone.image.startsWith('/assets/aistudio/'));
  }
});

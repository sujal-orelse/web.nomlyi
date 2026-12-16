import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingPrice,
  checkRoomAvailability,
  evaluateEventRsvp,
  nextSequenceReference,
} from '../server/src/services/bookingRules';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../server/src/services/authService';
import { validateBookingWidgetSubmission } from '../client/src/lib/bookingLogic';

test('checkRoomAvailability validates minNights, blockedDates, and overlapping approved bookings', () => {
  const room = {
    id: 'room-1',
    inventory: 1,
    minNights: 7,
    blockedDates: ['2027-02-10'],
    published: true,
  };

  const tooShort = checkRoomAvailability({
    room,
    checkInDate: '2027-02-01',
    nights: 3,
    existingBookings: [],
    todayStr: '2026-12-11',
  });
  assert.equal(tooShort.available, false);

  const blocked = checkRoomAvailability({
    room,
    checkInDate: '2027-02-05',
    nights: 7,
    existingBookings: [],
    todayStr: '2026-12-11',
  });
  assert.equal(blocked.available, false);

  const overlap = checkRoomAvailability({
    room,
    checkInDate: '2027-03-05',
    nights: 7,
    existingBookings: [
      {
        roomTypeId: 'room-1',
        checkInDate: '2027-03-01',
        nights: 10,
        status: 'approved',
      },
    ],
    todayStr: '2026-12-11',
  });
  assert.equal(overlap.available, false);
  assert.equal(overlap.remainingUnits, 0);

  const ok = checkRoomAvailability({
    room,
    checkInDate: '2027-03-11',
    nights: 7,
    existingBookings: [
      {
        roomTypeId: 'room-1',
        checkInDate: '2027-03-01',
        nights: 10,
        status: 'approved',
      },
    ],
    todayStr: '2026-12-11',
  });
  assert.equal(ok.available, true);
  assert.equal(ok.remainingUnits, 1);
});

test('calculateBookingPrice applies proportional monthly pricing and valid voucher discounts', () => {
  const room = { nightlyRateInr: 2000, monthlyRateInr: 45000 };
  const voucher = {
    id: 'v1',
    code: 'NOMLYI10',
    discountPercent: 10,
    minNights: 7,
    expiresAt: '2027-12-31',
    active: true,
    description: '10% off',
    createdAt: '',
    updatedAt: '',
  };

  const shortWithVoucher = calculateBookingPrice({
    room,
    nights: 10,
    voucher,
    todayStr: '2026-12-11',
  });
  assert.equal(shortWithVoucher.baseAmountInr, 20000);
  assert.equal(shortWithVoucher.discountInr, 2000);
  assert.equal(shortWithVoucher.totalAmountInr, 18000);

  const monthlyNoVoucher = calculateBookingPrice({
    room,
    nights: 30,
    voucher: null,
    todayStr: '2026-12-11',
  });
  assert.equal(monthlyNoVoucher.baseAmountInr, 45000);
  assert.equal(monthlyNoVoucher.totalAmountInr, 45000);
});

test('evaluateEventRsvp enforces capacity waitlist and duplicate email blocking', () => {
  const full = evaluateEventRsvp({
    capacity: 2,
    existingRsvps: [
      { email: 'a@test.com', status: 'confirmed' },
      { email: 'b@test.com', status: 'confirmed' },
    ],
    email: 'c@test.com',
  });
  assert.equal(full.allowed, true);
  assert.equal(full.status, 'waitlisted');

  const dup = evaluateEventRsvp({
    capacity: 5,
    existingRsvps: [{ email: 'A@test.com', status: 'confirmed' }],
    email: 'a@test.com',
  });
  assert.equal(dup.allowed, false);
});

test('nextSequenceReference increments sequential booking references', () => {
  const ref = nextSequenceReference('BK', ['BK-2026-0001', 'BK-2026-0002'], 2026);
  assert.equal(ref, 'BK-2026-0003');
});

test('authService hashes passwords and signs/verifies session tokens', () => {
  const hash = hashPassword('super-secret-pass');
  assert.equal(verifyPassword('super-secret-pass', hash), true);
  assert.equal(verifyPassword('wrong-pass', hash), false);

  const token = signSessionToken({
    sub: 'usr-1',
    email: 'member@test.com',
    name: 'Test Member',
    role: 'member',
  });
  const payload = verifySessionToken(token);
  assert.equal(payload?.email, 'member@test.com');
  assert.equal(verifySessionToken(`${token}tamper`), null);
});

test('validateBookingWidgetSubmission validates required fields and builds target routes', () => {
  const missingDest = validateBookingWidgetSubmission(
    {
      tab: 'live',
      destinationSlug: '',
      checkInDate: '2027-01-10',
      nights: 14,
      voucherCode: '',
      deskType: 'Coworking space',
    },
    '2026-12-11'
  );
  assert.equal(missingDest.valid, false);
  assert.ok(missingDest.errors.destinationSlug);

  const liveValid = validateBookingWidgetSubmission(
    {
      tab: 'live',
      destinationSlug: 'anjuna-goa',
      checkInDate: '2027-01-10',
      nights: 14,
      voucherCode: 'nomlyi10',
      deskType: 'Coworking space',
    },
    '2026-12-11'
  );
  assert.equal(liveValid.valid, true);
  assert.equal(
    liveValid.targetUrl,
    '/colive?destination=anjuna-goa&checkIn=2027-01-10&nights=14&voucher=NOMLYI10'
  );

  const coworkValid = validateBookingWidgetSubmission(
    {
      tab: 'cowork',
      destinationSlug: 'bir-himachal',
      checkInDate: '2027-01-10',
      nights: 14,
      voucherCode: '',
      deskType: 'Private office',
    },
    '2026-12-11'
  );
  assert.equal(coworkValid.valid, true);
  assert.equal(
    coworkValid.targetUrl,
    '/cowork?destination=bir-himachal&deskType=Private+office'
  );
});

import { calculateLongStaySavings } from '../client/src/lib/stayCalculator';

test('calculateLongStaySavings applies tiered drops at 14, 28, and 60 nights', () => {
  const shortStay = calculateLongStaySavings(2500, 7);
  assert.equal(shortStay.discountPercent, 0);
  assert.equal(shortStay.finalTotalInr, 17500);

  const fortnight = calculateLongStaySavings(2500, 14);
  assert.equal(fortnight.discountPercent, 12);
  assert.equal(fortnight.discountedNightlyInr, 2200);
  assert.equal(fortnight.savingsInr, 4200);

  const monthly = calculateLongStaySavings(2500, 28);
  assert.equal(monthly.discountPercent, 20);
  assert.equal(monthly.discountedNightlyInr, 2000);

  const seasonal = calculateLongStaySavings(2500, 60);
  assert.equal(seasonal.discountPercent, 28);
  assert.equal(seasonal.discountedNightlyInr, 1800);
  assert.equal(seasonal.finalTotalInr, 108000);
});

import { calculateTrailPricing } from '../client/src/lib/bookingLogic';
import { buildEventIcsContent } from '../client/src/lib/ics';

test('validateBookingWidgetSubmission handles Day Pass tab routing', () => {
  const dayPass = validateBookingWidgetSubmission(
    {
      tab: 'daypass',
      destinationSlug: 'varkala-kerala',
      checkInDate: '2027-01-10',
      nights: 1,
      voucherCode: '',
      deskType: 'Coworking space',
    },
    '2026-12-11'
  );
  assert.equal(dayPass.valid, true);
  assert.equal(dayPass.targetUrl, '/cowork?destination=varkala-kerala&pass=day');
});

test('calculateTrailPricing sums legs and applies long-stay + optional Colive+ cap', () => {
  const summary = calculateTrailPricing(
    [
      { destinationId: 'goa', destinationName: 'Anjuna, Goa', nightlyRateInr: 2500, nights: 14 },
      { destinationId: 'bir', destinationName: 'Bir, Himachal', nightlyRateInr: 2000, nights: 14 },
    ],
    true
  );
  assert.equal(summary.totalNights, 28);
  assert.equal(summary.baseTotalInr, 63000);
  assert.equal(summary.stayTierPercent, 20);
  assert.equal(summary.memberDiscountPercent, 15);
  assert.equal(summary.totalDiscountPercent, 35);
  assert.equal(summary.finalTotalInr, 40950);
});

test('buildEventIcsContent produces valid RFC 5545 VCALENDAR block', () => {
  const ics = buildEventIcsContent(
    {
      id: 'evt-1',
      destinationId: 'dest-goa',
      slug: 'goa-demo-night',
      title: 'Goa Demo Night, Vol. 4',
      category: 'Demo Night',
      dateIso: '2027-01-22',
      timeLabel: '6:30 PM',
      hostName: 'Ananya',
      description: 'Quick prototypes and dinner.',
      image: '/media/community/demo-night.jpg',
      capacity: 30,
      rsvpCount: 12,
      published: true,
    },
    'Anjuna, Goa'
  );
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20270122T130000Z'));
  assert.ok(ics.includes('SUMMARY:Goa Demo Night\\, Vol. 4'));
  assert.ok(ics.includes('END:VCALENDAR'));
});


export type RhythmDayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type RhythmCategory = 'Ritual' | 'Skillshare' | 'Wellness' | 'Dinner' | 'Mastermind' | 'Excursion';

export interface WeeklyRhythmSlot {
  id: RhythmDayId;
  shortDay: string;
  fullDay: string;
  timeLabel: string;
  category: RhythmCategory;
  title: string;
  summary: string;
  houses: string;
  inspiredNote: string;
}

export const WEEKLY_HOUSE_RHYTHM: readonly WeeklyRhythmSlot[] = [
  {
    id: 'mon',
    shortDay: 'Mon',
    fullDay: 'Monday',
    timeLabel: '09:00 AM',
    category: 'Ritual',
    title: 'House Family Kickoff & Espresso',
    summary:
      'Every resident introduces what they are building this week while the host pairs newcomers with local surf, trail, and dinner circles.',
    houses: 'All houses',
    inspiredNote: 'Included · Courtyard verandah',
  },
  {
    id: 'tue',
    shortDay: 'Tue',
    fullDay: 'Tuesday',
    timeLabel: '01:00 PM',
    category: 'Skillshare',
    title: 'Skillshare Lunch & Learn',
    summary:
      '35-minute peer-led craft talks—from Rust compilers to film color grading—shared casually around the kitchen island.',
    houses: 'Goa · Bir · Varkala',
    inspiredNote: 'Member-led · Optional drop-in',
  },
  {
    id: 'wed',
    shortDay: 'Wed',
    fullDay: 'Wednesday',
    timeLabel: '07:30 AM & 05:00 PM',
    category: 'Wellness',
    title: 'Morning Mobility & Dusk Chai Hour',
    summary:
      'Guided sunrise spinal stretch under the palms or ridge pines, followed by an unplugged afternoon chai and board-game hour.',
    houses: 'All houses',
    inspiredNote: 'Equipment provided · All levels',
  },
  {
    id: 'thu',
    shortDay: 'Thu',
    fullDay: 'Thursday',
    timeLabel: '07:30 PM',
    category: 'Dinner',
    title: 'Long-Table Courtyard Supper',
    summary:
      'Our anchor evening of the week. Fresh regional dishes served family-style by our house cook—strictly laptop-free after seven.',
    houses: 'All houses',
    inspiredNote: 'Included in every stay',
  },
  {
    id: 'fri',
    shortDay: 'Fri',
    fullDay: 'Friday',
    timeLabel: '04:30 PM',
    category: 'Mastermind',
    title: 'Builders Mastermind & Lightning Demos',
    summary:
      'Small-group hot-seat feedback on launches, architecture roadblocks, and side projects before shutting down for the weekend.',
    houses: 'Goa · Bir',
    inspiredNote: 'Peer roundtable · 6–10 residents',
  },
  {
    id: 'sat',
    shortDay: 'Sat',
    fullDay: 'Saturday',
    timeLabel: '07:00 AM',
    category: 'Excursion',
    title: 'Ridge Trek or Coastal Cove Swim',
    summary:
      'Guided Dhauladhar cedar trail walks in Bir, early-tide Anjuna swims in Goa, or quiet South Cliff coastal walks in Varkala.',
    houses: 'Seasonal per house',
    inspiredNote: 'Local guide · Group transport',
  },
  {
    id: 'sun',
    shortDay: 'Sun',
    fullDay: 'Sunday',
    timeLabel: 'All Day',
    category: 'Ritual',
    title: 'Slow Kitchen & Silent Reading Reset',
    summary:
      'No scheduled alarms or group calls. Sourdough on the counter, open hammocks, and quiet desk prep for Monday morning.',
    houses: 'All houses',
    inspiredNote: 'Unscheduled slow pace',
  },
];

export function filterWeeklyRhythm(
  category: 'All' | RhythmCategory
): WeeklyRhythmSlot[] {
  if (category === 'All') return [...WEEKLY_HOUSE_RHYTHM];
  return WEEKLY_HOUSE_RHYTHM.filter((slot) => slot.category === category);
}

export type StayPlanMode = 'studio' | 'all_inclusive';

export const ALL_INCLUSIVE_MEAL_ADDON_INR = {
  daily: 650,
  weekly: 4200,
  monthly: 14000,
} as const;

export function calculateRateMatrixRow(params: {
  dailyRate: number;
  monthlyRate: number;
  planMode: StayPlanMode;
}) {
  const { dailyRate, monthlyRate, planMode } = params;
  const baseWeekly = Math.round(dailyRate * 7 * 0.92);

  if (planMode === 'all_inclusive') {
    return {
      daily: dailyRate + ALL_INCLUSIVE_MEAL_ADDON_INR.daily,
      weekly: baseWeekly + ALL_INCLUSIVE_MEAL_ADDON_INR.weekly,
      monthly: monthlyRate + ALL_INCLUSIVE_MEAL_ADDON_INR.monthly,
      mealNote: 'Includes daily breakfast & chef dinners',
    };
  }

  return {
    daily: dailyRate,
    weekly: baseWeekly,
    monthly: monthlyRate,
    mealNote: '24/7 studio + Thursday dinner + coffee bar',
  };
}

export interface HouseCuratorGuide {
  hostName: string;
  hostRole: string;
  hostNote: string;
  bestFor: string;
  acousticSpec: string;
  walkablePlaces: ReadonlyArray<{
    place: string;
    time: string;
  }>;
}

const HOUSE_CURATOR_GUIDES: Record<string, HouseCuratorGuide> = {
  'anjuna-goa': {
    hostName: 'Ananya Deshmukh',
    hostRole: 'Community Host · Anjuna House',
    hostNote:
      'We keep mornings serene for deep sprint blocks and gather barefoot in the laterite courtyard by sunset. Mondays start with cold-brew onboarding and beach rides.',
    bestFor: 'Product engineers, winter sun sprints & post-work swims',
    acousticSpec: 'Dual 300 Mbps fiber · 4 acoustic call pods · 50 dB library zone',
    walkablePlaces: [
      { place: 'Anjuna Rocky Cove', time: '8 min walk' },
      { place: 'Specialty Coffee Roaster', time: '4 min cycle' },
      { place: 'Wednesday Flea & Organic Produce', time: '6 min walk' },
      { place: 'Mopa Intl Airport (GOX)', time: '45 min cab' },
    ],
  },
  'bir-himachal': {
    hostName: 'Rohan Kulkarni',
    hostRole: 'House Curator · Bir Cedar House',
    hostNote:
      'Life here syncs cleanly with mountain daylight. Most residents knock out five uninterrupted hours before lunch, then hit the pine trail or share cardamom chai on the ridge deck.',
    bestFor: 'Quiet deep work, architectural clarity & weekend alpine hikes',
    acousticSpec: '250 Mbps dedicated fiber · Solar battery bank · Heated work hall',
    walkablePlaces: [
      { place: 'Billing Forest Trailhead', time: '3 min walk' },
      { place: 'Tibetan Colony Bakeries', time: '7 min walk' },
      { place: 'Paragliding Landing Meadow', time: '12 min walk' },
      { place: 'Kangra Airport (DHM)', time: '90 min cab' },
    ],
  },
  'dharamkot-dharamshala': {
    hostName: 'Nomlyi Concierge',
    hostRole: 'Loghuts by Nomlyi · Dharamkot, Dharamshala',
    hostNote:
      'Because life deserves more than weekends. Settle into our warm timber Tree Houses or panoramic Sky Domes with Balcony, start with mountain breakfast included, and work from the forest café & coworking lounge.',
    bestFor: 'Forest-canopy getaways, remote work sprints & quiet mountain evenings',
    acousticSpec: 'Property-wide Wi-Fi · Coworking & meeting room · Café & restaurant',
    walkablePlaces: [
      { place: 'McLeod Ganj', time: '15 min' },
      { place: 'Dharamshala (Bus stand & cable ropeway)', time: '30 min' },
      { place: 'Kangra Airport (DHM)', time: '45 min' },
      { place: 'Reception, Café & Restaurant', time: 'On-site' },
    ],
  },
  'varkala-kerala': {
    hostName: 'Meera Nair',
    hostRole: 'Community Lead · Varkala Cliff House',
    hostNote:
      'Designed for writers, solo founders, and slower monthly stays. Sunrise breathwork happens directly above the swells before the quiet AC library opens at eight.',
    bestFor: 'Long-form writing, solo creative sprints & coastal calm',
    acousticSpec: '300 Mbps fiber · Silent AC library + breezy shaded verandah',
    walkablePlaces: [
      { place: 'South Cliff Quiet Beach', time: '5 min stair walk' },
      { place: 'Filter Coffee & Fresh Coconut Stand', time: '2 min walk' },
      { place: 'Kappil Backwater Kayak Launch', time: '14 min ride' },
      { place: 'Trivandrum Airport (TRV)', time: '50 min cab' },
    ],
  },
};

export function getHouseCuratorGuide(slug?: string): HouseCuratorGuide {
  if (slug && HOUSE_CURATOR_GUIDES[slug]) {
    return HOUSE_CURATOR_GUIDES[slug];
  }
  return HOUSE_CURATOR_GUIDES['anjuna-goa'];
}

export interface ColivePlusValueEstimate {
  nightsPerYear: number;
  avgNightlyInr: number;
  annualFeeInr: number;
  memberDiscountPercent: number;
  grossStayCostInr: number;
  grossStaySavingsInr: number;
  netAnnualBenefitInr: number;
  breakEvenNights: number;
  paysForItself: boolean;
}

export function calculateColivePlusValue(params: {
  nightsPerYear: number;
  avgNightlyInr?: number;
  annualFeeInr?: number;
}): ColivePlusValueEstimate {
  const nightsPerYear = Math.max(7, Math.min(180, Math.round(params.nightsPerYear)));
  const avgNightlyInr = Math.max(1000, params.avgNightlyInr ?? 1750);
  const annualFeeInr = Math.max(1000, params.annualFeeInr ?? 9500);
  const memberDiscountPercent = 15;

  const grossStayCostInr = nightsPerYear * avgNightlyInr;
  const grossStaySavingsInr = Math.round(grossStayCostInr * (memberDiscountPercent / 100));
  const netAnnualBenefitInr = grossStaySavingsInr - annualFeeInr;
  const breakEvenNights = Math.ceil(annualFeeInr / (avgNightlyInr * (memberDiscountPercent / 100)));

  return {
    nightsPerYear,
    avgNightlyInr,
    annualFeeInr,
    memberDiscountPercent,
    grossStayCostInr,
    grossStaySavingsInr,
    netAnnualBenefitInr,
    breakEvenNights,
    paysForItself: netAnnualBenefitInr >= 0,
  };
}

export interface RetreatEstimateBreakdown {
  teammates: number;
  nights: number;
  perPersonNightlyInr: number;
  estimatedTotalInr: number;
  perPersonTotalInr: number;
  recommendedBuyout: string;
}

export function calculateRetreatEstimate(params: {
  teammates: number;
  nights: number;
  includeAllInclusiveMeals?: boolean;
}): RetreatEstimateBreakdown {
  const teammates = Math.max(6, Math.min(36, Math.round(params.teammates)));
  const nights = Math.max(3, Math.min(21, Math.round(params.nights)));
  const basePerPersonNight = 2850;
  const mealPerPersonNight = params.includeAllInclusiveMeals ? 850 : 0;
  const perPersonNightlyInr = basePerPersonNight + mealPerPersonNight;
  const perPersonTotalInr = perPersonNightlyInr * nights;
  const estimatedTotalInr = perPersonTotalInr * teammates;
  const recommendedBuyout =
    teammates <= 14
      ? 'Bir Cedar Ridge or Varkala Cliff House'
      : 'Anjuna Courtyard Full-Villa Buyout';

  return {
    teammates,
    nights,
    perPersonNightlyInr,
    estimatedTotalInr,
    perPersonTotalInr,
    recommendedBuyout,
  };
}

export interface CuratedTrailPreset {
  id: string;
  title: string;
  seasonWindow: string;
  summary: string;
  image: string;
  biome: 'goa' | 'himachal' | 'kerala';
  legs: ReadonlyArray<{
    destinationId: string;
    nights: number;
  }>;
}

export const CURATED_TRAIL_ROUTES: readonly CuratedTrailPreset[] = [
  {
    id: 'coast-to-cliff',
    title: 'Winter Coast-to-Cliff',
    seasonWindow: 'Dec – Mar · 28 nights',
    summary: 'Two weeks of sunny courtyard focus in Anjuna followed by tranquil coastal mornings on Varkala’s South Cliff.',
    image: '/media/goa/rooftop-work.jpg',
    biome: 'goa',
    legs: [
      { destinationId: 'dest-goa', nights: 14 },
      { destinationId: 'dest-varkala', nights: 14 },
    ],
  },
  {
    id: 'cliff-to-cedar',
    title: 'Spring Cedar Reset',
    seasonWindow: 'Mar – Jun · 28 nights',
    summary: 'Transition seamlessly from Malabar sea breeze into crisp 1,500m Dhauladhar pine focus in Bir.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06__1__eb828dbe.jpeg',
    biome: 'himachal',
    legs: [
      { destinationId: 'dest-varkala', nights: 14 },
      { destinationId: 'dest-bir', nights: 14 },
    ],
  },
  {
    id: 'three-house-circuit',
    title: 'Full Three-House Circuit',
    seasonWindow: 'Year-round · 42 nights',
    summary: 'Experience all three signature Nomlyi architectures under one pass with 20% stay + Colive+ stacking.',
    image: '/media/kerala/cliff.jpg',
    biome: 'kerala',
    legs: [
      { destinationId: 'dest-goa', nights: 14 },
      { destinationId: 'dest-varkala', nights: 14 },
      { destinationId: 'dest-bir', nights: 14 },
    ],
  },
];

export interface CoworkZoneSpec {
  id: string;
  label: string;
  headline: string;
  acousticRating: string;
  summary: string;
  image: string;
  biome: 'work' | 'goa' | 'himachal';
  specs: readonly string[];
}

export const COWORK_STUDIO_ZONES: readonly CoworkZoneSpec[] = [
  {
    id: 'focus-hall',
    label: 'Deep Work Hall',
    headline: 'Library-grade silence isolated from courtyards.',
    acousticRating: '48 dB ambient cap · Baffled ceiling panels',
    summary: 'Solid teak desks, Herman Miller-style lumbar chairs, glare-free 4000K task lighting, and dual-ISP fiber ports at every seat.',
    image: '/media/work/ergonomic-desks.jpg',
    biome: 'work',
    specs: ['Dual 300 Mbps fiber + failover', '27-inch USB-C dock rentals', 'Zero calls policy inside hall'],
  },
  {
    id: 'call-pods',
    label: 'Acoustic Call Pods',
    headline: 'Soundproof booths built for investor & standup calls.',
    acousticRating: '-32 dB vocal isolation · Fresh air circulation',
    summary: 'Reserved in 30-minute or 2-hour slots via member keycard with diffused ring fill-lighting and Ethernet hardlines.',
    image: '/media/work/booth-call.jpg',
    biome: 'work',
    specs: ['Ethernet Cat6 wall jack', 'Magnetic privacy glass', 'Bookable on the half-hour'],
  },
  {
    id: 'rooftop-terrace',
    label: 'Breezy Terrace Desks',
    headline: 'Shaded verandah tables framed by coastal palms.',
    acousticRating: 'Open air · High-output outdoor mesh Wi-Fi',
    summary: 'Built for afternoon reading, pair programming, and sunlit sketching between scheduled deep-work sprints.',
    image: '/media/goa/rooftop-work.jpg',
    biome: 'goa',
    specs: ['Covered rain/sun canopy', 'Espresso bar steps away', 'Power outlets at every table'],
  },
  {
    id: 'ridge-studio',
    label: 'Cedar Ridge Studio',
    headline: 'Panoramic mountain glazing facing Dhauladhar peaks.',
    acousticRating: 'Heated floor · Solar + generator UPS backup',
    summary: 'Triple-glazed views of the Kangra valley paired with dedicated standing desk bays and fireplace lounge breaks.',
    image: '/media/himachal/mountain-desk.jpg',
    biome: 'himachal',
    specs: ['250 Mbps leased line', 'Standing desk converters', 'Silent 12-hour battery inverter'],
  },
];

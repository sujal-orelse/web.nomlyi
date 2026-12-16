export const SITE_CONFIG = {
  brandName: 'nomlyi',
  fullBrandName: 'Nomlyi',
  ecosystemTagline: 'Stay · Work · Unwind · Belong',
  technologyPartner: 'ORELSE',
  tagline: 'Tropical modernist coliving houses, quiet acoustic studios, and team offsites across India.',
  // Guard any placeholder reviews or illustrative figures under this flag so visitors never mistake demo proof for real metrics
  isDemoContent: true,
  demoBadgeLabel: 'Sample content',
  founderNote: 'Built for unhurried remote work across Goa, Himachal & Kerala',
  contact: {
    whatsappNumber: '+919820045120',
    phoneDisplay: '+91 98200 45120',
    phoneHref: 'tel:+919820045120',
    email: 'concierge@nomlyi.in',
    replyPromise: 'We reply the same day',
    instagramUrl: 'https://instagram.com',
    linkedinUrl: 'https://linkedin.com',
  },
} as const;

export const V3_TOKENS = {
  papaya: '#FF5A1F',
  papayaDark: '#B83406',
  marigold: '#FFB400',
  hibiscus: '#D81B60',
  lagoon: '#00A6A6',
  lagoonDark: '#006E6E',
  palm: '#0B7A55',
  indigoNight: '#161615',
  cream: '#FFF9EF',
  creamDeep: '#FFEBCB',
  ink: '#0F2A2E',
  ink700: '#35505A',
  ink500: '#556C75',
  line: '#EADFCB',
  white: '#FFFFFF',
} as const;

export const COLOR_CONTRAST_PAIRS: ReadonlyArray<{
  label: string;
  fg: string;
  bg: string;
  minRatio: number;
}> = [
  { label: 'ink on papaya', fg: V3_TOKENS.ink, bg: V3_TOKENS.papaya, minRatio: 4.5 },
  { label: 'ink on marigold', fg: V3_TOKENS.ink, bg: V3_TOKENS.marigold, minRatio: 4.5 },
  { label: 'white on hibiscus', fg: V3_TOKENS.white, bg: V3_TOKENS.hibiscus, minRatio: 4.5 },
  { label: 'ink on lagoon', fg: V3_TOKENS.ink, bg: V3_TOKENS.lagoon, minRatio: 4.5 },
  { label: 'white on palm', fg: V3_TOKENS.white, bg: V3_TOKENS.palm, minRatio: 4.5 },
  { label: 'white on indigo-night', fg: V3_TOKENS.white, bg: V3_TOKENS.indigoNight, minRatio: 4.5 },
  { label: 'ink on cream', fg: V3_TOKENS.ink, bg: V3_TOKENS.cream, minRatio: 4.5 },
  { label: 'ink on cream-deep', fg: V3_TOKENS.ink, bg: V3_TOKENS.creamDeep, minRatio: 4.5 },
];

export interface HouseTheme {
  accent: string;
  accent2: string;
  accentText: string;
  coords: string;
  stampTitle: string;
}

export const HOUSE_THEMES: Record<string, HouseTheme> = {
  'anjuna-goa': {
    accent: V3_TOKENS.papaya,
    accent2: V3_TOKENS.hibiscus,
    accentText: V3_TOKENS.ink,
    coords: '15.5736° N, 73.7407° E',
    stampTitle: 'GOA · COASTAL ARCH',
  },
  'bir-himachal': {
    accent: V3_TOKENS.lagoon,
    accent2: V3_TOKENS.indigoNight,
    accentText: V3_TOKENS.ink,
    coords: '32.0434° N, 76.7239° E',
    stampTitle: 'BIR · ALPINE CEDAR',
  },
  'dharamkot-dharamshala': {
    accent: V3_TOKENS.palm,
    accent2: V3_TOKENS.marigold,
    accentText: V3_TOKENS.white,
    coords: '32.2485° N, 76.3264° E',
    stampTitle: 'DHARAMKOT · LOGHUTS',
  },
  'varkala-kerala': {
    accent: V3_TOKENS.palm,
    accent2: V3_TOKENS.marigold,
    accentText: V3_TOKENS.white,
    coords: '8.7379° N, 76.7163° E',
    stampTitle: 'KERALA · LATERITE CLIFF',
  },
};

export function getHouseTheme(slug?: string): HouseTheme {
  if (slug && HOUSE_THEMES[slug]) return HOUSE_THEMES[slug];
  return HOUSE_THEMES['anjuna-goa'];
}

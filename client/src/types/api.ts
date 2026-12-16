export type UserRole = 'member' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string;
  country: string;
  tagline: string;
  summary: string;
  heroImage: string;
  gallery: string[];
  monthlyFromInr: number;
  nightlyFromInr: number;
  wifiMbps: number;
  climateNote: string;
  tags: Array<'Beach' | 'Mountains' | 'City' | 'Work-ready'>;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  highlights: string[];
  featured: boolean;
  published: boolean;
}

export interface Deal {
  id: string;
  slug: string;
  title: string;
  destinationId?: string;
  subtitle: string;
  discountBadge: string;
  voucherCode: string;
  minNights: number;
  validWindow: string;
  accentColor: 'papaya' | 'sun' | 'lagoon' | 'coral';
  published: boolean;
}

export interface RoomType {
  id: string;
  destinationId: string;
  slug: string;
  name: string;
  category: 'Private Studio' | 'En-suite Room' | 'Garden Loft';
  description: string;
  image: string;
  nightlyRateInr: number;
  monthlyRateInr: number;
  minNights: number;
  inventory: number;
  capacityGuests: number;
  amenities: string[];
  blockedDates: string[];
  published: boolean;
}

export interface CoworkSpace {
  id: string;
  destinationId: string;
  slug: string;
  name: string;
  deskType: 'Coworking space' | 'Private office';
  summary: string;
  image: string;
  dayPassInr: number;
  monthlyDeskInr: number;
  seatsAvailable: number;
  hours: string;
  amenities: string[];
  published: boolean;
}

export interface CommunityEvent {
  id: string;
  destinationId: string;
  slug: string;
  title: string;
  category: 'Workshop' | 'Dinner' | 'Wellness' | 'Demo Night';
  dateIso: string;
  timeLabel: string;
  hostName: string;
  description: string;
  image: string;
  capacity: number;
  rsvpCount: number;
  published: boolean;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  category: 'Remote Craft' | 'Field Notes' | 'Architecture' | 'Community';
  excerpt: string;
  body: string;
  authorName: string;
  authorRole: string;
  readMinutes: number;
  publishedDate: string;
  image: string;
  published: boolean;
}

export interface MemberStory {
  id: string;
  memberName: string;
  roleAndCompany: string;
  destinationName: string;
  stayDuration: string;
  quote: string;
  outcomeMetric: string;
  published: boolean;
}

export interface Voucher {
  id: string;
  code: string;
  discountPercent: number;
  minNights: number;
  expiresAt: string;
  active: boolean;
  description: string;
}

export type BookingStatus = 'pending' | 'approved' | 'waitlisted' | 'declined' | 'cancelled';
export type EnquiryStatus = 'new' | 'contacted' | 'qualified' | 'archived';

export interface BookingRequest {
  id: string;
  reference: string;
  destinationId: string;
  roomTypeId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  nights: number;
  checkOutDate: string;
  guestsCount: number;
  voucherCode?: string;
  baseAmountInr: number;
  discountInr: number;
  totalAmountInr: number;
  notes?: string;
  country?: string;
  needMonitor?: boolean;
  status: BookingStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CoworkEnquiry {
  id: string;
  reference: string;
  destinationId: string;
  deskType: 'Coworking space' | 'Private office';
  name: string;
  email: string;
  country?: string;
  company?: string;
  teamSize: number;
  startDate: string;
  durationMonths: number;
  needMonitor?: boolean;
  notes?: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt: string;
}

export interface RetreatLead {
  id: string;
  reference: string;
  destinationId: string;
  contactName: string;
  contactEmail: string;
  country?: string;
  companyName: string;
  teamSize: number;
  preferredMonth: string;
  nights: number;
  budgetTier: string;
  needMonitor?: boolean;
  goals?: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  interest: 'Coliving' | 'Coworking' | 'Team Retreats' | 'All';
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  heroPriceLabel: string;
  membershipMonthlyInr: number;
  membershipAnnualInr: number;
  whatsappNumber: string;
  contactEmail: string;
  showBusinessNav: boolean;
  instagramUrl: string;
  linkedinUrl: string;
  trustStats: {
    totalStaysLabel: string;
    ratingLabel: string;
    returnRateLabel: string;
    monthlyEventsLabel: string;
  };
}

export interface BootstrapData {
  destinations: Destination[];
  roomTypes: RoomType[];
  coworkSpaces: CoworkSpace[];
  events: CommunityEvent[];
  posts: JournalPost[];
  stories: MemberStory[];
  deals: Deal[];
  settings: SiteSettings;
  availableMedia: string[];
}

export type WellnessGoal = 'reset' | 'deep-work' | 'community';

export interface NomiRecommendation {
  wellnessScore: number;
  recommendedHouse: string;
  destinationSlug: string;
  plan: string;
  cadence: string;
  calendarBreakSuggestions: string[];
  hyperlocalExperiences: string[];
  itineraryOutline: Array<{ dayRange: string; focus: string; ritual: string }>;
  conciergeReply: string;
  source: 'gemini' | 'nomi-rules';
}

export interface WellnessAssessment {
  id: string;
  energy: number;
  focus: number;
  burnoutRisk: number;
  goal: WellnessGoal;
  wellnessScore: number;
  recommendedHouse: string;
  plan: string;
  cadence: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  reflection: string;
  mood: 'grounded' | 'energized' | 'reflective' | 'recharging';
  houseOrEvent?: string;
  createdAt: string;
}

export interface NomlyiOneProfile {
  assessments: WellnessAssessment[];
  journalEntries: JournalEntry[];
  loyalty: {
    tier: string;
    staysCount: number;
    memberDiscountPercent: number;
    nextReward: string;
  };
}

export type PartnerCategory =
  | 'Partner Property'
  | 'Wellness Provider'
  | 'Experience Partner'
  | 'Cafe / Coworking Space'
  | 'Corporate / Team Partner';

export interface PartnerApplication {
  id: string;
  reference: string;
  organizationName: string;
  category: PartnerCategory;
  contactName: string;
  contactEmail: string;
  location: string;
  wellnessOfferings: string[];
  notes?: string;
  status: 'pending' | 'active' | 'paused';
  createdAt: string;
}

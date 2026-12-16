export type UserRole = 'member' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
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
  createdAt: string;
  updatedAt: string;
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
  blockedDates: string[]; // YYYY-MM-DD dates blocked by admin
  published: boolean;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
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
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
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
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface EventRsvp {
  id: string;
  eventId: string;
  name: string;
  email: string;
  notes?: string;
  status: 'confirmed' | 'waitlisted';
  createdAt: string;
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
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Voucher {
  id: string;
  code: string;
  discountPercent: number;
  minNights: number;
  expiresAt: string;
  active: boolean;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus = 'pending' | 'approved' | 'waitlisted' | 'declined' | 'cancelled';

export interface BookingRequest {
  id: string;
  reference: string;
  userId?: string;
  destinationId: string;
  roomTypeId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string; // YYYY-MM-DD
  nights: number;
  checkOutDate: string; // YYYY-MM-DD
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
  updatedBy?: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'qualified' | 'archived';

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
  updatedAt: string;
  updatedBy?: string;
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
  updatedAt: string;
  updatedBy?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  interest: 'Coliving' | 'Coworking' | 'Team Retreats' | 'All';
  createdAt: string;
}

export type WellnessGoal = 'reset' | 'deep-work' | 'community';

export interface WellnessAssessment {
  id: string;
  userId?: string;
  email?: string;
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
  userId: string;
  title: string;
  reflection: string;
  mood: 'grounded' | 'energized' | 'reflective' | 'recharging';
  houseOrEvent?: string;
  createdAt: string;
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
  updatedAt: string;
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
  adminCredentialHash?: string; // scrypt hash set via first-run admin claim if env ADMIN_PASSCODE is unset
  updatedAt: string;
  updatedBy?: string;
}

export interface DatabaseSchema {
  users: User[];
  destinations: Destination[];
  roomTypes: RoomType[];
  coworkSpaces: CoworkSpace[];
  events: CommunityEvent[];
  rsvps: EventRsvp[];
  posts: JournalPost[];
  stories: MemberStory[];
  deals: Deal[];
  vouchers: Voucher[];
  bookings: BookingRequest[];
  coworkEnquiries: CoworkEnquiry[];
  retreatLeads: RetreatLead[];
  subscribers: NewsletterSubscriber[];
  wellnessAssessments?: WellnessAssessment[];
  journalEntries?: JournalEntry[];
  partnerApplications?: PartnerApplication[];
  settings: SiteSettings;
}

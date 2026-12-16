import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  phone: z.string().trim().max(24).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const adminClaimSchema = z.object({
  passcode: z.string().min(8, 'Admin passcode must be at least 8 characters').max(128),
});

export const adminLoginSchema = z.object({
  passcode: z.string().min(1, 'Passcode is required'),
});

export const bookingCreateSchema = z.object({
  destinationId: z.string().trim().min(1, 'Choose a destination'),
  roomTypeId: z.string().trim().min(1, 'Choose a room type'),
  guestName: z.string().trim().min(2, 'Full name is required').max(100),
  guestEmail: z.string().trim().email('Valid email is required'),
  guestPhone: z.string().trim().min(7, 'Phone / WhatsApp number is required').max(25),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid check-in date'),
  nights: z.coerce.number().int().min(3, 'Minimum stay is 3 nights').max(365),
  guestsCount: z.coerce.number().int().min(1).max(4).default(1),
  voucherCode: z.string().trim().max(32).optional(),
  notes: z.string().trim().max(600).optional(),
  country: z.string().trim().max(80).optional(),
  needMonitor: z.boolean().optional(),
  submittedAfterMs: z.coerce.number().int().min(400, 'Please take a moment before submitting.').optional(),
  website: z.string().max(0).optional(), // honeypot
});

export const coworkEnquirySchema = z.object({
  destinationId: z.string().trim().min(1, 'Choose a destination'),
  deskType: z.enum(['Coworking space', 'Private office']),
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  country: z.string().trim().max(80).optional(),
  company: z.string().trim().max(100).optional(),
  teamSize: z.coerce.number().int().min(1).max(100),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date'),
  durationMonths: z.coerce.number().int().min(1).max(24),
  needMonitor: z.boolean().optional(),
  notes: z.string().trim().max(600).optional(),
  submittedAfterMs: z.coerce.number().int().min(400, 'Please take a moment before submitting.').optional(),
  website: z.string().max(0).optional(),
});

export const retreatLeadSchema = z.object({
  destinationId: z.string().trim().min(1, 'Choose a destination'),
  contactName: z.string().trim().min(2, 'Your name is required').max(100),
  contactEmail: z.string().trim().email('Work email is required'),
  country: z.string().trim().max(80).optional(),
  companyName: z.string().trim().min(2, 'Company name is required').max(120),
  teamSize: z.coerce.number().int().min(4, 'Retreats start at 4 people').max(120),
  preferredMonth: z.string().trim().min(3, 'Preferred month is required').max(40),
  nights: z.coerce.number().int().min(2).max(30),
  budgetTier: z.string().trim().min(2, 'Select a budget range').max(60),
  needMonitor: z.boolean().optional(),
  goals: z.string().trim().max(800).optional(),
  submittedAfterMs: z.coerce.number().int().min(400, 'Please take a moment before submitting.').optional(),
  website: z.string().max(0).optional(),
});

export const rsvpSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  notes: z.string().trim().max(300).optional(),
  website: z.string().max(0).optional(),
});

export const subscriberSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  name: z.string().trim().max(80).optional(),
  interest: z.enum(['Coliving', 'Coworking', 'Team Retreats', 'All']).default('All'),
  website: z.string().max(0).optional(),
});

export const voucherValidateSchema = z.object({
  code: z.string().trim().min(2, 'Enter a voucher code').max(32),
  nights: z.coerce.number().int().min(1).optional().default(14),
});

export const adminStatusUpdateSchema = z.object({
  status: z.enum(['pending', 'approved', 'waitlisted', 'declined', 'cancelled', 'new', 'contacted', 'qualified', 'archived']),
  adminNotes: z.string().trim().max(1000).optional(),
});

export const blockDatesSchema = z.object({
  dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(180),
});

export const destinationUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(60).default('India'),
  tagline: z.string().trim().min(4).max(160),
  summary: z.string().trim().min(10).max(1000),
  heroImage: z.string().trim().min(1),
  gallery: z.array(z.string().trim().min(1)).default([]),
  monthlyFromInr: z.coerce.number().int().positive(),
  wifiMbps: z.coerce.number().int().positive(),
  climateNote: z.string().trim().min(2).max(120),
  highlights: z.array(z.string().trim().min(1)).default([]),
  featured: z.boolean().default(true),
  published: z.boolean().default(true),
});

export const roomUpsertSchema = z.object({
  destinationId: z.string().trim().min(1),
  slug: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(100),
  category: z.enum(['Private Studio', 'En-suite Room', 'Garden Loft']),
  description: z.string().trim().min(10).max(800),
  image: z.string().trim().min(1),
  nightlyRateInr: z.coerce.number().int().positive(),
  monthlyRateInr: z.coerce.number().int().positive(),
  minNights: z.coerce.number().int().min(1).max(90),
  inventory: z.coerce.number().int().min(1).max(100),
  capacityGuests: z.coerce.number().int().min(1).max(6),
  amenities: z.array(z.string().trim().min(1)).default([]),
  published: z.boolean().default(true),
});

export const eventUpsertSchema = z.object({
  destinationId: z.string().trim().min(1),
  slug: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(120),
  category: z.enum(['Workshop', 'Dinner', 'Wellness', 'Demo Night']),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeLabel: z.string().trim().min(2).max(40),
  hostName: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(800),
  image: z.string().trim().min(1),
  capacity: z.coerce.number().int().min(1).max(500),
  published: z.boolean().default(true),
});

export const postUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(140),
  category: z.enum(['Remote Craft', 'Field Notes', 'Architecture', 'Community']),
  excerpt: z.string().trim().min(10).max(400),
  body: z.string().trim().min(20).max(8000),
  authorName: z.string().trim().min(2).max(80),
  authorRole: z.string().trim().min(2).max(80),
  readMinutes: z.coerce.number().int().min(1).max(45),
  publishedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  image: z.string().trim().min(1),
  published: z.boolean().default(true),
});

export const dealUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(120),
  destinationId: z.string().trim().optional(),
  subtitle: z.string().trim().min(5).max(300),
  discountBadge: z.string().trim().min(2).max(40),
  voucherCode: z.string().trim().min(2).max(32).transform((v) => v.toUpperCase()),
  minNights: z.coerce.number().int().min(1).max(180),
  validWindow: z.string().trim().min(3).max(60),
  accentColor: z.enum(['papaya', 'sun', 'lagoon', 'coral']).default('papaya'),
  published: z.boolean().default(true),
});

export const voucherUpsertSchema = z.object({
  code: z.string().trim().min(2).max(32).transform((v) => v.toUpperCase()),
  discountPercent: z.coerce.number().int().min(1).max(90),
  minNights: z.coerce.number().int().min(1).max(180),
  expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  active: z.boolean().default(true),
  description: z.string().trim().min(3).max(200),
});

export const settingsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(60).optional(),
  heroPriceLabel: z.string().trim().min(3).max(80).optional(),
  membershipMonthlyInr: z.coerce.number().int().positive().optional(),
  membershipAnnualInr: z.coerce.number().int().positive().optional(),
  whatsappNumber: z.string().trim().min(6).max(24).optional(),
  contactEmail: z.string().trim().email().optional(),
  showBusinessNav: z.boolean().optional(),
  instagramUrl: z.string().trim().url().optional(),
  linkedinUrl: z.string().trim().url().optional(),
});

export const wellnessAssessmentSchema = z.object({
  energy: z.coerce.number().int().min(1).max(10),
  focus: z.coerce.number().int().min(1).max(10),
  burnoutRisk: z.coerce.number().int().min(1).max(10),
  goal: z.enum(['reset', 'deep-work', 'community']),
  email: z.string().trim().email().optional().or(z.literal('')),
});

export const nomiRecommendSchema = z.object({
  energy: z.coerce.number().int().min(1).max(10).default(6),
  focus: z.coerce.number().int().min(1).max(10).default(7),
  burnoutRisk: z.coerce.number().int().min(1).max(10).default(5),
  goal: z.enum(['reset', 'deep-work', 'community']).default('reset'),
  prompt: z.string().trim().max(600).optional(),
  workHoursPerDay: z.coerce.number().int().min(1).max(14).default(6),
});

export const journalEntrySchema = z.object({
  title: z.string().trim().min(2).max(120),
  reflection: z.string().trim().min(4).max(1200),
  mood: z.enum(['grounded', 'energized', 'reflective', 'recharging']).default('grounded'),
  houseOrEvent: z.string().trim().max(120).optional(),
});

export const partnerOnboardSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  category: z.enum([
    'Partner Property',
    'Wellness Provider',
    'Experience Partner',
    'Cafe / Coworking Space',
    'Corporate / Team Partner',
  ]),
  contactName: z.string().trim().min(2).max(100),
  contactEmail: z.string().trim().email(),
  location: z.string().trim().min(2).max(120),
  wellnessOfferings: z.array(z.string().trim().min(2).max(80)).min(1).max(10),
  notes: z.string().trim().max(800).optional(),
});

export const partnerStatusSchema = z.object({
  status: z.enum(['pending', 'active', 'paused']),
});

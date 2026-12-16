import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../../config/env';
import { mutateDb, readDb } from '../../db/store';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  SESSION_COOKIE_NAME,
  type AuthenticatedRequest,
} from '../../middlewares/auth';
import { AppError, asyncHandler } from '../../middlewares/errorHandler';
import { hashPassword, signSessionToken, verifyPassword } from '../../services/authService';
import {
  addDaysIso,
  calculateBookingPrice,
  checkRoomAvailability,
  evaluateEventRsvp,
  nextSequenceReference,
} from '../../services/bookingRules';
import {
  adminClaimSchema,
  adminLoginSchema,
  adminStatusUpdateSchema,
  blockDatesSchema,
  bookingCreateSchema,
  coworkEnquirySchema,
  dealUpsertSchema,
  destinationUpsertSchema,
  eventUpsertSchema,
  journalEntrySchema,
  loginSchema,
  nomiRecommendSchema,
  partnerOnboardSchema,
  partnerStatusSchema,
  postUpsertSchema,
  registerSchema,
  retreatLeadSchema,
  roomUpsertSchema,
  rsvpSchema,
  settingsUpdateSchema,
  subscriberSchema,
  voucherUpsertSchema,
  voucherValidateSchema,
  wellnessAssessmentSchema,
} from '../../validators/schemas';
import { generateNomiRecommendation } from '../../services/nomiIntelligence';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts. Please wait a few minutes.' },
  },
});

const publicWriteLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many submissions. Please wait a moment.' },
  },
});

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

function sanitizePublicSettings(db: ReturnType<typeof readDb>) {
  const { adminCredentialHash: _removed, ...publicSettings } = db.settings;
  return publicSettings;
}

function csvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function scanAvailableMedia(): string[] {
  const roots = [
    { dir: path.resolve(process.cwd(), 'client/public/media'), prefix: '/media' },
    { dir: path.resolve(process.cwd(), 'client/public/assets/aistudio'), prefix: '/assets/aistudio' },
  ];
  const results: string[] = [];

  for (const root of roots) {
    if (!fs.existsSync(root.dir)) continue;

    function walk(dir: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith('.') || entry.name === 'CREDITS.md') continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else {
          const rel = path.relative(root.dir, fullPath).split(path.sep).join('/');
          results.push(`${root.prefix}/${rel}`);
        }
      }
    }

    walk(root.dir);
  }

  return results.sort();
}

// Health check
router.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// ================= AUTH =================

router.get(
  '/auth/me',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    res.json({
      success: true,
      data: {
        user: req.user
          ? { id: req.user.sub, email: req.user.email, name: req.user.name, role: req.user.role }
          : null,
      },
    });
  })
);

router.get(
  '/auth/admin/status',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    const envConfigured = Boolean(env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0);
    const claimed = envConfigured || Boolean(db.settings.adminCredentialHash);
    res.json({
      success: true,
      data: {
        claimed,
        envManaged: envConfigured,
      },
    });
  })
);

router.post(
  '/auth/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);
    const normalizedEmail = input.email.toLowerCase();

    const user = await mutateDb((db) => {
      const exists = db.users.some((u) => u.email.toLowerCase() === normalizedEmail);
      if (exists) {
        throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.', {
          email: 'Email is already registered',
        });
      }
      const now = new Date().toISOString();
      const created = {
        id: `usr-${crypto.randomUUID()}`,
        name: input.name,
        email: normalizedEmail,
        passwordHash: hashPassword(input.password),
        role: 'member' as const,
        phone: input.phone,
        createdAt: now,
        updatedAt: now,
      };
      db.users.push(created);
      return created;
    });

    const token = signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    setSessionCookie(res, token);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      },
    });
  })
);

router.post(
  '/auth/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
    }

    const token = signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    setSessionCookie(res, token);

    res.json({
      success: true,
      data: {
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      },
    });
  })
);

router.post(
  '/auth/admin/claim',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = adminClaimSchema.parse(req.body);
    if (env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0) {
      throw new AppError(403, 'ADMIN_ENV_MANAGED', 'Admin access is configured via environment secret.');
    }

    await mutateDb((db) => {
      if (db.settings.adminCredentialHash) {
        throw new AppError(409, 'ADMIN_ALREADY_CLAIMED', 'Admin password has already been claimed.');
      }
      db.settings.adminCredentialHash = hashPassword(input.passcode);
      db.settings.updatedAt = new Date().toISOString();
    });

    const token = signSessionToken({
      sub: 'admin-root',
      email: env.ADMIN_EMAIL,
      name: 'House Admin',
      role: 'admin',
    });
    setSessionCookie(res, token);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: { id: 'admin-root', email: env.ADMIN_EMAIL, name: 'House Admin', role: 'admin' },
      },
    });
  })
);

router.post(
  '/auth/admin/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = adminLoginSchema.parse(req.body);
    const db = readDb();
    const envPass = env.ADMIN_PASSCODE?.trim();

    let valid = false;
    if (envPass) {
      const a = Buffer.from(input.passcode);
      const b = Buffer.from(envPass);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (db.settings.adminCredentialHash) {
      valid = verifyPassword(input.passcode, db.settings.adminCredentialHash);
    } else {
      throw new AppError(400, 'ADMIN_NOT_CLAIMED', 'Admin access has not been claimed yet.');
    }

    if (!valid) {
      throw new AppError(401, 'INVALID_PASSCODE', 'Invalid admin passcode.');
    }

    const token = signSessionToken({
      sub: 'admin-root',
      email: env.ADMIN_EMAIL,
      name: 'House Admin',
      role: 'admin',
    });
    setSessionCookie(res, token);

    res.json({
      success: true,
      data: {
        token,
        user: { id: 'admin-root', email: env.ADMIN_EMAIL, name: 'House Admin', role: 'admin' },
      },
    });
  })
);

router.post('/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ success: true, data: { loggedOut: true } });
});

// ================= PUBLIC READ =================

router.get(
  '/public/bootstrap',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({
      success: true,
      data: {
        destinations: db.destinations.filter((d) => d.published),
        roomTypes: db.roomTypes.filter((r) => r.published),
        coworkSpaces: db.coworkSpaces.filter((c) => c.published),
        events: db.events.filter((e) => e.published),
        posts: db.posts.filter((p) => p.published),
        stories: db.stories.filter((s) => s.published),
        deals: db.deals.filter((d) => d.published),
        settings: sanitizePublicSettings(db),
        availableMedia: scanAvailableMedia(),
      },
    });
  })
);

router.get(
  '/public/media-manifest',
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: { files: scanAvailableMedia() } });
  })
);

router.get(
  '/public/destinations',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: db.destinations.filter((d) => d.published) });
  })
);

router.get(
  '/public/destinations/:slug',
  asyncHandler(async (req, res) => {
    const db = readDb();
    const dest = db.destinations.find((d) => d.slug === req.params.slug && d.published);
    if (!dest) throw new AppError(404, 'NOT_FOUND', 'Destination not found.');
    const rooms = db.roomTypes.filter((r) => r.destinationId === dest.id && r.published);
    const cowork = db.coworkSpaces.filter((c) => c.destinationId === dest.id && c.published);
    const events = db.events.filter((e) => e.destinationId === dest.id && e.published);
    res.json({ success: true, data: { destination: dest, rooms, cowork, events } });
  })
);

router.get(
  '/public/rooms',
  asyncHandler(async (req, res) => {
    const db = readDb();
    const destSlug = typeof req.query.destination === 'string' ? req.query.destination : '';
    let rooms = db.roomTypes.filter((r) => r.published);
    if (destSlug) {
      const dest = db.destinations.find((d) => d.slug === destSlug || d.id === destSlug);
      if (dest) rooms = rooms.filter((r) => r.destinationId === dest.id);
    }
    res.json({ success: true, data: rooms });
  })
);

router.get(
  '/public/cowork',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: db.coworkSpaces.filter((c) => c.published) });
  })
);

router.get(
  '/public/events',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: db.events.filter((e) => e.published) });
  })
);

router.get(
  '/public/posts',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: db.posts.filter((p) => p.published) });
  })
);

router.get(
  '/public/stories',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: db.stories.filter((s) => s.published) });
  })
);

router.get(
  '/public/deals',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: db.deals.filter((d) => d.published) });
  })
);

router.get(
  '/public/settings',
  asyncHandler(async (_req, res) => {
    const db = readDb();
    res.json({ success: true, data: sanitizePublicSettings(db) });
  })
);

// ================= PUBLIC ACTIONS =================

router.post(
  '/vouchers/validate',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = voucherValidateSchema.parse(req.body);
    const db = readDb();
    const today = todayIso();
    const code = input.code.toUpperCase();
    const voucher = db.vouchers.find((v) => v.code.toUpperCase() === code && v.active);

    if (!voucher || voucher.expiresAt < today) {
      throw new AppError(404, 'INVALID_VOUCHER', 'Voucher code is invalid or expired.');
    }
    if (input.nights < voucher.minNights) {
      throw new AppError(
        400,
        'VOUCHER_MIN_NIGHTS',
        `This voucher requires at least ${voucher.minNights} nights.`
      );
    }
    res.json({
      success: true,
      data: {
        code: voucher.code,
        discountPercent: voucher.discountPercent,
        minNights: voucher.minNights,
        description: voucher.description,
      },
    });
  })
);

router.post(
  '/bookings/quote',
  asyncHandler(async (req, res) => {
    const { roomTypeId, checkInDate, nights, voucherCode } = req.body as {
      roomTypeId?: string;
      checkInDate?: string;
      nights?: number;
      voucherCode?: string;
    };
    const db = readDb();
    const room = db.roomTypes.find((r) => r.id === roomTypeId);
    if (!room) throw new AppError(404, 'ROOM_NOT_FOUND', 'Room type not found.');

    const n = Math.max(1, Math.min(365, Number(nights || room.minNights)));
    const today = todayIso();
    const availability = checkInDate
      ? checkRoomAvailability({
          room,
          checkInDate,
          nights: n,
          existingBookings: db.bookings,
          todayStr: today,
        })
      : { available: true, remainingUnits: room.inventory };

    const voucher = voucherCode
      ? db.vouchers.find((v) => v.code.toUpperCase() === voucherCode.trim().toUpperCase())
      : null;

    const quote = calculateBookingPrice({ room, nights: n, voucher, todayStr: today });

    res.json({
      success: true,
      data: {
        availability,
        quote,
      },
    });
  })
);

router.post(
  '/bookings',
  publicWriteLimiter,
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = bookingCreateSchema.parse(req.body);
    const today = todayIso();

    const created = await mutateDb((db) => {
      const dest = db.destinations.find((d) => d.id === input.destinationId && d.published);
      if (!dest) throw new AppError(404, 'DESTINATION_NOT_FOUND', 'Selected destination not found.');

      const room = db.roomTypes.find(
        (r) => r.id === input.roomTypeId && r.destinationId === dest.id
      );
      if (!room) throw new AppError(404, 'ROOM_NOT_FOUND', 'Selected room type not found.');

      if (input.guestsCount > room.capacityGuests) {
        throw new AppError(
          400,
          'GUEST_LIMIT_EXCEEDED',
          `${room.name} accommodates up to ${room.capacityGuests} guests.`,
          { guestsCount: `Maximum ${room.capacityGuests} guests` }
        );
      }

      const availability = checkRoomAvailability({
        room,
        checkInDate: input.checkInDate,
        nights: input.nights,
        existingBookings: db.bookings,
        todayStr: today,
      });

      if (!availability.available) {
        throw new AppError(409, 'ROOM_UNAVAILABLE', availability.reason || 'Dates unavailable.', {
          checkInDate: availability.reason || 'Unavailable',
        });
      }

      let voucher = null;
      if (input.voucherCode && input.voucherCode.trim()) {
        const code = input.voucherCode.trim().toUpperCase();
        voucher = db.vouchers.find((v) => v.code.toUpperCase() === code) || null;
        if (!voucher || !voucher.active || voucher.expiresAt < today) {
          throw new AppError(400, 'INVALID_VOUCHER', 'Voucher code is invalid or expired.', {
            voucherCode: 'Invalid or expired voucher code',
          });
        }
        if (input.nights < voucher.minNights) {
          throw new AppError(
            400,
            'VOUCHER_MIN_NIGHTS',
            `Voucher ${voucher.code} requires at least ${voucher.minNights} nights.`,
            { voucherCode: `Requires ${voucher.minNights}+ nights` }
          );
        }
      }

      const pricing = calculateBookingPrice({
        room,
        nights: input.nights,
        voucher,
        todayStr: today,
      });

      const year = new Date().getUTCFullYear();
      const reference = nextSequenceReference(
        'BK',
        db.bookings.map((b) => b.reference),
        year
      );
      const now = new Date().toISOString();

      const booking = {
        id: `bk-${crypto.randomUUID()}`,
        reference,
        userId: req.user?.sub,
        destinationId: dest.id,
        roomTypeId: room.id,
        guestName: input.guestName,
        guestEmail: input.guestEmail.toLowerCase(),
        guestPhone: input.guestPhone,
        checkInDate: input.checkInDate,
        nights: input.nights,
        checkOutDate: addDaysIso(input.checkInDate, input.nights),
        guestsCount: input.guestsCount,
        voucherCode: pricing.appliedVoucher,
        baseAmountInr: pricing.baseAmountInr,
        discountInr: pricing.discountInr,
        totalAmountInr: pricing.totalAmountInr,
        notes: input.notes,
        country: input.country,
        needMonitor: input.needMonitor,
        status: 'pending' as const,
        createdAt: now,
        updatedAt: now,
      };

      db.bookings.unshift(booking);
      return booking;
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/cowork-enquiries',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = coworkEnquirySchema.parse(req.body);
    const created = await mutateDb((db) => {
      const dest = db.destinations.find((d) => d.id === input.destinationId && d.published);
      if (!dest) throw new AppError(404, 'DESTINATION_NOT_FOUND', 'Destination not found.');

      const year = new Date().getUTCFullYear();
      const reference = nextSequenceReference(
        'CW',
        db.coworkEnquiries.map((c) => c.reference),
        year
      );
      const now = new Date().toISOString();
      const entry = {
        id: `cw-${crypto.randomUUID()}`,
        reference,
        destinationId: dest.id,
        deskType: input.deskType,
        name: input.name,
        email: input.email.toLowerCase(),
        country: input.country,
        company: input.company,
        teamSize: input.teamSize,
        startDate: input.startDate,
        durationMonths: input.durationMonths,
        needMonitor: input.needMonitor,
        notes: input.notes,
        status: 'new' as const,
        createdAt: now,
        updatedAt: now,
      };
      db.coworkEnquiries.unshift(entry);
      return entry;
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/retreats',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = retreatLeadSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const dest = db.destinations.find((d) => d.id === input.destinationId && d.published);
      if (!dest) throw new AppError(404, 'DESTINATION_NOT_FOUND', 'Destination not found.');

      const year = new Date().getUTCFullYear();
      const reference = nextSequenceReference(
        'RT',
        db.retreatLeads.map((r) => r.reference),
        year
      );
      const now = new Date().toISOString();
      const lead = {
        id: `rt-${crypto.randomUUID()}`,
        reference,
        destinationId: dest.id,
        contactName: input.contactName,
        contactEmail: input.contactEmail.toLowerCase(),
        country: input.country,
        companyName: input.companyName,
        teamSize: input.teamSize,
        preferredMonth: input.preferredMonth,
        nights: input.nights,
        budgetTier: input.budgetTier,
        needMonitor: input.needMonitor,
        goals: input.goals,
        status: 'new' as const,
        createdAt: now,
        updatedAt: now,
      };
      db.retreatLeads.unshift(lead);
      return lead;
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/events/:id/rsvp',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = rsvpSchema.parse(req.body);
    const eventId = req.params.id;

    const result = await mutateDb((db) => {
      const event = db.events.find((e) => e.id === eventId && e.published);
      if (!event) throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found.');

      const existingRsvps = db.rsvps.filter((r) => r.eventId === event.id);
      const evalResult = evaluateEventRsvp({
        capacity: event.capacity,
        existingRsvps: [
          ...existingRsvps,
          // Account for seeded initial rsvpCount when no individual records exist yet
          ...Array.from({ length: Math.max(0, event.rsvpCount - existingRsvps.length) }).map(
            (_, idx) => ({ email: `seed-${idx}@nomlyi.internal`, status: 'confirmed' as const })
          ),
        ],
        email: input.email,
      });

      if (!evalResult.allowed || !evalResult.status) {
        throw new AppError(409, 'DUPLICATE_RSVP', evalResult.error || 'Already registered.', {
          email: evalResult.error || 'Already registered',
        });
      }

      const rsvp = {
        id: `rsvp-${crypto.randomUUID()}`,
        eventId: event.id,
        name: input.name,
        email: input.email.toLowerCase(),
        notes: input.notes,
        status: evalResult.status,
        createdAt: new Date().toISOString(),
      };
      db.rsvps.unshift(rsvp);
      if (evalResult.status === 'confirmed') {
        event.rsvpCount += 1;
      }
      return { rsvp, event };
    });

    res.status(201).json({ success: true, data: result });
  })
);

router.post(
  '/subscribers',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = subscriberSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const email = input.email.toLowerCase();
      const existing = db.subscribers.find((s) => s.email === email);
      if (existing) {
        existing.interest = input.interest;
        if (input.name) existing.name = input.name;
        return existing;
      }
      const sub = {
        id: `sub-${crypto.randomUUID()}`,
        email,
        name: input.name,
        interest: input.interest,
        createdAt: new Date().toISOString(),
      };
      db.subscribers.unshift(sub);
      return sub;
    });

    res.status(201).json({ success: true, data: created });
  })
);

// ================= MEMBER ACCOUNT =================

router.get(
  '/account/bookings',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const userEmail = req.user!.email.toLowerCase();
    const userId = req.user!.sub;

    const mine = db.bookings.filter(
      (b) => b.userId === userId || b.guestEmail.toLowerCase() === userEmail
    );
    res.json({ success: true, data: mine });
  })
);

router.post(
  '/account/bookings/:id/cancel',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const bookingId = req.params.id;
    const userEmail = req.user!.email.toLowerCase();
    const userId = req.user!.sub;

    const updated = await mutateDb((db) => {
      const booking = db.bookings.find((b) => b.id === bookingId);
      if (!booking) throw new AppError(404, 'NOT_FOUND', 'Booking request not found.');
      if (booking.userId !== userId && booking.guestEmail.toLowerCase() !== userEmail) {
        throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own booking requests.');
      }
      if (booking.status === 'cancelled' || booking.status === 'declined') {
        throw new AppError(400, 'INVALID_TRANSITION', 'This booking cannot be cancelled.');
      }
      booking.status = 'cancelled';
      booking.updatedAt = new Date().toISOString();
      return booking;
    });

    res.json({ success: true, data: updated });
  })
);

// ================= ADMIN =================

router.get(
  '/admin/overview',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const db = readDb();
    const today = todayIso();
    const in14Days = addDaysIso(today, 14);

    const pendingBookings = db.bookings.filter((b) => b.status === 'pending').length;
    const upcomingArrivals = db.bookings.filter(
      (b) => b.status === 'approved' && b.checkInDate >= today && b.checkInDate <= in14Days
    ).length;
    const openRetreats = db.retreatLeads.filter(
      (r) => r.status === 'new' || r.status === 'contacted' || r.status === 'qualified'
    ).length;

    res.json({
      success: true,
      data: {
        metrics: {
          pendingBookings,
          upcomingArrivals,
          openRetreats,
          subscribersCount: db.subscribers.length,
          coworkNewCount: db.coworkEnquiries.filter((c) => c.status === 'new').length,
          wellnessAssessmentsCount: (db.wellnessAssessments || []).length,
          activePartnersCount: (db.partnerApplications || []).filter((p) => p.status === 'active').length,
          pendingPartnersCount: (db.partnerApplications || []).filter((p) => p.status === 'pending').length,
          journalEntriesCount: (db.journalEntries || []).length,
        },
        bookings: db.bookings,
        coworkEnquiries: db.coworkEnquiries,
        retreatLeads: db.retreatLeads,
        subscribers: db.subscribers,
        wellnessAssessments: db.wellnessAssessments || [],
        partnerApplications: db.partnerApplications || [],
        destinations: db.destinations,
        roomTypes: db.roomTypes,
        coworkSpaces: db.coworkSpaces,
        events: db.events,
        posts: db.posts,
        stories: db.stories,
        deals: db.deals,
        vouchers: db.vouchers,
        settings: sanitizePublicSettings(db),
      },
    });
  })
);

router.patch(
  '/admin/bookings/:id',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = adminStatusUpdateSchema.parse(req.body);
    const updated = await mutateDb((db) => {
      const item = db.bookings.find((b) => b.id === req.params.id);
      if (!item) throw new AppError(404, 'NOT_FOUND', 'Booking not found.');
      if (!['pending', 'approved', 'waitlisted', 'declined', 'cancelled'].includes(input.status)) {
        throw new AppError(400, 'INVALID_STATUS', 'Invalid booking status.');
      }
      item.status = input.status as typeof item.status;
      if (input.adminNotes !== undefined) item.adminNotes = input.adminNotes;
      item.updatedAt = new Date().toISOString();
      item.updatedBy = req.user!.email;
      return item;
    });
    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/admin/cowork-enquiries/:id',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = adminStatusUpdateSchema.parse(req.body);
    const updated = await mutateDb((db) => {
      const item = db.coworkEnquiries.find((c) => c.id === req.params.id);
      if (!item) throw new AppError(404, 'NOT_FOUND', 'Enquiry not found.');
      if (!['new', 'contacted', 'qualified', 'archived'].includes(input.status)) {
        throw new AppError(400, 'INVALID_STATUS', 'Invalid enquiry status.');
      }
      item.status = input.status as typeof item.status;
      if (input.adminNotes !== undefined) item.adminNotes = input.adminNotes;
      item.updatedAt = new Date().toISOString();
      item.updatedBy = req.user!.email;
      return item;
    });
    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/admin/retreats/:id',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = adminStatusUpdateSchema.parse(req.body);
    const updated = await mutateDb((db) => {
      const item = db.retreatLeads.find((r) => r.id === req.params.id);
      if (!item) throw new AppError(404, 'NOT_FOUND', 'Retreat lead not found.');
      if (!['new', 'contacted', 'qualified', 'archived'].includes(input.status)) {
        throw new AppError(400, 'INVALID_STATUS', 'Invalid retreat lead status.');
      }
      item.status = input.status as typeof item.status;
      if (input.adminNotes !== undefined) item.adminNotes = input.adminNotes;
      item.updatedAt = new Date().toISOString();
      item.updatedBy = req.user!.email;
      return item;
    });
    res.json({ success: true, data: updated });
  })
);

router.put(
  '/admin/rooms/:id/blocked-dates',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = blockDatesSchema.parse(req.body);
    const updated = await mutateDb((db) => {
      const room = db.roomTypes.find((r) => r.id === req.params.id);
      if (!room) throw new AppError(404, 'NOT_FOUND', 'Room type not found.');
      room.blockedDates = Array.from(new Set(input.dates)).sort();
      room.updatedAt = new Date().toISOString();
      room.updatedBy = req.user!.email;
      return room;
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/admin/destinations',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = destinationUpsertSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const now = new Date().toISOString();
      const dest = {
        id: `dest-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        nightlyFromInr: Math.round(input.monthlyFromInr / 24),
        tags: ['Work-ready' as const],
        location: { lat: 15.5, lng: 73.7, address: `${input.name}, ${input.region}` },
        createdAt: now,
        updatedAt: now,
        updatedBy: req.user!.email,
      };
      db.destinations.push(dest);
      return dest;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/admin/deals',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = dealUpsertSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const now = new Date().toISOString();
      const deal = {
        id: `deal-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        createdAt: now,
        updatedAt: now,
      };
      db.deals.unshift(deal);
      return deal;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/admin/deals/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = dealUpsertSchema.partial().parse(req.body);
    const updated = await mutateDb((db) => {
      const d = db.deals.find((item) => item.id === req.params.id);
      if (!d) throw new AppError(404, 'NOT_FOUND', 'Deal not found.');
      Object.assign(d, input, { updatedAt: new Date().toISOString() });
      return d;
    });
    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/admin/destinations/:id',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = destinationUpsertSchema.partial().parse(req.body);
    const updated = await mutateDb((db) => {
      const item = db.destinations.find((d) => d.id === req.params.id);
      if (!item) throw new AppError(404, 'NOT_FOUND', 'Destination not found.');
      Object.assign(item, input, {
        updatedAt: new Date().toISOString(),
        updatedBy: req.user!.email,
      });
      return item;
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/admin/rooms',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = roomUpsertSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const now = new Date().toISOString();
      const room = {
        id: `room-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        blockedDates: [],
        createdAt: now,
        updatedAt: now,
        updatedBy: req.user!.email,
      };
      db.roomTypes.push(room);
      return room;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/admin/rooms/:id',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = roomUpsertSchema.partial().parse(req.body);
    const updated = await mutateDb((db) => {
      const item = db.roomTypes.find((r) => r.id === req.params.id);
      if (!item) throw new AppError(404, 'NOT_FOUND', 'Room type not found.');
      Object.assign(item, input, {
        updatedAt: new Date().toISOString(),
        updatedBy: req.user!.email,
      });
      return item;
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/admin/events',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = eventUpsertSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const now = new Date().toISOString();
      const evt = {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        rsvpCount: 0,
        createdAt: now,
        updatedAt: now,
        updatedBy: req.user!.email,
      };
      db.events.unshift(evt);
      return evt;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/admin/posts',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = postUpsertSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const now = new Date().toISOString();
      const post = {
        id: `post-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        createdAt: now,
        updatedAt: now,
        updatedBy: req.user!.email,
      };
      db.posts.unshift(post);
      return post;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/admin/vouchers',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = voucherUpsertSchema.parse(req.body);
    const created = await mutateDb((db) => {
      const exists = db.vouchers.some((v) => v.code.toUpperCase() === input.code);
      if (exists) throw new AppError(409, 'DUPLICATE_VOUCHER', 'Voucher code already exists.');
      const now = new Date().toISOString();
      const voucher = {
        id: `vch-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        createdAt: now,
        updatedAt: now,
      };
      db.vouchers.unshift(voucher);
      return voucher;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/admin/vouchers/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = voucherUpsertSchema.partial().parse(req.body);
    const updated = await mutateDb((db) => {
      const v = db.vouchers.find((item) => item.id === req.params.id);
      if (!v) throw new AppError(404, 'NOT_FOUND', 'Voucher not found.');
      Object.assign(v, input, { updatedAt: new Date().toISOString() });
      return v;
    });
    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/admin/settings',
  requireAdmin,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = settingsUpdateSchema.parse(req.body);
    const updated = await mutateDb((db) => {
      Object.assign(db.settings, input, {
        updatedAt: new Date().toISOString(),
        updatedBy: req.user!.email,
      });
      const { adminCredentialHash: _removed, ...pub } = db.settings;
      return pub;
    });
    res.json({ success: true, data: updated });
  })
);

router.get(
  '/admin/export/:type',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const db = readDb();
    const type = req.params.type;
    let lines: string[] = [];

    if (type === 'bookings') {
      lines.push('Reference,Guest Name,Email,Phone,Check-In,Nights,Status,Total INR');
      for (const b of db.bookings) {
        lines.push(
          [
            csvCell(b.reference),
            csvCell(b.guestName),
            csvCell(b.guestEmail),
            csvCell(b.guestPhone),
            csvCell(b.checkInDate),
            csvCell(b.nights),
            csvCell(b.status),
            csvCell(b.totalAmountInr),
          ].join(',')
        );
      }
    } else if (type === 'cowork') {
      lines.push('Reference,Name,Email,Company,Desk Type,Team Size,Start Date,Months,Status');
      for (const c of db.coworkEnquiries) {
        lines.push(
          [
            csvCell(c.reference),
            csvCell(c.name),
            csvCell(c.email),
            csvCell(c.company || ''),
            csvCell(c.deskType),
            csvCell(c.teamSize),
            csvCell(c.startDate),
            csvCell(c.durationMonths),
            csvCell(c.status),
          ].join(',')
        );
      }
    } else if (type === 'retreats') {
      lines.push('Reference,Company,Contact,Email,Team Size,Preferred Month,Nights,Budget,Status');
      for (const r of db.retreatLeads) {
        lines.push(
          [
            csvCell(r.reference),
            csvCell(r.companyName),
            csvCell(r.contactName),
            csvCell(r.contactEmail),
            csvCell(r.teamSize),
            csvCell(r.preferredMonth),
            csvCell(r.nights),
            csvCell(r.budgetTier),
            csvCell(r.status),
          ].join(',')
        );
      }
    } else {
      throw new AppError(400, 'INVALID_EXPORT', 'Unsupported export type.');
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="nomlyi-${type}-${todayIso()}.csv"`);
    res.send(lines.join('\n'));
  })
);

// ================= WELLNESS, NOMI AI & ECOSYSTEM =================

router.post(
  '/nomi/recommend',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = nomiRecommendSchema.parse(req.body);
    const recommendation = await generateNomiRecommendation(input);
    res.json({ success: true, data: recommendation });
  })
);

router.post(
  '/wellness/assessments',
  publicWriteLimiter,
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = wellnessAssessmentSchema.parse(req.body);
    const recommendation = await generateNomiRecommendation({
      energy: input.energy,
      focus: input.focus,
      burnoutRisk: input.burnoutRisk,
      goal: input.goal,
    });

    const saved = await mutateDb((db) => {
      db.wellnessAssessments ??= [];
      const entry = {
        id: `wa_${crypto.randomUUID().slice(0, 8)}`,
        userId: req.user?.sub,
        email: input.email || req.user?.email,
        energy: input.energy,
        focus: input.focus,
        burnoutRisk: input.burnoutRisk,
        goal: input.goal,
        wellnessScore: recommendation.wellnessScore,
        recommendedHouse: recommendation.recommendedHouse,
        plan: recommendation.plan,
        cadence: recommendation.cadence,
        createdAt: new Date().toISOString(),
      };
      db.wellnessAssessments.unshift(entry);
      return entry;
    });

    res.status(201).json({
      success: true,
      data: {
        assessment: saved,
        recommendation,
      },
    });
  })
);

router.get(
  '/account/nomlyi-one',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const userId = req.user!.sub;
    const email = req.user!.email;
    const assessments = (db.wellnessAssessments || []).filter(
      (a) => a.userId === userId || (a.email && a.email.toLowerCase() === email.toLowerCase())
    );
    const journalEntries = (db.journalEntries || []).filter((j) => j.userId === userId);
    const bookingsCount = db.bookings.filter(
      (b) => b.userId === userId || b.guestEmail.toLowerCase() === email.toLowerCase()
    ).length;

    res.json({
      success: true,
      data: {
        assessments,
        journalEntries,
        loyalty: {
          tier: bookingsCount >= 2 ? 'Nomlyi One Voyager' : 'Nomlyi One Explorer',
          staysCount: bookingsCount,
          memberDiscountPercent: 15,
          nextReward: bookingsCount >= 2 ? 'Complimentary airport transfer + 2 guest studio passes' : 'Complete 2 stays for Voyager perks',
        },
      },
    });
  })
);

router.post(
  '/account/journal',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const input = journalEntrySchema.parse(req.body);
    const entry = await mutateDb((db) => {
      db.journalEntries ??= [];
      const created = {
        id: `jrn_${crypto.randomUUID().slice(0, 8)}`,
        userId: req.user!.sub,
        title: input.title,
        reflection: input.reflection,
        mood: input.mood,
        houseOrEvent: input.houseOrEvent,
        createdAt: new Date().toISOString(),
      };
      db.journalEntries.unshift(created);
      return created;
    });
    res.status(201).json({ success: true, data: entry });
  })
);

router.post(
  '/partners/onboard',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const input = partnerOnboardSchema.parse(req.body);
    const created = await mutateDb((db) => {
      db.partnerApplications ??= [];
      const now = new Date().toISOString();
      const reference = nextSequenceReference(
        'PRT',
        db.partnerApplications.map((p) => p.reference),
        new Date().getUTCFullYear()
      );
      const record = {
        id: `prt_${crypto.randomUUID().slice(0, 8)}`,
        reference,
        organizationName: input.organizationName,
        category: input.category,
        contactName: input.contactName,
        contactEmail: input.contactEmail,
        location: input.location,
        wellnessOfferings: input.wellnessOfferings,
        notes: input.notes,
        status: 'pending' as const,
        createdAt: now,
        updatedAt: now,
      };
      db.partnerApplications.unshift(record);
      return record;
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/admin/partners/:id/status',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = partnerStatusSchema.parse(req.body);
    const updated = await mutateDb((db) => {
      db.partnerApplications ??= [];
      const item = db.partnerApplications.find((p) => p.id === req.params.id);
      if (!item) throw new AppError(404, 'NOT_FOUND', 'Partner application not found.');
      item.status = input.status;
      item.updatedAt = new Date().toISOString();
      return item;
    });
    res.json({ success: true, data: updated });
  })
);

export default router;

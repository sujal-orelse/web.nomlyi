import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  BedDouble,
  Tag,
  Settings,
  Download,
  LogOut,
  Plus,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatusBadge, Skeleton } from '@/components/ui/StatusAndCard';
import { NomlyiLogo } from '@/graphics/NomlyiLogo';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks/useAuth';
import { useSiteData } from '@/hooks/useSiteData';
import { ApiError, apiRequest, getMemoryAuthToken } from '@/lib/api';
import { formatInr, formatReadableDate } from '@/lib/formatters';
import type {
  BookingRequest,
  CommunityEvent,
  CoworkEnquiry,
  Deal,
  Destination,
  JournalPost,
  NewsletterSubscriber,
  PartnerApplication,
  RetreatLead,
  RoomType,
  SiteSettings,
  Voucher,
  WellnessAssessment,
} from '@/types/api';

interface AdminOverview {
  metrics: {
    pendingBookings: number;
    upcomingArrivals: number;
    openRetreats: number;
    subscribersCount: number;
    coworkNewCount: number;
    wellnessAssessmentsCount?: number;
    activePartnersCount?: number;
    pendingPartnersCount?: number;
    journalEntriesCount?: number;
  };
  bookings: BookingRequest[];
  coworkEnquiries: CoworkEnquiry[];
  retreatLeads: RetreatLead[];
  subscribers: NewsletterSubscriber[];
  wellnessAssessments?: WellnessAssessment[];
  partnerApplications?: PartnerApplication[];
  destinations: Destination[];
  roomTypes: RoomType[];
  events: CommunityEvent[];
  posts: JournalPost[];
  deals: Deal[];
  vouchers: Voucher[];
  settings: SiteSettings;
}

type AdminSection = 'dashboard' | 'bookings' | 'cowork' | 'retreats' | 'rooms' | 'ecosystem' | 'content' | 'settings';

export function AdminPage() {
  const { user, loading: authLoading, adminClaim, adminLogin, logout } = useAuth();
  const { refresh: refreshPublicSite } = useSiteData();
  const { showToast } = useToast();

  const [adminStatus, setAdminStatus] = useState<{ claimed: boolean; envManaged: boolean } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Detail drawers
  const [selectedBooking, setSelectedBooking] = useState<BookingRequest | null>(null);
  const [selectedCowork, setSelectedCowork] = useState<CoworkEnquiry | null>(null);
  const [selectedRetreat, setSelectedRetreat] = useState<RetreatLead | null>(null);
  const [detailStatus, setDetailStatus] = useState('');
  const [detailNotes, setDetailNotes] = useState('');

  // Room block dates modal
  const [blockRoom, setBlockRoom] = useState<RoomType | null>(null);
  const [newBlockedDate, setNewBlockedDate] = useState('');

  // New voucher form
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherPct, setVoucherPct] = useState(15);
  const [voucherMinNights, setVoucherMinNights] = useState(7);
  const [voucherDesc, setVoucherDesc] = useState('');

  // New deal form
  const [dealTitle, setDealTitle] = useState('');
  const [dealBadge, setDealBadge] = useState('20% off');
  const [dealCode, setDealCode] = useState('');
  const [dealWindow, setDealWindow] = useState('Valid until Oct 2027');
  const [dealSubtitle, setDealSubtitle] = useState('');

  // Settings form
  const [heroPriceLabel, setHeroPriceLabel] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [membershipMonthlyInr, setMembershipMonthlyInr] = useState(36000);
  const [membershipAnnualInr, setMembershipAnnualInr] = useState(9500);

  useEffect(() => {
    apiRequest<{ claimed: boolean; envManaged: boolean }>('/auth/admin/status')
      .then(setAdminStatus)
      .catch(() => setAdminStatus({ claimed: true, envManaged: false }));
  }, []);

  const loadOverview = useCallback(async () => {
    if (user?.role !== 'admin') return;
    setLoadingOverview(true);
    try {
      const res = await apiRequest<AdminOverview>('/admin/overview');
      setOverview(res);
      setHeroPriceLabel(res.settings.heroPriceLabel);
      setWhatsappNumber(res.settings.whatsappNumber);
      setContactEmail(res.settings.contactEmail);
      setMembershipMonthlyInr(res.settings.membershipMonthlyInr);
      setMembershipAnnualInr(res.settings.membershipAnnualInr);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load admin data', 'error');
    } finally {
      setLoadingOverview(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function handleAdminAuth(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!adminStatus?.claimed) {
      if (passcode.length < 8) {
        setAuthError('Passcode must be at least 8 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
      setAuthSubmitting(true);
      try {
        await adminClaim(passcode);
        setAdminStatus({ claimed: true, envManaged: false });
        showToast('Admin passcode set and signed in.');
      } catch (err) {
        setAuthError(err instanceof ApiError ? err.message : 'Claim failed.');
      } finally {
        setAuthSubmitting(false);
      }
    } else {
      setAuthSubmitting(true);
      try {
        await adminLogin(passcode);
        showToast('Signed in to House Admin.');
      } catch (err) {
        setAuthError(err instanceof ApiError ? err.message : 'Invalid passcode.');
      } finally {
        setAuthSubmitting(false);
      }
    }
  }

  async function saveBookingUpdate(e: FormEvent) {
    e.preventDefault();
    if (!selectedBooking) return;
    await apiRequest(`/admin/bookings/${selectedBooking.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: detailStatus, adminNotes: detailNotes }),
    });
    showToast(`Updated ${selectedBooking.reference}`);
    setSelectedBooking(null);
    await loadOverview();
  }

  async function saveCoworkUpdate(e: FormEvent) {
    e.preventDefault();
    if (!selectedCowork) return;
    await apiRequest(`/admin/cowork-enquiries/${selectedCowork.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: detailStatus, adminNotes: detailNotes }),
    });
    showToast(`Updated ${selectedCowork.reference}`);
    setSelectedCowork(null);
    await loadOverview();
  }

  async function saveRetreatUpdate(e: FormEvent) {
    e.preventDefault();
    if (!selectedRetreat) return;
    await apiRequest(`/admin/retreats/${selectedRetreat.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: detailStatus, adminNotes: detailNotes }),
    });
    showToast(`Updated ${selectedRetreat.reference}`);
    setSelectedRetreat(null);
    await loadOverview();
  }

  async function handleAddBlockedDate() {
    if (!blockRoom || !newBlockedDate) return;
    const nextDates = Array.from(new Set([...blockRoom.blockedDates, newBlockedDate])).sort();
    const updated = await apiRequest<RoomType>(`/admin/rooms/${blockRoom.id}/blocked-dates`, {
      method: 'PUT',
      body: JSON.stringify({ dates: nextDates }),
    });
    setBlockRoom(updated);
    setNewBlockedDate('');
    showToast('Blocked date added.');
    await loadOverview();
  }

  async function handleRemoveBlockedDate(dateToRemove: string) {
    if (!blockRoom) return;
    const nextDates = blockRoom.blockedDates.filter((d) => d !== dateToRemove);
    const updated = await apiRequest<RoomType>(`/admin/rooms/${blockRoom.id}/blocked-dates`, {
      method: 'PUT',
      body: JSON.stringify({ dates: nextDates }),
    });
    setBlockRoom(updated);
    showToast('Blocked date removed.');
    await loadOverview();
  }

  async function handleCreateVoucher(e: FormEvent) {
    e.preventDefault();
    if (!voucherCode.trim() || !voucherDesc.trim()) return;
    await apiRequest('/admin/vouchers', {
      method: 'POST',
      body: JSON.stringify({
        code: voucherCode.trim().toUpperCase(),
        discountPercent: voucherPct,
        minNights: voucherMinNights,
        expiresAt: '2027-12-31',
        active: true,
        description: voucherDesc.trim(),
      }),
    });
    setVoucherCode('');
    setVoucherDesc('');
    showToast('Voucher created.');
    await loadOverview();
  }

  async function handleToggleVoucher(v: Voucher) {
    await apiRequest(`/admin/vouchers/${v.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !v.active }),
    });
    showToast(`Voucher ${v.code} ${!v.active ? 'activated' : 'paused'}.`);
    await loadOverview();
  }

  async function handleCreateDeal(e: FormEvent) {
    e.preventDefault();
    if (!dealTitle.trim() || !dealCode.trim() || !dealSubtitle.trim()) return;
    const slug = dealTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    await apiRequest('/admin/deals', {
      method: 'POST',
      body: JSON.stringify({
        slug: slug || `deal-${Date.now()}`,
        title: dealTitle.trim(),
        subtitle: dealSubtitle.trim(),
        discountBadge: dealBadge.trim() || '15% off',
        voucherCode: dealCode.trim().toUpperCase(),
        minNights: 14,
        validWindow: dealWindow.trim() || 'Seasonal 2027',
        accentColor: 'papaya',
        published: true,
      }),
    });
    setDealTitle('');
    setDealCode('');
    setDealSubtitle('');
    showToast('Seasonal deal published.');
    await refreshPublicSite();
    await loadOverview();
  }

  async function handleToggleDeal(d: Deal) {
    await apiRequest(`/admin/deals/${d.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ published: !d.published }),
    });
    showToast(`Deal "${d.title}" ${!d.published ? 'published' : 'hidden'}.`);
    await refreshPublicSite();
    await loadOverview();
  }

  async function handlePartnerStatus(id: string, status: 'pending' | 'active' | 'paused') {
    try {
      await apiRequest(`/admin/partners/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Partner status updated to ${status}.`);
      await loadOverview();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update partner status.', 'error');
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    await apiRequest('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify({
        heroPriceLabel,
        whatsappNumber,
        contactEmail,
        membershipMonthlyInr,
        membershipAnnualInr,
      }),
    });
    await refreshPublicSite();
    await loadOverview();
    showToast('Site settings saved.');
  }

  async function handleCsvExport(type: 'bookings' | 'cowork' | 'retreats') {
    const token = getMemoryAuthToken();
    const res = await fetch(`/api/v1/admin/export/${type}`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      showToast('CSV export failed.', 'error');
      return;
    }
    const text = await res.text();
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nomlyi-${type}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredBookings = useMemo(() => {
    const list = overview?.bookings || [];
    return list.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.reference.toLowerCase().includes(q) ||
          b.guestName.toLowerCase().includes(q) ||
          b.guestEmail.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [overview, statusFilter, searchQuery]);

  if (authLoading || !adminStatus) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    const isClaim = !adminStatus.claimed;
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-6 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <NomlyiLogo variant="color" animateOnMount={false} className="h-16 w-auto" />
              <Link to="/" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                ← Back to site
              </Link>
            </div>
            <h1 className="font-heading text-3xl font-bold text-ink-900">
              {isClaim ? 'Set up House Admin' : 'House Admin Sign In'}
            </h1>
            <p className="text-xs text-ink-700 leading-relaxed">
              {isClaim
                ? 'First-run setup: choose an admin passcode (8+ characters) to unlock the Nomlyi management console.'
                : 'Enter your house admin passcode to manage bookings, deals, retreats, rooms, and settings.'}
            </p>
          </div>

          {authError && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="space-y-4">
            <Input
              label={isClaim ? 'Create admin passcode' : 'Admin passcode'}
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
            />
            {isClaim && (
              <Input
                label="Confirm admin passcode"
                type="password"
                required
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
              />
            )}
            <Button type="submit" loading={authSubmitting} className="w-full">
              {isClaim ? 'Claim Admin Access' : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Booking Requests', icon: Inbox },
    { id: 'cowork', label: 'Cowork Enquiries', icon: Inbox },
    { id: 'retreats', label: 'Retreat Leads', icon: Inbox },
    { id: 'rooms', label: 'Rooms & Dates', icon: BedDouble },
    { id: 'ecosystem', label: 'Ecosystem & Partners', icon: LayoutDashboard },
    { id: 'content', label: 'Deals, Vouchers & Subscribers', icon: Tag },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[var(--surface-raised)] border-b md:border-b-0 md:border-r border-line shrink-0 flex flex-col justify-between">
        <div className="p-5 space-y-6">
          <div className="space-y-2">
            <NomlyiLogo variant="color" animateOnMount={false} className="h-14 w-auto" />
            <div>
              <p className="font-heading text-lg font-bold text-ink-900">House Admin</p>
              <p className="text-xs text-ink-500 mt-0.5">{user.email}</p>
            </div>
          </div>
          <nav aria-label="Admin sections" className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active ? 'bg-forest-900 text-white' : 'text-ink-700 hover:text-ink-900 hover:bg-cream-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex flex-col gap-2 p-5 border-t border-line">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-ink-700 hover:text-ink-900 py-1">
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View public site</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 text-xs text-danger hover:underline py-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-5 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <p className="text-xs text-ink-500">
            Admin / <span className="text-ink-900 font-semibold capitalize">{section}</span>
          </p>
          <div className="flex items-center gap-2 md:hidden">
            <Link to="/">
              <Button size="sm" variant="secondary">Public site</Button>
            </Link>
            <Button size="sm" variant="ghost" onClick={logout}>Sign out</Button>
          </div>
        </div>

        {loadingOverview || !overview ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <>
            {section === 'dashboard' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'New Stay Requests', value: overview.metrics.pendingBookings },
                    { label: 'Upcoming Arrivals (14d)', value: overview.metrics.upcomingArrivals },
                    { label: 'Open Retreat Leads', value: overview.metrics.openRetreats },
                    { label: 'Dispatch Subscribers', value: overview.metrics.subscribersCount },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5">
                      <p className="text-xs text-ink-500">{kpi.label}</p>
                      <p className="font-heading text-2xl font-bold text-ink-900 mt-2 tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden">
                  <div className="px-5 py-4 border-b border-line flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold text-ink-900">Recent Booking Requests</h2>
                    <Button size="sm" variant="secondary" onClick={() => setSection('bookings')}>
                      Open inbox
                    </Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-cream-100/70 text-ink-700 border-b border-line">
                        <tr>
                          <th className="py-2.5 px-4 font-semibold">Ref</th>
                          <th className="py-2.5 px-4 font-semibold">Guest</th>
                          <th className="py-2.5 px-4 font-semibold">Check-in</th>
                          <th className="py-2.5 px-4 font-semibold text-right">Total</th>
                          <th className="py-2.5 px-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {overview.bookings.slice(0, 6).map((b) => (
                          <tr key={b.id} className="hover:bg-cream-50/70">
                            <td className="py-3 px-4 font-heading">{b.reference}</td>
                            <td className="py-3 px-4 font-semibold text-ink-900">{b.guestName}</td>
                            <td className="py-3 px-4 tabular-nums">
                              {formatReadableDate(b.checkInDate)} ({b.nights}n)
                            </td>
                            <td className="py-3 px-4 text-right font-heading tabular-nums">
                              {formatInr(b.totalAmountInr)}
                            </td>
                            <td className="py-3 px-4">
                              <StatusBadge status={b.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {section === 'bookings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="search"
                      aria-label="Search bookings"
                      placeholder="Search ref, guest, email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-10 rounded-xl border border-line bg-[var(--surface-raised)] px-3 text-xs w-full sm:w-60"
                    />
                    <select
                      aria-label="Filter booking status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-10 rounded-xl border border-line bg-[var(--surface-raised)] px-3 text-xs"
                    >
                      <option value="all">All statuses</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="waitlisted">Waitlisted</option>
                      <option value="declined">Declined</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => handleCsvExport('bookings')}>
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </Button>
                </div>

                <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cream-100/70 text-ink-700 border-b border-line">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Reference</th>
                        <th className="py-2.5 px-4 font-semibold">Guest</th>
                        <th className="py-2.5 px-4 font-semibold">House / Room</th>
                        <th className="py-2.5 px-4 font-semibold">Dates</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Total</th>
                        <th className="py-2.5 px-4 font-semibold">Status</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredBookings.map((b) => {
                        const dest = overview.destinations.find((d) => d.id === b.destinationId);
                        const room = overview.roomTypes.find((r) => r.id === b.roomTypeId);
                        return (
                          <tr key={b.id} className="hover:bg-cream-50/70">
                            <td className="py-3 px-4 font-heading">{b.reference}</td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-ink-900">{b.guestName}</p>
                              <p className="text-ink-500">{b.guestEmail}</p>
                            </td>
                            <td className="py-3 px-4">
                              <p className="text-ink-900">{room?.name}</p>
                              <p className="text-ink-500">{dest?.name}</p>
                            </td>
                            <td className="py-3 px-4 tabular-nums">
                              {formatReadableDate(b.checkInDate)} · {b.nights}n
                            </td>
                            <td className="py-3 px-4 text-right font-heading tabular-nums">
                              {formatInr(b.totalAmountInr)}
                            </td>
                            <td className="py-3 px-4">
                              <StatusBadge status={b.status} />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setSelectedBooking(b);
                                  setDetailStatus(b.status);
                                  setDetailNotes(b.adminNotes || '');
                                }}
                              >
                                Manage
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {section === 'cowork' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button size="sm" variant="secondary" onClick={() => handleCsvExport('cowork')}>
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </Button>
                </div>
                <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cream-100/70 text-ink-700 border-b border-line">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Reference</th>
                        <th className="py-2.5 px-4 font-semibold">Contact</th>
                        <th className="py-2.5 px-4 font-semibold">Workspace</th>
                        <th className="py-2.5 px-4 font-semibold">Seats / Months</th>
                        <th className="py-2.5 px-4 font-semibold">Status</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {overview.coworkEnquiries.map((c) => (
                        <tr key={c.id} className="hover:bg-cream-50/70">
                          <td className="py-3 px-4 font-heading">{c.reference}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-ink-900">{c.name}</p>
                            <p className="text-ink-500">{c.email}</p>
                          </td>
                          <td className="py-3 px-4">{c.deskType}</td>
                          <td className="py-3 px-4 tabular-nums">
                            {c.teamSize} seat(s) · {c.durationMonths} mo
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge status={c.status} />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setSelectedCowork(c);
                                setDetailStatus(c.status);
                                setDetailNotes(c.adminNotes || '');
                              }}
                            >
                              Manage
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {section === 'retreats' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button size="sm" variant="secondary" onClick={() => handleCsvExport('retreats')}>
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </Button>
                </div>
                <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cream-100/70 text-ink-700 border-b border-line">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Reference</th>
                        <th className="py-2.5 px-4 font-semibold">Company</th>
                        <th className="py-2.5 px-4 font-semibold">Team / Nights</th>
                        <th className="py-2.5 px-4 font-semibold">Month / Budget</th>
                        <th className="py-2.5 px-4 font-semibold">Status</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {overview.retreatLeads.map((r) => (
                        <tr key={r.id} className="hover:bg-cream-50/70">
                          <td className="py-3 px-4 font-heading">{r.reference}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-ink-900">{r.companyName}</p>
                            <p className="text-ink-500">
                              {r.contactName} · {r.contactEmail}
                            </p>
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            {r.teamSize} people · {r.nights}n
                          </td>
                          <td className="py-3 px-4">
                            {r.preferredMonth} · {r.budgetTier}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge status={r.status} />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setSelectedRetreat(r);
                                setDetailStatus(r.status);
                                setDetailNotes(r.adminNotes || '');
                              }}
                            >
                              Manage
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {section === 'rooms' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overview.roomTypes.map((room) => {
                  const dest = overview.destinations.find((d) => d.id === room.destinationId);
                  return (
                    <div key={room.id} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-ink-500">
                            {dest?.name} · {room.category}
                          </p>
                          <h3 className="font-heading text-lg font-bold text-ink-900">{room.name}</h3>
                        </div>
                        <span className="font-heading text-xs text-ink-900 font-semibold tabular-nums">
                          {room.inventory} units
                        </span>
                      </div>
                      <p className="font-heading text-xs text-ink-700 tabular-nums">
                        {formatInr(room.nightlyRateInr)}/night · {formatInr(room.monthlyRateInr)}/mo ·{' '}
                        {room.blockedDates.length} blocked date(s)
                      </p>
                      <Button size="sm" variant="secondary" onClick={() => setBlockRoom(room)}>
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Manage blocked dates</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            {section === 'content' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  {/* Seasonal Deals CRUD */}
                  <div className="space-y-4">
                    <h2 className="font-heading text-xl font-bold text-ink-900">Seasonal Deals</h2>
                    <form onSubmit={handleCreateDeal} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-3">
                      <Input
                        label="Deal title"
                        placeholder="Monsoon Cliff Pass"
                        value={dealTitle}
                        onChange={(e) => setDealTitle(e.target.value)}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          label="Badge"
                          placeholder="15% off"
                          value={dealBadge}
                          onChange={(e) => setDealBadge(e.target.value)}
                        />
                        <Input
                          label="Voucher code"
                          placeholder="MONSOON15"
                          value={dealCode}
                          onChange={(e) => setDealCode(e.target.value.toUpperCase())}
                        />
                        <Input
                          label="Window"
                          placeholder="Jun–Sep 2027"
                          value={dealWindow}
                          onChange={(e) => setDealWindow(e.target.value)}
                        />
                      </div>
                      <Input
                        label="Subtitle"
                        placeholder="Includes 24/7 studio access and surf board locker"
                        value={dealSubtitle}
                        onChange={(e) => setDealSubtitle(e.target.value)}
                      />
                      <Button type="submit" size="sm">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Publish deal</span>
                      </Button>
                    </form>

                    <div className="space-y-2">
                      {(overview.deals || []).map((d) => (
                        <div key={d.id} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-heading text-sm font-bold text-ink-900">
                              {d.title} · <span className="font-heading text-xs">{d.voucherCode}</span>
                            </p>
                            <p className="text-xs text-ink-700">{d.discountBadge} · {d.validWindow}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={d.published ? 'active' : 'inactive'} />
                            <Button size="sm" variant="secondary" onClick={() => handleToggleDeal(d)}>
                              {d.published ? 'Hide' : 'Publish'}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Vouchers */}
                  <div className="space-y-4">
                    <h2 className="font-heading text-xl font-bold text-ink-900">Voucher Codes</h2>
                    <form onSubmit={handleCreateVoucher} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          label="Code"
                          placeholder="SPRING15"
                          value={voucherCode}
                          onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                        />
                        <Input
                          label="Discount %"
                          type="number"
                          min={1}
                          max={80}
                          value={voucherPct}
                          onChange={(e) => setVoucherPct(Number(e.target.value))}
                        />
                        <Input
                          label="Min nights"
                          type="number"
                          min={1}
                          value={voucherMinNights}
                          onChange={(e) => setVoucherMinNights(Number(e.target.value))}
                        />
                      </div>
                      <Input
                        label="Description"
                        placeholder="15% off spring stays"
                        value={voucherDesc}
                        onChange={(e) => setVoucherDesc(e.target.value)}
                      />
                      <Button type="submit" size="sm">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Create voucher</span>
                      </Button>
                    </form>

                    <div className="space-y-2">
                      {overview.vouchers.map((v) => (
                        <div key={v.id} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-heading text-sm font-bold text-ink-900">
                              {v.code} · {v.discountPercent}% off
                            </p>
                            <p className="text-xs text-ink-700">{v.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={v.active ? 'active' : 'inactive'} />
                            <Button size="sm" variant="secondary" onClick={() => handleToggleVoucher(v)}>
                              {v.active ? 'Pause' : 'Activate'}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold text-ink-900">
                    Newsletter Subscribers ({overview.subscribers.length})
                  </h2>
                  <div className="rounded-2xl border border-line bg-[var(--surface-raised)] divide-y divide-line">
                    {overview.subscribers.map((sub) => (
                      <div key={sub.id} className="p-4 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-ink-900">{sub.email}</p>
                          {sub.name && <p className="text-ink-500">{sub.name}</p>}
                        </div>
                        <span className="text-ink-500">{sub.interest}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section === 'ecosystem' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Wellness Checks', value: overview.metrics.wellnessAssessmentsCount ?? 0 },
                    { label: 'Active Partners', value: overview.metrics.activePartnersCount ?? 0 },
                    { label: 'Pending Partners', value: overview.metrics.pendingPartnersCount ?? 0 },
                    { label: 'Nomlyi One Journals', value: overview.metrics.journalEntriesCount ?? 0 },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5">
                      <p className="text-xs text-ink-500">{kpi.label}</p>
                      <p className="font-heading text-2xl font-bold text-ink-900 mt-2 tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden">
                  <div className="px-5 py-4 border-b border-line flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold text-ink-900">
                      Northbound Partner Onboarding ({(overview.partnerApplications || []).length})
                    </h2>
                    <Link to="/ecosystem" className="text-xs font-semibold text-coral hover:underline">
                      Open public onboarding form →
                    </Link>
                  </div>
                  {(overview.partnerApplications || []).length === 0 ? (
                    <p className="p-6 text-xs text-ink-500">
                      No Northbound partner applications yet. Submissions from /ecosystem appear here.
                    </p>
                  ) : (
                    <div className="divide-y divide-line">
                      {(overview.partnerApplications || []).map((p) => (
                        <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading text-xs font-bold text-ink-500">{p.reference}</span>
                              <span className="rounded-full bg-cream-deep px-2.5 py-0.5 text-[11px] font-semibold text-plum">
                                {p.category}
                              </span>
                              <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-ink-700">
                                {p.status}
                              </span>
                            </div>
                            <p className="font-heading text-sm font-bold text-ink-900">
                              {p.organizationName} · {p.location}
                            </p>
                            <p className="text-xs text-ink-700">
                              {p.contactName} ({p.contactEmail}) · Offerings: {p.wellnessOfferings.join(', ')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant={p.status === 'active' ? 'primary' : 'secondary'}
                              onClick={() => handlePartnerStatus(p.id, 'active')}
                            >
                              Activate
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handlePartnerStatus(p.id, 'paused')}
                            >
                              Pause
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden">
                  <div className="px-5 py-4 border-b border-line">
                    <h2 className="font-heading text-lg font-bold text-ink-900">
                      Recent Wellness Assessments ({(overview.wellnessAssessments || []).length})
                    </h2>
                  </div>
                  {(overview.wellnessAssessments || []).length === 0 ? (
                    <p className="p-6 text-xs text-ink-500">
                      No saved wellness checks yet. Results from /wellness appear here.
                    </p>
                  ) : (
                    <div className="divide-y divide-line">
                      {(overview.wellnessAssessments || []).slice(0, 10).map((a) => (
                        <div key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div>
                            <p className="font-heading font-bold text-ink-900">
                              Score {a.wellnessScore}/100 · {a.recommendedHouse}
                            </p>
                            <p className="text-ink-500">
                              Goal: {a.goal} · Energy {a.energy}/10 · Focus {a.focus}/10 · Burnout {a.burnoutRisk}/10
                            </p>
                          </div>
                          <span className="text-ink-500">{formatReadableDate(a.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {section === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="max-w-xl rounded-2xl border border-line bg-[var(--surface-raised)] p-6 space-y-4"
              >
                <h2 className="font-heading text-xl font-bold text-ink-900">Site & Pricing Settings</h2>
                <Input
                  label="Hero & Membership Teaser Label"
                  value={heroPriceLabel}
                  onChange={(e) => setHeroPriceLabel(e.target.value)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Colive+ Monthly Avg (INR)"
                    type="number"
                    value={membershipMonthlyInr}
                    onChange={(e) => setMembershipMonthlyInr(Number(e.target.value))}
                  />
                  <Input
                    label="Colive+ Annual (INR)"
                    type="number"
                    value={membershipAnnualInr}
                    onChange={(e) => setMembershipAnnualInr(Number(e.target.value))}
                  />
                </div>
                <Input
                  label="WhatsApp Number"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                />
                <Input
                  label="Contact Email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
                <Button type="submit">Save settings</Button>
              </form>
            )}
          </>
        )}
      </div>

      {/* Booking detail drawer */}
      <Drawer
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={selectedBooking ? `Booking ${selectedBooking.reference}` : 'Booking'}
        subtitle={selectedBooking ? `${selectedBooking.guestName} · ${selectedBooking.guestEmail}` : undefined}
      >
        {selectedBooking && (
          <form onSubmit={saveBookingUpdate} className="space-y-4">
            <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-4 text-xs space-y-1.5">
              <p>
                <strong>Dates:</strong> {formatReadableDate(selectedBooking.checkInDate)} →{' '}
                {formatReadableDate(selectedBooking.checkOutDate)} ({selectedBooking.nights} nights)
              </p>
              <p className="tabular-nums">
                <strong>Total:</strong> {formatInr(selectedBooking.totalAmountInr)}
              </p>
              {selectedBooking.notes && (
                <p>
                  <strong>Guest note:</strong> {selectedBooking.notes}
                </p>
              )}
            </div>
            <Select
              label="Status"
              value={detailStatus}
              onChange={(e) => setDetailStatus(e.target.value)}
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'approved', label: 'Approved' },
                { value: 'waitlisted', label: 'Waitlisted' },
                { value: 'declined', label: 'Declined' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
            />
            <Textarea
              label="Internal / Host note"
              value={detailNotes}
              onChange={(e) => setDetailNotes(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Save status
            </Button>
          </form>
        )}
      </Drawer>

      {/* Cowork detail drawer */}
      <Drawer
        open={Boolean(selectedCowork)}
        onClose={() => setSelectedCowork(null)}
        title={selectedCowork ? `Cowork ${selectedCowork.reference}` : 'Enquiry'}
        subtitle={selectedCowork?.email}
      >
        {selectedCowork && (
          <form onSubmit={saveCoworkUpdate} className="space-y-4">
            <Select
              label="Status"
              value={detailStatus}
              onChange={(e) => setDetailStatus(e.target.value)}
              options={[
                { value: 'new', label: 'New' },
                { value: 'contacted', label: 'Contacted' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'archived', label: 'Archived' },
              ]}
            />
            <Textarea
              label="Internal notes"
              value={detailNotes}
              onChange={(e) => setDetailNotes(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Save status
            </Button>
          </form>
        )}
      </Drawer>

      {/* Retreat detail drawer */}
      <Drawer
        open={Boolean(selectedRetreat)}
        onClose={() => setSelectedRetreat(null)}
        title={selectedRetreat ? `Retreat ${selectedRetreat.reference}` : 'Retreat'}
        subtitle={selectedRetreat?.companyName}
      >
        {selectedRetreat && (
          <form onSubmit={saveRetreatUpdate} className="space-y-4">
            <Select
              label="Status"
              value={detailStatus}
              onChange={(e) => setDetailStatus(e.target.value)}
              options={[
                { value: 'new', label: 'New' },
                { value: 'contacted', label: 'Contacted' },
                { value: 'qualified', label: 'Qualified' },
                { value: 'archived', label: 'Archived' },
              ]}
            />
            <Textarea
              label="Internal notes"
              value={detailNotes}
              onChange={(e) => setDetailNotes(e.target.value)}
            />
            <Button type="submit" className="w-full">
              Save status
            </Button>
          </form>
        )}
      </Drawer>

      {/* Block dates drawer */}
      <Drawer
        open={Boolean(blockRoom)}
        onClose={() => setBlockRoom(null)}
        title={blockRoom ? `Block dates: ${blockRoom.name}` : 'Block dates'}
        subtitle="Blocked dates prevent new booking requests on those nights."
      >
        {blockRoom && (
          <div className="space-y-5">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label="Add blocked date"
                  type="date"
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                />
              </div>
              <Button onClick={handleAddBlockedDate} disabled={!newBlockedDate}>
                Block
              </Button>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink-500">Currently blocked</p>
              {blockRoom.blockedDates.length === 0 ? (
                <p className="text-xs text-ink-700">No dates blocked.</p>
              ) : (
                blockRoom.blockedDates.map((d) => (
                  <div key={d} className="flex items-center justify-between rounded-xl border border-line bg-[var(--surface-raised)] px-3 py-2 text-xs">
                    <span className="font-heading">{d}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedDate(d)}
                      className="text-danger hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

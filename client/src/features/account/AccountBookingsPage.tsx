import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Crown, HeartPulse, LogOut, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatusBadge, Skeleton } from '@/components/ui/StatusAndCard';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks/useAuth';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { ApiError, apiRequest } from '@/lib/api';
import { formatInr, formatReadableDate } from '@/lib/formatters';
import type { BookingRequest, JournalEntry, NomlyiOneProfile } from '@/types/api';

export function AccountBookingsPage({
  initialMode = 'login',
}: {
  initialMode?: 'login' | 'register';
}) {
  const { user, loading: authLoading, login, register, logout } = useAuth();
  const { data } = useSiteData();
  const { openBooking } = useDrawers();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [nomlyiOne, setNomlyiOne] = useState<NomlyiOneProfile | null>(null);
  const [journalTitle, setJournalTitle] = useState('');
  const [journalText, setJournalText] = useState('');
  const [journalMood, setJournalMood] = useState<JournalEntry['mood']>('grounded');
  const [savingJournal, setSavingJournal] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setLoadingBookings(true);
    try {
      const [list, profile] = await Promise.all([
        apiRequest<BookingRequest[]>('/account/bookings'),
        apiRequest<NomlyiOneProfile>('/account/nomlyi-one').catch(() => null),
      ]);
      setBookings(list);
      setNomlyiOne(profile);
    } catch {
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, [user]);

  async function handleAddJournal(e: FormEvent) {
    e.preventDefault();
    if (!journalTitle.trim() || !journalText.trim()) {
      showToast('Please enter a title and reflection.', 'error');
      return;
    }
    setSavingJournal(true);
    try {
      const created = await apiRequest<JournalEntry>('/account/journal', {
        method: 'POST',
        body: JSON.stringify({
          title: journalTitle.trim(),
          reflection: journalText.trim(),
          mood: journalMood,
        }),
      });
      setNomlyiOne((prev) =>
        prev
          ? { ...prev, journalEntries: [created, ...prev.journalEntries] }
          : {
              assessments: [],
              journalEntries: [created],
              loyalty: {
                tier: 'Nomlyi One Explorer',
                staysCount: bookings.length,
                memberDiscountPercent: 15,
                nextReward: 'Complete 2 stays for Voyager perks',
              },
            }
      );
      setJournalTitle('');
      setJournalText('');
      showToast('Reflection saved to your private Nomlyi One journal.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save journal entry.', 'error');
    } finally {
      setSavingJournal(false);
    }
  }

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
        showToast('Signed in to your Nomlyi account.');
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
        });
        showToast('Account created.');
      }
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: string) {
    try {
      await apiRequest(`/account/bookings/${id}/cancel`, { method: 'POST' });
      showToast('Booking request cancelled.');
      await loadBookings();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel.', 'error');
    }
  }

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Member Portal
          </p>
          <h1 className="font-heading text-3xl font-bold text-ink-900">
            {mode === 'login' ? 'Sign in to view your stays' : 'Create your member account'}
          </h1>
          <p className="text-xs text-ink-700">
            Use the same email you submitted with your booking request to track status updates.
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-5 shadow-xs">
          <div className="grid grid-cols-2 gap-1 p-1 bg-cream-100 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                mode === 'login' ? 'bg-[var(--surface-raised)] text-ink-900 shadow-xs' : 'text-ink-700'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                mode === 'register' ? 'bg-[var(--surface-raised)] text-ink-900 shadow-xs' : 'text-ink-700'
              }`}
            >
              Create account
            </button>
          </div>

          {authError && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <Input
                label="Full name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              required
              hint={mode === 'register' ? 'Minimum 8 characters' : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === 'register' && (
              <Input
                label="Phone / WhatsApp (optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            )}
            <Button type="submit" loading={submitting} className="w-full">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Member Account
          </p>
          <h1 className="font-heading text-3xl font-bold text-ink-900">
            My Booking Requests
          </h1>
          <p className="text-xs text-ink-700 mt-1">Signed in as {user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={() => openBooking()}>
            New stay request
          </Button>
          <Button size="sm" variant="secondary" onClick={logout}>
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>

      {loadingBookings ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-12 text-center space-y-3">
          <h2 className="font-heading text-2xl font-bold text-ink-900">No stay requests yet</h2>
          <p className="text-sm text-ink-700 max-w-md mx-auto">
            Requests submitted using {user.email} appear here with real-time confirmation status.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link to="/colive">
              <Button variant="secondary">Explore rooms</Button>
            </Link>
            <Button onClick={() => openBooking()}>Request a stay</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const dest = data?.destinations.find((d) => d.id === b.destinationId);
            const room = data?.roomTypes.find((r) => r.id === b.roomTypeId);
            return (
              <div
                key={b.id}
                className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-heading text-xs font-semibold tracking-wider text-ink-500 tabular-nums">
                      {b.reference}
                    </span>
                    <StatusBadge status={b.status} />
                  </div>
                  <h2 className="font-heading text-xl font-bold text-ink-900">
                    {room?.name || 'Coliving Room'} · {dest?.name || 'Nomlyi House'}
                  </h2>
                  <p className="text-xs text-ink-700 tabular-nums">
                    {formatReadableDate(b.checkInDate)} → {formatReadableDate(b.checkOutDate)} ·{' '}
                    {b.nights} nights · {b.guestsCount} guest(s)
                  </p>
                  {b.adminNotes && (
                    <p className="text-xs text-ink-900 bg-cream-100 rounded-xl px-3 py-2 mt-2">
                      Host note: {b.adminNotes}
                    </p>
                  )}
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                  <div className="text-right">
                    <p className="font-heading text-base font-bold text-ink tabular-nums">
                      {formatInr(b.totalAmountInr)}
                    </p>
                    {b.voucherCode && (
                      <p className="text-xs text-palm font-heading font-semibold tracking-wide">
                        Code {b.voucherCode} applied
                      </p>
                    )}
                  </div>
                  {(b.status === 'pending' || b.status === 'approved') && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleCancel(b.id)}
                    >
                      Cancel request
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Nomlyi One Membership: Loyalty, Wellness Score & Private Journal */}
      <section className="pt-4 border-t border-line space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-heading font-bold  text-plum flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-marigold" aria-hidden="true" />
              <span>Nomlyi One Membership</span>
            </p>
            <h2 className="font-heading text-2xl font-bold text-ink">
              {nomlyiOne?.loyalty.tier || 'Nomlyi One Explorer'} · Private Journal &amp; Wellness Reflection
            </h2>
          </div>
          <Link to="/trail">
            <Button size="sm" variant="secondary">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Build repeat journey</span>
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1">
            <p className="text-xs text-ink-500">Loyalty Benefit</p>
            <p className="font-heading text-xl font-bold text-ink">
              {nomlyiOne?.loyalty.memberDiscountPercent ?? 15}% Colive+ Savings
            </p>
            <p className="text-xs text-ink-700">{nomlyiOne?.loyalty.nextReward || 'Stackable on seasonal trails'}</p>
          </div>
          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1">
            <p className="text-xs text-ink-500">Latest Wellness Score</p>
            <p className="font-heading text-xl font-bold text-palm tabular-nums">
              {nomlyiOne?.assessments[0] ? `${nomlyiOne.assessments[0].wellnessScore}/100` : 'Not checked yet'}
            </p>
            <Link to="/wellness" className="text-xs font-semibold text-coral hover:underline inline-flex items-center gap-1">
              <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Run 60s Wellness Check</span>
            </Link>
          </div>
          <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1">
            <p className="text-xs text-ink-500">Journal Reflections</p>
            <p className="font-heading text-xl font-bold text-ink tabular-nums">
              {nomlyiOne?.journalEntries.length ?? 0} entries
            </p>
            <p className="text-xs text-ink-700">Private to your Nomlyi One profile</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddJournal} className="lg:col-span-5 rounded-3xl border border-line bg-[var(--surface-raised)] p-6 space-y-4">
            <p className="font-heading text-base font-bold text-ink flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-coral" aria-hidden="true" />
              <span>Add Private Journal Reflection</span>
            </p>
            <Input
              label="Entry Title"
              placeholder="e.g. Week 2 in Bir — deep work & ridge walks"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              required
            />
            <Select
              label="Current State"
              value={journalMood}
              onChange={(e) => setJournalMood(e.target.value as JournalEntry['mood'])}
              options={[
                { value: 'grounded', label: 'Grounded' },
                { value: 'energized', label: 'Energized' },
                { value: 'reflective', label: 'Reflective' },
                { value: 'recharging', label: 'Recharging' },
              ]}
            />
            <Textarea
              label="Participation & Wellness Reflection"
              rows={3}
              placeholder="Capture how your stay, breathwork, or community supper felt..."
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              required
            />
            <Button type="submit" loading={savingJournal} className="w-full">
              Save Private Reflection
            </Button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {(nomlyiOne?.journalEntries || []).length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-cream-deep/40 p-8 text-center text-sm text-ink-700">
                Your private stay &amp; wellness reflections will appear here.
              </div>
            ) : (
              nomlyiOne?.journalEntries.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-ink">{entry.title}</h3>
                    <span className="rounded-full bg-cream-deep px-2.5 py-0.5 text-[11px] font-heading font-semibold text-plum capitalize">
                      {entry.mood}
                    </span>
                  </div>
                  <p className="text-sm text-ink-700 leading-relaxed">{entry.reflection}</p>
                  <p className="text-[11px] text-ink-500">{formatReadableDate(entry.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

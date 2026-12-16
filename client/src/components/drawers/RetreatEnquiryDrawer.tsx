import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { useToast } from '@/components/ui/Toast';
import { useSiteData } from '@/hooks/useSiteData';
import { ApiError, apiRequest } from '@/lib/api';
import type { RetreatLead } from '@/types/api';
import { useDrawers } from './DrawerContext';

export function RetreatEnquiryDrawer() {
  const { active, closeDrawer } = useDrawers();
  const { data } = useSiteData();
  const { showToast } = useToast();

  const isOpen = active.type === 'retreat';
  const destinations = data?.destinations || [];

  const [destinationId, setDestinationId] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [country, setCountry] = useState('India');
  const [companyName, setCompanyName] = useState('');
  const [teamSize, setTeamSize] = useState(14);
  const [preferredMonth, setPreferredMonth] = useState('February 2027');
  const [nights, setNights] = useState(5);
  const [budgetTier, setBudgetTier] = useState('₹6L – ₹10L');
  const [needMonitor, setNeedMonitor] = useState(true);
  const [goals, setGoals] = useState('');
  const [website, setWebsite] = useState('');

  const formOpenedAt = useRef<number>(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<RetreatLead | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    formOpenedAt.current = Date.now();
    setSubmitted(null);
    setErrors({});
    setWebsite('');
    setDestinationId(active.destinationId || destinations[0]?.id || '');
  }, [isOpen, active, destinations]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const localErrors: Record<string, string> = {};
    if (!destinationId) localErrors.destinationId = 'Choose a house.';
    if (contactName.trim().length < 2) localErrors.contactName = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) localErrors.contactEmail = 'Work email is required.';
    if (companyName.trim().length < 2) localErrors.companyName = 'Company name is required.';
    if (teamSize < 4) localErrors.teamSize = 'Minimum team size is 4.';

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const created = await apiRequest<RetreatLead>('/retreats', {
        method: 'POST',
        body: JSON.stringify({
          destinationId,
          contactName: contactName.trim(),
          contactEmail: contactEmail.trim(),
          country: country.trim() || undefined,
          companyName: companyName.trim(),
          teamSize,
          preferredMonth,
          nights,
          budgetTier,
          needMonitor,
          goals: goals.trim() || undefined,
          submittedAfterMs: Math.max(500, Date.now() - formOpenedAt.current),
          website,
        }),
      });
      setSubmitted(created);
      showToast(`Retreat brief ${created.reference} submitted.`);
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setErrors({ _form: err instanceof Error ? err.message : 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title="Plan a team retreat"
      subtitle="Full-house buyouts, workshops, chef meals, and fiber-backed sprint rooms."
    >
      {submitted ? (
        <div className="space-y-5 relative pt-4">
          <ConfettiBurst active />
          <div className="rounded-2xl border border-palm/30 bg-palm/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-ink font-semibold font-heading">
              <CheckCircle2 className="w-5 h-5 text-palm" />
              <span>Retreat brief logged — we'll reply within 24 hours</span>
            </div>
            <p className="text-sm text-ink-700">
              Our retreats producer will send a tailored buyout proposal and sample itinerary for{' '}
              <strong className="text-ink">{submitted.companyName}</strong>.
            </p>
            <p className="text-xs font-heading font-bold text-ink pt-2 tabular-nums">
              Reference: {submitted.reference}
            </p>
          </div>
          <Button onClick={closeDrawer} className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errors._form && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {errors._form}
            </div>
          )}

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <Select
            label="Preferred house"
            required
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            options={destinations.map((d) => ({ value: d.id, label: d.name }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Your name"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              error={errors.contactName}
            />
            <Input
              label="Work email"
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              error={errors.contactEmail}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Company name"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              error={errors.companyName}
            />
            <Input
              label="Team HQ Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Team size"
              type="number"
              min={4}
              max={120}
              required
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value) || 8)}
              error={errors.teamSize}
            />
            <Input
              label="Nights"
              type="number"
              min={2}
              max={30}
              required
              value={nights}
              onChange={(e) => setNights(Number(e.target.value) || 5)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Preferred month"
              required
              value={preferredMonth}
              onChange={(e) => setPreferredMonth(e.target.value)}
            />
            <Select
              label="Estimated budget"
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value)}
              options={[
                { value: '₹4L – ₹6L', label: '₹4L – ₹6L' },
                { value: '₹6L – ₹10L', label: '₹6L – ₹10L' },
                { value: '₹10L – ₹18L', label: '₹10L – ₹18L' },
                { value: '₹18L+', label: '₹18L+' },
              ]}
            />
          </div>
          <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[var(--surface-raised)] px-3.5 py-2.5 text-xs font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={needMonitor}
              onChange={(e) => setNeedMonitor(e.target.checked)}
              className="accent-papaya cursor-pointer"
            />
            <span>Need external 4K presentation displays & workshop AV</span>
          </label>
          <Textarea
            label="Goals, workshops & dietary notes"
            placeholder="Quarterly strategy, team bonding hikes, AV requirements..."
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Request retreat proposal
          </Button>
        </form>
      )}
    </Drawer>
  );
}

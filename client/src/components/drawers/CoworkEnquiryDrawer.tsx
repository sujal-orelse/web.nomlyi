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
import { defaultFutureDate } from '@/lib/formatters';
import type { CoworkEnquiry } from '@/types/api';
import { useDrawers } from './DrawerContext';

export function CoworkEnquiryDrawer() {
  const { active, closeDrawer } = useDrawers();
  const { data } = useSiteData();
  const { showToast } = useToast();

  const isOpen = active.type === 'cowork';
  const destinations = data?.destinations || [];

  const [destinationId, setDestinationId] = useState('');
  const [deskType, setDeskType] = useState<'Coworking space' | 'Private office'>('Coworking space');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('India');
  const [company, setCompany] = useState('');
  const [teamSize, setTeamSize] = useState(1);
  const [startDate, setStartDate] = useState(defaultFutureDate(7));
  const [durationMonths, setDurationMonths] = useState(1);
  const [needMonitor, setNeedMonitor] = useState(false);
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');

  const formOpenedAt = useRef<number>(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<CoworkEnquiry | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    formOpenedAt.current = Date.now();
    setSubmitted(null);
    setErrors({});
    setWebsite('');
    setDestinationId(active.destinationId || destinations[0]?.id || '');
    setDeskType(active.deskType || 'Coworking space');
  }, [isOpen, active, destinations]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const localErrors: Record<string, string> = {};
    if (!destinationId) localErrors.destinationId = 'Choose a location.';
    if (name.trim().length < 2) localErrors.name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) localErrors.email = 'Valid email is required.';
    if (!startDate) localErrors.startDate = 'Choose a start date.';

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const created = await apiRequest<CoworkEnquiry>('/cowork-enquiries', {
        method: 'POST',
        body: JSON.stringify({
          destinationId,
          deskType,
          name: name.trim(),
          email: email.trim(),
          country: country.trim() || undefined,
          company: company.trim() || undefined,
          teamSize,
          startDate,
          durationMonths,
          needMonitor,
          notes: notes.trim() || undefined,
          submittedAfterMs: Math.max(500, Date.now() - formOpenedAt.current),
          website,
        }),
      });
      setSubmitted(created);
      showToast(`Cowork enquiry ${created.reference} submitted.`);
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
      title="Book a coworking pass or studio"
      subtitle="Day passes, dedicated oak desks, or private team suites."
    >
      {submitted ? (
        <div className="space-y-5 relative pt-4">
          <ConfettiBurst active />
          <div className="rounded-2xl border border-palm/30 bg-palm/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-ink font-semibold font-heading">
              <CheckCircle2 className="w-5 h-5 text-palm" />
              <span>Enquiry sent — we'll reply within 24 hours</span>
            </div>
            <p className="text-sm text-ink-700">
              Our studio manager will confirm desk availability and trial pass access.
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
            label="Location"
            required
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            error={errors.destinationId}
            options={destinations.map((d) => ({ value: d.id, label: d.name }))}
          />
          <Select
            label="Workspace type"
            required
            value={deskType}
            onChange={(e) => setDeskType(e.target.value as 'Coworking space' | 'Private office')}
            options={[
              { value: 'Coworking space', label: 'Coworking space (Dedicated / Flex)' },
              { value: 'Private office', label: 'Private office (Team suite)' },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Seats needed"
              type="number"
              min={1}
              max={60}
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value) || 1)}
            />
            <Input
              label="Duration (months)"
              type="number"
              min={1}
              max={24}
              value={durationMonths}
              onChange={(e) => setDurationMonths(Number(e.target.value) || 1)}
            />
          </div>
          <Input
            label="Preferred start date"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            error={errors.startDate}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Your name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
            />
            <Input
              label="Country / Region"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Input
            label="Company or studio (optional)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[var(--surface-raised)] px-3.5 py-2.5 text-xs font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={needMonitor}
              onChange={(e) => setNeedMonitor(e.target.checked)}
              className="accent-papaya cursor-pointer"
            />
            <span>Include 27-inch USB-C monitor rental</span>
          </label>
          <Textarea
            label="Requirements (monitors, call booths, hours)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Request workspace
          </Button>
        </form>
      )}
    </Drawer>
  );
}

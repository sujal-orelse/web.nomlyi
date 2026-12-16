import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { useToast } from '@/components/ui/Toast';
import { useSiteData } from '@/hooks/useSiteData';
import { ApiError, apiRequest } from '@/lib/api';
import { formatReadableDate } from '@/lib/formatters';
import { useDrawers } from './DrawerContext';

export function RsvpDrawer() {
  const { active, closeDrawer } = useDrawers();
  const { refresh } = useSiteData();
  const { showToast } = useToast();

  const isOpen = active.type === 'rsvp';
  const event = isOpen ? active.event : null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resultStatus, setResultStatus] = useState<'confirmed' | 'waitlisted' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setResultStatus(null);
    setErrors({});
  }, [isOpen, event?.id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!event) return;
    const localErrors: Record<string, string> = {};
    if (name.trim().length < 2) localErrors.name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) localErrors.email = 'Valid email is required.';

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const res = await apiRequest<{ rsvp: { status: 'confirmed' | 'waitlisted' } }>(
        `/events/${event.id}/rsvp`,
        {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            notes: notes.trim() || undefined,
          }),
        }
      );
      setResultStatus(res.rsvp.status);
      await refresh();
      showToast(
        res.rsvp.status === 'confirmed'
          ? 'Seat confirmed for event.'
          : 'Added to event waitlist.'
      );
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      else setErrors({ _form: err instanceof Error ? err.message : 'RSVP failed.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title={event ? `RSVP: ${event.title}` : 'Event RSVP'}
      subtitle={event ? `${formatReadableDate(event.dateIso)} · ${event.timeLabel}` : undefined}
    >
      {resultStatus ? (
        <div className="space-y-5 relative pt-4">
          <ConfettiBurst active={resultStatus === 'confirmed'} />
          <div
            className={`rounded-2xl border p-5 space-y-2 ${
              resultStatus === 'confirmed'
                ? 'border-palm-600/30 bg-palm-600/10 text-ink-900'
                : 'border-warning/35 bg-sun-400/20 text-ink-900'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold font-heading">
              {resultStatus === 'confirmed' ? (
                <CheckCircle2 className="w-5 h-5 text-palm-600" />
              ) : (
                <Clock className="w-5 h-5 text-warning" />
              )}
              <span>
                {resultStatus === 'confirmed'
                  ? 'Your spot is confirmed'
                  : 'Event is full — you are on the waitlist'}
              </span>
            </div>
            <p className="text-sm text-ink-700">
              {resultStatus === 'confirmed'
                ? `We've added ${email} to the guest list hosted by ${event?.hostName}.`
                : 'If a spot opens up, our house host will notify you right away.'}
            </p>
          </div>
          <Button onClick={closeDrawer} className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {event && (
            <div className="rounded-2xl border border-line bg-[var(--surface-raised)] p-4 text-xs text-ink-700 space-y-1">
              <p className="text-ink-900 font-medium">{event.description}</p>
              <p className="tabular-nums pt-1">
                {event.rsvpCount} / {event.capacity} spots claimed · Hosted by {event.hostName}
              </p>
            </div>
          )}
          {errors._form && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {errors._form}
            </div>
          )}
          <Input
            label="Full name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Textarea
            label="Topic or dietary note (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            {event && event.rsvpCount >= event.capacity ? 'Join waitlist' : 'Confirm RSVP'}
          </Button>
        </form>
      )}
    </Drawer>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { useToast } from '@/components/ui/Toast';
import { ApiError, apiRequest } from '@/lib/api';
import { useDrawers } from './DrawerContext';

export function NewsletterDrawer() {
  const { active, closeDrawer } = useDrawers();
  const { showToast } = useToast();

  const isOpen = active.type === 'newsletter';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState<'Coliving' | 'Coworking' | 'Team Retreats' | 'All'>('All');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDone(false);
    setError(null);
  }, [isOpen]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/subscribers', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || undefined,
          interest,
        }),
      });
      setDone(true);
      showToast('Subscribed to Kora Living dispatches.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Subscription failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title="Join the Kora dispatch"
      subtitle="Seasonal room releases, new house openings, and slow-travel essays once a month."
    >
      {done ? (
        <div className="space-y-5 relative pt-4">
          <ConfettiBurst active />
          <div className="rounded-2xl border border-palm-600/30 bg-palm-600/10 p-5 space-y-2">
            <div className="flex items-center gap-2 text-ink-900 font-semibold font-heading">
              <CheckCircle2 className="w-5 h-5 text-palm-600" />
              <span>You're on the list</span>
            </div>
            <p className="text-sm text-ink-700">
              Watch your inbox for seasonal Goa, Bir, and Varkala room drops.
            </p>
          </div>
          <Button onClick={closeDrawer} className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
              {error}
            </div>
          )}
          <Input
            label="First name (optional)"
            placeholder="Priya"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email address"
            type="email"
            required
            placeholder="you@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select
            label="What are you looking for?"
            value={interest}
            onChange={(e) => setInterest(e.target.value as typeof interest)}
            options={[
              { value: 'All', label: 'Everything — stays, coworking & essays' },
              { value: 'Coliving', label: 'Coliving stays (1–3 months)' },
              { value: 'Coworking', label: 'Coworking passes & private studios' },
              { value: 'Team Retreats', label: 'Team retreats & offsites' },
            ]}
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Join the community
          </Button>
        </form>
      )}
    </Drawer>
  );
}

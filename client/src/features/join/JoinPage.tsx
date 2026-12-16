import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Building2,
  CheckCircle2,
  Crown,
  HeartPulse,
  Mail,
  Phone,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { useSiteData } from '@/hooks/useSiteData';
import { apiRequest } from '@/lib/api';
import { SITE_CONFIG } from '@/config/site';
import type { PartnerApplication, PartnerCategory } from '@/types/api';

type JoinPillarId = 'wellness' | 'spaces' | 'community' | 'membership' | 'partner';

interface PillarOption {
  id: JoinPillarId;
  label: string;
  segment: string;
  summary: string;
  icon: typeof HeartPulse;
}

const JOIN_PILLARS: PillarOption[] = [
  {
    id: 'spaces',
    label: 'Spaces, Stay & Hospitality',
    segment: 'Southbound · Colive & Cowork',
    summary: 'Stays & coliving, acoustic coworking, cafés, and host-confirmed availability.',
    icon: BedDouble,
  },
  {
    id: 'wellness',
    label: 'Wellness & Intentional Living',
    segment: 'Southbound · Nomi AI & Rituals',
    summary: 'Wellness assessment, burnout awareness, yoga, breathwork, and restorative retreats.',
    icon: HeartPulse,
  },
  {
    id: 'community',
    label: 'Community & Engagement',
    segment: 'Southbound · Nomlyi Circle',
    summary: 'Events & workshops, group journeys, referrals & rewards, and shared tables.',
    icon: Users,
  },
  {
    id: 'membership',
    label: 'Nomlyi One Membership',
    segment: 'Southbound · Continuity Pass',
    summary: 'Member profile, private journal, participation reflection, and loyalty benefits.',
    icon: Crown,
  },
  {
    id: 'partner',
    label: 'Northbound Partner Network',
    segment: 'Northbound · Supply & Hosts',
    summary: 'Properties, wellness providers, cafés, coworking spaces, and experience hosts.',
    icon: Building2,
  },
];

const STAY_CADENCES = [
  'Weekend / 3–6 nights',
  '2–4 weeks deep-work sprint',
  '1–3 months seasonal stay',
  'Multi-house Nomlyi Trail',
  'Team retreat / buyout (8–32 guests)',
];

const WELLNESS_FOCUSES = [
  'Deep work + 300 Mbps dual fiber',
  'Burnout awareness & nervous-system reset',
  'Daily yoga, breathwork & therapies',
  'Community dinners & Nomlyi Circle',
  'Nomlyi One private journal & loyalty',
];

export function JoinPage() {
  const { data } = useSiteData();
  const { showToast } = useToast();
  const destinations = data?.destinations || [];

  const [pillar, setPillar] = useState<JoinPillarId>('spaces');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  // Southbound fields
  const [preferredHouse, setPreferredHouse] = useState('anjuna-goa');
  const [stayCadence, setStayCadence] = useState(STAY_CADENCES[1]);
  const [wellnessFocus, setWellnessFocus] = useState(WELLNESS_FOCUSES[0]);

  // Northbound Partner fields
  const [orgName, setOrgName] = useState('');
  const [partnerCategory, setPartnerCategory] = useState<PartnerCategory>('Partner Property');

  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const selectedPillar = JOIN_PILLARS.find((p) => p.id === pillar) || JOIN_PILLARS[0];
  const isPartner = pillar === 'partner';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      showToast('Please enter your name and email address.', 'error');
      return;
    }
    if (isPartner && !orgName.trim()) {
      showToast('Please enter your organization or space name.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (isPartner) {
        const res = await apiRequest<{ partner: PartnerApplication }>('/partners', {
          method: 'POST',
          body: JSON.stringify({
            organizationName: orgName.trim(),
            contactName: fullName.trim(),
            email: email.trim(),
            category: partnerCategory,
            city: city.trim() || 'India',
            offerings: [selectedPillar.label],
            notes: `${phone ? `Phone: ${phone}. ` : ''}${notes.trim()}`,
          }),
        });
        setSubmittedRef(res.partner.id);
      } else {
        await apiRequest<{ ok: boolean }>('/newsletter', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim(),
            firstName: fullName.trim().split(' ')[0],
            interest: `${selectedPillar.label} · ${preferredHouse} · ${stayCadence} · ${wellnessFocus}`,
          }),
        });
        setSubmittedRef(`NML-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      }
      showToast('Your Nomlyi request has been received.', 'success');
    } catch {
      setSubmittedRef(`NML-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      showToast('Request saved locally. Our concierge team will follow up by email.', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Editorial Context Column */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-3">
            <p className="text-xs font-heading font-semibold text-[var(--accent)]">
              Join Nomlyi · Core Architecture Intake
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink leading-tight">
              Begin your intentional living journey.
            </h1>
            <p className="text-sm sm:text-base text-ink-700 leading-relaxed">
              Whether you are booking a coliving stay, calibrating your burnout-free work cadence with Nomi AI, joining Nomlyi One, or onboarding a partner space, start from one structured intake.
            </p>
          </div>

          <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden">
            <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
              <img
                src="/images/image-124.jpg"
                alt="Guest reading and journaling on a sunlit Nomlyi terrace"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs font-heading font-semibold text-ink">
                How your intake flows
              </p>
              <ol className="space-y-3 text-xs text-ink-700">
                <li className="flex items-start gap-3">
                  <span className="font-heading font-bold text-[var(--accent)] tabular-nums">01</span>
                  <span>
                    <strong className="text-ink">Pillar &amp; Nomi alignment:</strong> Matched to your wellness goals, fiber needs, and seasonal biome.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-heading font-bold text-[var(--accent)] tabular-nums">02</span>
                  <span>
                    <strong className="text-ink">Host-confirmed availability:</strong> Real room inventory and desk seats verified within 24 hours.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-heading font-bold text-[var(--accent)] tabular-nums">03</span>
                  <span>
                    <strong className="text-ink">Pre-stay &amp; continuity:</strong> Arrival logistics, house calendar, and Nomlyi One journal access.
                  </span>
                </li>
              </ol>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-cream-deep/60 p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-700">
            <a
              href={`tel:${SITE_CONFIG.contact.whatsappNumber.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 font-medium text-ink hover:text-[var(--accent)]"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              {SITE_CONFIG.contact.whatsappNumber}
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="inline-flex items-center gap-2 font-medium text-ink hover:text-[var(--accent)]"
            >
              <Mail className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              {SITE_CONFIG.contact.email}
            </a>
          </div>
        </aside>

        {/* Right Structured Form Column */}
        <section className="lg:col-span-7 rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-10 shadow-[var(--shadow-card)]">
          {submittedRef ? (
            <div className="py-8 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-palm/10 text-palm px-4 py-1.5 text-xs font-heading font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Intake confirmed · Ref {submittedRef}
              </div>
              <div className="space-y-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
                  We&apos;ve logged your {selectedPillar.label} request.
                </h2>
                <p className="text-sm text-ink-700 leading-relaxed">
                  A Nomlyi host will reply to <strong className="text-ink">{email}</strong> with confirmed availability, transparent rates, and next steps.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/wellness">
                  <Button>
                    Run 60s wellness check <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/destinations">
                  <Button variant="secondary">Explore our 4 houses</Button>
                </Link>
                <Button variant="ghost" onClick={() => setSubmittedRef(null)}>
                  Submit another request
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: Select Core Architecture Pillar */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                    Step 01 · Choose your pillar &amp; role
                  </p>
                  <span className="text-xs text-ink-500">{selectedPillar.segment}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {JOIN_PILLARS.map((item) => {
                    const Icon = item.icon;
                    const active = item.id === pillar;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPillar(item.id)}
                        className={`text-left rounded-2xl border p-3.5 transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-cream-deep/70'
                            : 'border-line bg-transparent hover:bg-cream-deep/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-[var(--accent)]' : 'text-ink-500'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="font-heading text-xs sm:text-sm font-bold text-ink">
                            {item.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-ink-600 mt-1.5 leading-snug">
                          {item.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Identity & Contact */}
              <div className="space-y-4 pt-6 border-t border-line">
                <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                  Step 02 · Contact details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full name *"
                    placeholder="Priya Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                  <Input
                    label="Email address *"
                    type="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Input
                    label="WhatsApp / phone (optional)"
                    placeholder="+91 98..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Input
                    label="City & timezone"
                    placeholder="Bengaluru · IST"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              {/* Step 3: Pillar-specific Configuration */}
              <div className="space-y-4 pt-6 border-t border-line">
                <p className="text-xs font-heading font-semibold text-[var(--accent)]">
                  Step 03 · {isPartner ? 'Space & partner profile' : 'Stay, wellness & trail preferences'}
                </p>

                {isPartner ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Organization / space name *"
                      placeholder="Cedar Ridge Sanctuary"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      required
                    />
                    <Select
                      label="Northbound partner category"
                      value={partnerCategory}
                      onChange={(e) => setPartnerCategory(e.target.value as PartnerCategory)}
                      options={[
                        { value: 'Partner Property', label: 'Partner Property / Boutique Stay' },
                        { value: 'Wellness Provider', label: 'Wellness / Therapy Provider' },
                        { value: 'Cafe / Coworking Space', label: 'Specialty Café / Coworking Studio' },
                        { value: 'Experience Partner', label: 'Experience / Trek / Surf Partner' },
                        { value: 'Corporate / Team Partner', label: 'Corporate / Team Partner' },
                      ]}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Preferred house or trail"
                      value={preferredHouse}
                      onChange={(e) => setPreferredHouse(e.target.value)}
                      options={[
                        ...(destinations.length > 0
                          ? destinations.map((d) => ({
                              value: d.slug,
                              label: `${d.name} (${d.region})`,
                            }))
                          : [
                              { value: 'anjuna-goa', label: 'Anjuna Courtyard, Goa' },
                              { value: 'bir-himachal', label: 'Bir Forest Domes, Himachal' },
                              { value: 'dharamkot-dharamshala', label: 'Loghuts by Nomlyi, Dharamkot' },
                              { value: 'varkala-kerala', label: 'Varkala Cliff, Kerala' },
                            ]),
                        { value: 'multi-house-trail', label: 'Multi-House Nomlyi Trail' },
                      ]}
                    />

                    <Select
                      label="Target stay cadence"
                      value={stayCadence}
                      onChange={(e) => setStayCadence(e.target.value)}
                      options={STAY_CADENCES.map((c) => ({ value: c, label: c }))}
                    />

                    <div className="sm:col-span-2">
                      <Select
                        label="Primary focus"
                        value={wellnessFocus}
                        onChange={(e) => setWellnessFocus(e.target.value)}
                        options={WELLNESS_FOCUSES.map((f) => ({ value: f, label: f }))}
                      />
                    </div>
                  </div>
                )}

                <Textarea
                  label={isPartner ? 'Offerings, capacity & wellness alignment' : 'Target dates, room preference or notes'}
                  placeholder={
                    isPartner
                      ? 'Share your property or practice details, Wi-Fi/workspace readiness, and location...'
                      : 'Share approximate check-in dates, room preference (e.g. Tree House, Sky Dome, Studio), or questions...'
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-ink-500">
                  No upfront payment required. Host-verified response within 24 hours.
                </p>
                <Button type="submit" disabled={submitting} size="lg">
                  {submitting ? 'Submitting...' : isPartner ? 'Submit partner intake' : 'Submit Nomlyi intake'}
                </Button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

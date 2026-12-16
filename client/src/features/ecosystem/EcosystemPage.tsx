import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Sparkles,
  Users,
  ShieldCheck,
  Workflow,
  Globe,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  HeartPulse,
  BedDouble,
  Crown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { apiRequest } from '@/lib/api';
import { SITE_CONFIG } from '@/config/site';
import type { PartnerApplication, PartnerCategory } from '@/types/api';

const CORE_ECOSYSTEM_PILLARS = [
  {
    title: 'Wellness & Intentional Living',
    icon: HeartPulse,
    to: '/wellness',
    image: '/images/image-100.jpg',
    items: [
      'Wellness assessment',
      'Wellness score & reflection',
      'Yoga / meditation / therapies',
      'Retreats & experiences',
      'Burnout awareness',
    ],
  },
  {
    title: 'Spaces, Stay & Hospitality',
    icon: BedDouble,
    to: '/colive',
    image: '/images/image-35.jpg',
    items: [
      'Stays & coliving',
      'Coworking',
      'Cafés',
      'Partner spaces',
      'Availability & enquiry flow',
    ],
  },
  {
    title: 'Community & Engagement',
    icon: Users,
    to: '/events',
    image: '/images/image-81.jpg',
    items: [
      'Nomlyi Circle',
      'Events & workshops',
      'Group journeys',
      'Referrals & rewards',
      'Continuous engagement',
    ],
  },
  {
    title: 'Nomlyi One Membership',
    icon: Crown,
    to: '/membership',
    image: '/images/image-124.jpg',
    items: [
      'Profile',
      'Private journal',
      'Participation reflection',
      'Loyalty / benefits',
      'Repeat journey building',
    ],
  },
];

const NORTHBOUND_NETWORK = [
  { title: 'Nomlyi Properties', desc: 'Flagship houses in Anjuna, Bir, Dharamkot & Varkala' },
  { title: 'Partner Properties', desc: 'Curated boutique stays aligned with wellness standards' },
  { title: 'Wellness Providers', desc: 'Yoga teachers, breathwork guides, Ayurvedic & sound therapists' },
  { title: 'Experience Partners', desc: 'Surf schools, forest trek guides & local cultural hosts' },
  { title: 'Cafés / Coworking Spaces', desc: 'Specialty coffee roasters & acoustic remote-work hubs' },
  { title: 'Corporate / Team Partners', desc: 'Distributed companies running offsites & wellness sprints' },
];

const SOUTHBOUND_SEGMENTS = [
  { title: 'Individual Guests', desc: 'Solo travelers seeking calm, intentional stays' },
  { title: 'Couples / Families', desc: 'Private suites & restorative seasonal escapes' },
  { title: 'Remote Workers', desc: 'Builders needing 300 Mbps dual fiber & daily rhythm' },
  { title: 'Premium Members', desc: 'Nomlyi One pass holders across all houses' },
  { title: 'Community Participants', desc: 'Long-table dinners, workshops & Nomlyi Circle locals' },
  { title: 'Corporate Employees / Teams', desc: 'Full-house strategy buyouts & burnout recovery' },
];

const NOMI_CAPABILITIES = [
  'Wellness assessment intelligence',
  'Personalized recommendations',
  'Calendar-aware break suggestions',
  'Itinerary & retreat planning',
  'Hyperlocal experience discovery',
  'WhatsApp / conversational concierge',
];

const SHARED_SERVICES = [
  'Identity & RBAC',
  'Booking & enquiry management',
  'Payments & billing',
  'CRM & customer profiles',
  'Notifications & reminders',
  'Partner onboarding',
  'Analytics & reporting',
  'Consent, privacy & compliance',
];

const OPERATIONAL_WORKFLOWS = [
  { step: '01', title: 'Space / Partner Onboarding', desc: 'Verify property, fiber & wellness readiness' },
  { step: '02', title: 'Configure Wellness Offerings', desc: 'Map yoga, breathwork, therapies & cafés' },
  { step: '03', title: 'Availability & Inventory Sync', desc: 'Real-time room blocks & studio seat counts' },
  { step: '04', title: 'Customer Assessment & Intent', desc: '60s Wellness Check & stay goal capture' },
  { step: '05', title: 'Nomi Recommendations', desc: 'Personalized house, trail & break cadence' },
  { step: '06', title: 'Booking & Service Orchestration', desc: 'Host-confirmed availability & pre-stay prep' },
  { step: '07', title: 'Insights, Retention & Growth', desc: 'Nomlyi One journal, loyalty & repeat trails' },
];

const CHANNELS_INTEGRATIONS = [
  'Website',
  'Mobile App',
  'WhatsApp',
  'Email / Push',
  'Calendar APIs',
  'Payment Gateways',
  'Maps / Location',
  'CMS / Admin',
  'Analytics / Data Layer',
];

const BUSINESS_OUTCOMES = [
  'Better wellness engagement',
  'Stronger community retention',
  'More repeat visits & memberships',
  'Higher partner and property utilization',
  'Better cross-sell across stay / work / wellness',
  'Data-driven decision making',
];

const OFFERING_OPTIONS = [
  'Yoga & Breathwork',
  'Sound Therapy / Burnout Recovery',
  'Acoustic Coworking',
  'Specialty Café & Nutrition',
  'Outdoor & Surf Experiences',
  'Team Retreat Hosting',
];

export function EcosystemPage() {
  const { showToast } = useToast();
  const [organizationName, setOrganizationName] = useState('');
  const [category, setCategory] = useState<PartnerCategory>('Partner Property');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [location, setLocation] = useState('');
  const [selectedOfferings, setSelectedOfferings] = useState<string[]>(['Yoga & Breathwork']);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  function toggleOffering(item: string) {
    setSelectedOfferings((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  async function handlePartnerSubmit(e: FormEvent) {
    e.preventDefault();
    if (!organizationName.trim() || !contactName.trim() || !contactEmail.trim() || !location.trim()) {
      showToast('Please complete all required partner fields.', 'error');
      return;
    }
    if (selectedOfferings.length === 0) {
      showToast('Select at least one wellness or hospitality offering.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiRequest<PartnerApplication>('/partners/onboard', {
        method: 'POST',
        body: JSON.stringify({
          organizationName: organizationName.trim(),
          category,
          contactName: contactName.trim(),
          contactEmail: contactEmail.trim(),
          location: location.trim(),
          wellnessOfferings: selectedOfferings,
          notes: notes.trim() || undefined,
        }),
      });
      setSubmittedRef(created.reference);
      setOrganizationName('');
      setContactName('');
      setContactEmail('');
      setLocation('');
      setNotes('');
      showToast(`Partner onboarding submitted (${created.reference}).`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit partner application.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">
      {/* Architectural Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center border-b border-line pb-14">
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-heading font-semibold text-[var(--accent)]">
            <span>{SITE_CONFIG.ecosystemTagline}</span>
            <span className="text-ink-400">·</span>
            <span className="text-ink-600 font-medium">
              Technology partner: {SITE_CONFIG.technologyPartner}
            </span>
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink leading-[1.06] tracking-tight">
            Wellness-first ecosystem architecture
          </h1>

          <p className="text-base text-ink-700 leading-relaxed max-w-xl">
            Uniting Northbound supply-side partners, the Nomlyi Core Platform, Nomi AI intelligence, and Southbound guest and member journeys into one calm operating rhythm.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/plan-with-nomi">
              <Button size="lg">Plan with Nomi</Button>
            </Link>
            <a href="#partner-onboarding">
              <Button variant="secondary" size="lg">
                Partner onboarding
              </Button>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden shadow-[var(--shadow-card)]">
            <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
              <img
                src="/media/hero/goa-courtyard.jpg"
                alt="Nomlyi sunlit courtyard house connecting stay, work, and wellness"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-3 divide-x divide-line border-t border-line bg-cream/40 text-left">
              <div className="p-4">
                <p className="text-[11px] font-medium text-ink-500">Northbound</p>
                <p className="font-heading text-sm font-bold text-ink mt-0.5 tabular-nums">6 supply types</p>
              </div>
              <div className="p-4">
                <p className="text-[11px] font-medium text-ink-500">Core Platform</p>
                <p className="font-heading text-sm font-bold text-ink mt-0.5 tabular-nums">4 pillars · Nomi AI</p>
              </div>
              <div className="p-4">
                <p className="text-[11px] font-medium text-ink-500">Southbound</p>
                <p className="font-heading text-sm font-bold text-ink mt-0.5 tabular-nums">6 guest segments</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Ecosystem Pillars */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-heading font-semibold text-[var(--accent)]">
            Core Platform Pillars
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Four connected pillars of intentional living
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CORE_ECOSYSTEM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.title}
                to={pillar.to}
                className="group rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden hover:border-ink/30 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5 space-y-3.5">
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[var(--accent)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <h3 className="font-heading text-base font-bold text-ink leading-snug group-hover:text-[var(--accent)] transition-colors">
                        {pillar.title}
                      </h3>
                    </div>
                    <ul className="space-y-1.5 text-xs text-ink-700">
                      {pillar.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-[var(--accent)] px-5 py-3.5 border-t border-line/70">
                  Explore pillar <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Nomi AI & Shared Services Split */}
      <section className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 aspect-[16/11] lg:aspect-auto bg-cream-deep overflow-hidden">
          <img
            src="/media/himachal/mountain-desk.jpg"
            alt="Quiet workspace powered by Nomi AI scheduling and house infrastructure"
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[var(--accent)]">
              <Sparkles className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Nomi AI &amp; Shared Platform Services</span>
            </div>
            <h2 className="font-heading text-2xl font-bold text-ink">
              Intelligence layer connecting guests, houses, and partners
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {NOMI_CAPABILITIES.map((cap) => (
              <div
                key={cap}
                className="flex items-start gap-2.5 rounded-xl border border-line bg-cream/50 px-4 py-3 text-xs font-medium text-ink"
              >
                <CheckCircle2 className="w-4 h-4 text-palm shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{cap}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-line space-y-2">
            <div className="flex items-center gap-2 text-xs font-heading font-semibold text-ink">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} aria-hidden="true" />
              <span>Shared platform services</span>
            </div>
            <p className="text-xs text-ink-700 leading-relaxed">
              {SHARED_SERVICES.join(' · ')}
            </p>
          </div>
        </div>
      </section>

      {/* Supply & Demand Directory */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden">
          <div className="px-6 py-4 border-b border-line bg-cream-deep/40 flex items-center gap-2 text-xs font-heading font-semibold text-[var(--accent)]">
            <Building2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Northbound ecosystem — Supply</span>
          </div>
          <div className="divide-y divide-line">
            {NORTHBOUND_NETWORK.map((item) => (
              <div key={item.title} className="px-6 py-3.5">
                <p className="font-heading text-sm font-semibold text-ink">{item.title}</p>
                <p className="text-xs text-ink-700 mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-[var(--surface-raised)] overflow-hidden">
          <div className="px-6 py-4 border-b border-line bg-cream-deep/40 flex items-center gap-2 text-xs font-heading font-semibold text-palm">
            <Users className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Southbound ecosystem — Demand</span>
          </div>
          <div className="divide-y divide-line">
            {SOUTHBOUND_SEGMENTS.map((item) => (
              <div key={item.title} className="px-6 py-3.5">
                <p className="font-heading text-sm font-semibold text-ink">{item.title}</p>
                <p className="text-xs text-ink-700 mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7-Step Operational & Growth Workflows */}
      <section className="space-y-5">
        <div className="flex items-center gap-2 text-xs font-heading font-bold text-[var(--accent)]">
          <Workflow className="w-4 h-4" aria-hidden="true" />
          <span>Operational &amp; Growth Workflows · 01 → 07</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OPERATIONAL_WORKFLOWS.map((wf) => (
            <div
              key={wf.step}
              className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-2"
            >
              <span className="text-sm font-heading font-bold text-[var(--accent)] tabular-nums">{wf.step}</span>
              <p className="font-heading text-sm font-bold text-ink leading-snug">{wf.title}</p>
              <p className="text-xs text-ink-700 leading-relaxed">{wf.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Channels & Business Outcomes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-heading font-bold text-ink">
            <Globe className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Channels, Integrations &amp; Data</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CHANNELS_INTEGRATIONS.map((ch) => (
              <div
                key={ch}
                className="rounded-xl bg-cream-deep/60 border border-line px-3.5 py-2.5 text-xs font-heading font-semibold text-ink"
              >
                {ch}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-ink text-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-heading font-bold text-marigold">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>Business Outcomes</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BUSINESS_OUTCOMES.map((out) => (
              <div key={out} className="rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-medium text-white/90">
                · {out}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Northbound Partner Onboarding Form */}
      <section
        id="partner-onboarding"
        className="scroll-mt-24 rounded-3xl border border-line bg-cream-deep/65 p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-heading font-bold  text-[var(--accent)]">
            Workflow 01 &amp; 02 · Partner Onboarding
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
            Join the Northbound Supply Network
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Onboard your property, wellness practice, café, coworking studio, or experience collective and configure your wellness offerings for Nomlyi guests and corporate teams.
          </p>
          {submittedRef && (
            <div className="rounded-2xl border border-palm/30 bg-[var(--surface-raised)] p-4 space-y-1">
              <p className="text-xs font-heading font-bold text-palm">
                Application logged · Reference {submittedRef}
              </p>
              <p className="text-xs text-ink-700">
                Our ecosystem team reviews partner onboarding &amp; wellness readiness within 48 hours.
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handlePartnerSubmit} className="lg:col-span-7 rounded-2xl bg-[var(--surface-raised)] border border-line p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization / Property Name"
              placeholder="e.g. Laterite Wellness Collective"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              required
            />
            <Select
              label="Northbound Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as PartnerCategory)}
              options={[
                { value: 'Partner Property', label: 'Partner Property' },
                { value: 'Wellness Provider', label: 'Wellness Provider' },
                { value: 'Experience Partner', label: 'Experience Partner' },
                { value: 'Cafe / Coworking Space', label: 'Cafe / Coworking Space' },
                { value: 'Corporate / Team Partner', label: 'Corporate / Team Partner' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Contact Name"
              placeholder="Your name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              required
            />
            <Input
              label="Contact Email"
              type="email"
              placeholder="partner@domain.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              required
            />
            <Input
              label="Location / Region"
              placeholder="e.g. Anjuna, Goa"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Configure Wellness &amp; Space Offerings</p>
            <div className="flex flex-wrap gap-2">
              {OFFERING_OPTIONS.map((item) => {
                const active = selectedOfferings.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleOffering(item)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-heading font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-night text-white border-plum'
                        : 'bg-cream-deep/60 text-ink border-line hover:bg-cream-deep'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <Textarea
            label="Notes / Capacity / Fiber & Wellness Details"
            rows={3}
            placeholder="Share room count, practitioner credentials, or coworking seat capacity..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <Button type="submit" loading={submitting}>
            <span>Submit Partner Onboarding</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </form>
      </section>
    </div>
  );
}

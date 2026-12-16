import { useState, type FormEvent } from 'react';
import { Check, ArrowRight, Building2, ShieldCheck, MailCheck } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { apiRequest } from '@/lib/api';

const PACKAGES = [
  {
    name: 'Monthly',
    price: '₹4,500',
    period: '/month',
    headerBg: 'bg-indigo-night text-white',
    perks: ['Registered business address', 'Mail scanning & alerts', 'Bank verification letter'],
  },
  {
    name: '6 Months',
    price: '₹24,000',
    period: '/6 mos',
    headerBg: 'bg-coral text-white',
    perks: ['Everything in Monthly', 'Priority mail forwarding', '2 cowork day passes / mo'],
  },
  {
    name: '12 Months',
    price: '₹40,000',
    period: '/year',
    headerBg: 'bg-lime text-ink',
    perks: ['Everything in 6 Months', 'Dedicated locker storage', '4 cowork day passes / mo'],
  },
  {
    name: '24 Months',
    price: '₹72,000',
    period: '/2 yrs',
    headerBg: 'bg-mint text-ink',
    perks: ['Everything in 12 Months', 'GST / incorporation support', '6 cowork day passes / mo'],
  },
];

export function BusinessOpsPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [plan, setPlan] = useState('12 Months');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter your name and a valid email address.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/subscribers', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          interest: `Business Address (${plan}) - ${company || name}`,
        }),
      });
      showToast('Business address enquiry received! Our ops team will reply within 24h.');
      setName('');
      setEmail('');
      setCompany('');
    } catch {
      showToast('Could not submit enquiry right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-16 pb-16">
      {/* Outpost Hero */}
      <section className="relative overflow-hidden bg-indigo-night text-white py-16 md:py-24">
        
        
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="inline-block rounded-full bg-[var(--surface-raised)]/15 px-4 py-1 text-xs font-heading font-bold  text-marigold">
            Business Operations
          </span>
          <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight">
            Business address as a service
          </h1>
          <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto">
            A compliant, verifiable physical office address for remote founders, studios, and distributed companies—without leasing an empty office.
          </p>
          <div className="pt-2">
            <a
              href="#business-enquiry"
              className="inline-block rounded-full bg-coral hover:bg-papaya-700 text-white px-8 py-3.5 text-sm font-heading font-bold shadow-lg transition-colors"
            >
              Get your address now
            </a>
          </div>
        </div>
      </section>

      {/* Value Prop + Mint Blob */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
            Built for bank verification, incorporation, and real mail handling.
          </h2>
          <p className="text-base text-ink-700 leading-relaxed">
            Operate from Goa, Himachal, or anywhere in the world while keeping a physical reception desk, signed lease documentation, and instant digital mail scanning at our flagship houses.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            {[
              'Physical Reception Desk',
              'Digital Mail Scanning',
              'Bank & KYC Verification',
              'Courier Forwarding',
              'Meeting Room Credits',
            ].map((pill) => (
              <span
                key={pill}
                className="rounded-full border border-plum/30 px-4 py-1.5 text-xs font-heading font-semibold text-plum"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 relative rounded-3xl bg-cream-deep/60 border border-line p-8 overflow-hidden">
          
          <div className="relative z-10 space-y-2">
            <p className="text-xs font-heading font-bold  text-coral">
              Transparent Pricing
            </p>
            <p className="font-heading text-3xl font-bold text-ink tabular-nums">
              Starts from ₹4,500/mo
            </p>
            <p className="text-sm text-ink-700">
              No hidden setup fees. Upgrade to 6, 12, or 24 months for coworking day passes and priority courier forwarding.
            </p>
          </div>
        </div>
      </section>

      {/* Get Set Up in 3 Simple Steps (Triangular Flow) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-center">
        <div className="space-y-2">
          <p className="text-xs font-heading font-bold  text-coral">
            Simple Onboarding
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink">
            Get Set Up in 3 Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {[
            {
              step: '01',
              title: 'Sign Up',
              desc: 'Pick your billing term and submit company details online in 3 minutes.',
              icon: Building2,
            },
            {
              step: '02',
              title: 'Verification',
              desc: 'Complete quick KYC verification and receive your signed address agreement.',
              icon: ShieldCheck,
            },
            {
              step: '03',
              title: 'Activate',
              desc: 'Start receiving official mail, bank verifications, and courier deliveries.',
              icon: MailCheck,
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className={`rounded-3xl border border-line bg-[var(--surface-raised)] p-6 space-y-3 text-left ${
                  idx === 1 ? 'md:-translate-y-4 shadow-md border-coral/40' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-night text-white px-3 py-1 text-xs font-heading font-bold">
                    Step {item.step}
                  </span>
                  <Icon className="w-5 h-5 text-coral" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-bold text-ink">{item.title}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Tier Package Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <p className="text-xs font-heading font-bold  text-coral">
            Packages
          </p>
          <h2 className="font-heading text-3xl font-bold text-ink">
            Flexible terms for growing remote teams
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.name}
              className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className={`${pkg.headerBg} p-6 space-y-1`}>
                  <p className="text-xs font-heading font-bold  opacity-85">
                    {pkg.name}
                  </p>
                  <p className="font-heading text-3xl font-bold tabular-nums">
                    {pkg.price}
                    <span className="text-sm font-medium opacity-80">{pkg.period}</span>
                  </p>
                </div>
                <ul className="p-6 space-y-3 text-sm text-ink-700">
                  {pkg.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-6 pt-0">
                <a
                  href="#business-enquiry"
                  onClick={() => setPlan(pkg.name)}
                  className="block w-full text-center rounded-full border border-plum py-2.5 text-xs font-heading font-bold text-plum hover:bg-plum hover:text-white transition-colors"
                >
                  Select {pkg.name}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full-width Cobalt Blue Inquiry Form (Outpost Pattern) */}
      <section
        id="business-enquiry"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl bg-cobalt text-white p-8 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-heading font-bold  text-mint">
              Get Started
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              Ready to set up your business address?
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Share your company details and preferred term. Our house operations team will send your onboarding kit within 24 hours.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <input
                type="text"
                placeholder="Full name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="outpost-underline-input border-b border-white/50 py-2.5 text-sm text-white placeholder:text-white/65 focus:outline-none focus:border-white"
              />
              <input
                type="email"
                placeholder="Work email *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="outpost-underline-input border-b border-white/50 py-2.5 text-sm text-white placeholder:text-white/65 focus:outline-none focus:border-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <input
                type="text"
                placeholder="Company / Studio name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="outpost-underline-input border-b border-white/50 py-2.5 text-sm text-white placeholder:text-white/65 focus:outline-none focus:border-white"
              />
              <select
                aria-label="Select package term"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="outpost-underline-input border-b border-white/50 py-2.5 text-sm text-white bg-transparent focus:outline-none focus:border-white"
              >
                {PACKAGES.map((p) => (
                  <option key={p.name} value={p.name} className="text-ink bg-[var(--surface-raised)]">
                    {p.name} ({p.price})
                  </option>
                ))}
              </select>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-coral hover:bg-papaya-700 text-white px-8 py-3 text-sm font-heading font-bold shadow-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Submitting...' : 'Submit'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

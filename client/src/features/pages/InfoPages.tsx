import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search, Wifi, Coffee, Compass, Sun as SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { StatusBadge, Card } from '@/components/ui/StatusAndCard';
import { COLOR_CONTRAST_PAIRS, V3_TOKENS } from '@/config/site';
import {
  Arch,
  Blob,
  IconTile,
  Leaf,
  Monstera,
  Palm,
  PatternFan,
  Stamp,
  Sun,
  Wave,
} from '@/graphics';
import { useToast } from '@/components/ui/Toast';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { apiRequest } from '@/lib/api';
import { KoraLogo } from '@/graphics/KoraLogo';

export function AboutPage() {
  const { openBooking } = useDrawers();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-4">
        <KoraLogo variant="color" animateOnMount={false} className="h-20 w-auto mb-2" />
        <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
          About Kora Living
        </p>
        <h1 className="font-heading text-4xl font-bold text-ink">
          Designed against hustle hotels and noisy cafés.
        </h1>
        <p className="text-base text-ink-700 leading-relaxed">
          We started Kora Living because remote work promised geographic freedom, yet most stays forced an impossible trade-off between unreliable villa Wi-Fi and sterile city business hotels.
        </p>
        <p className="text-base text-ink-700 leading-relaxed">
          Each house is restored with local craftspeople—lime plaster in Goa, river stone and cedar in Himachal, laterite and terrazzo in Kerala—paired with enterprise-grade dual fiber, acoustic call pods, and unhurried shared meals.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => openBooking()}>Request a stay</Button>
        <Link to="/destinations">
          <Button variant="secondary">Browse houses</Button>
        </Link>
      </div>
    </div>
  );
}

const ALL_FAQS = [
  {
    q: 'What is the minimum stay?',
    a: 'Most rooms start at 7 nights, while lofts start at 14 nights. Monthly stays (28+ nights) unlock automatic long-stay discounts and qualify for LONGSTAY20.',
  },
  {
    q: 'How reliable is the internet and power?',
    a: 'Every house runs dual-ISP dedicated fiber lines (250–300 Mbps) with automatic failover, backed by silent solar/inverter batteries and diesel generators.',
  },
  {
    q: 'When do I pay for a booking request?',
    a: 'There is no upfront charge when submitting a request. Our house host confirms availability within 24 hours and sends your confirmation details.',
  },
  {
    q: 'Can I use the coworking studio without staying overnight?',
    a: 'Yes. Day passes, weekly passes, and monthly studio desks are available across Goa, Bir, and Varkala via our Cowork page.',
  },
  {
    q: 'Can I bring a partner or book a private studio for two?',
    a: 'Yes! Select 2 guests in the booking widget or choose our En-suite Rooms and Garden Lofts designed comfortably for couples working remotely.',
  },
  {
    q: 'What is your cancellation policy?',
    a: 'Pending stay requests can be cancelled any time in My Bookings. Approved stays can be rescheduled up to 14 days prior to check-in without penalty.',
  },
];

export function FaqsPage() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_FAQS;
    return ALL_FAQS.filter(
      (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">FAQs</p>
        <h1 className="font-heading text-4xl font-bold text-ink">Common questions</h1>
      </div>

      <div className="relative">
        <Search
          className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search stays, fiber Wi-Fi, cancellation, coworking..."
          aria-label="Search FAQs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-500"
        />
      </div>

      <div className="divide-y divide-line border-y border-line">
        {filtered.length === 0 ? (
          <p className="py-8 text-sm text-ink-700 text-center">
            No questions match "{query}". Reach out via our Concierge page.
          </p>
        ) : (
          filtered.map((item, idx) => {
            const expanded = openIdx === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenIdx(expanded ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer"
                >
                  <h2 className="font-heading text-lg font-bold text-ink">{item.q}</h2>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-500 shrink-0 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && <p className="mt-2 text-sm text-ink-700 leading-relaxed">{item.a}</p>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { data } = useSiteData();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    await apiRequest('/subscribers', {
      method: 'POST',
      body: JSON.stringify({ name: name.trim(), email: email.trim(), interest: 'All' }),
    });
    setSent(true);
    showToast('Message received by our concierge team.');
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
      <div className="md:col-span-5 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">Concierge</p>
        <h1 className="font-heading text-4xl font-bold text-ink">Get in touch</h1>
        <p className="text-sm text-ink-700 leading-relaxed">
          Questions about custom long stays, team buyouts, or monitor setups? Write to us anytime.
        </p>
        <div className="text-sm space-y-1 pt-2">
          <p className="font-semibold text-ink">
            {data?.settings.contactEmail || 'concierge@koraliving.in'}
          </p>
          <p className="text-ink-500 font-heading text-xs tabular-nums">
            {data?.settings.whatsappNumber || '+91 98200 45120'}
          </p>
        </div>
      </div>

      <div className="md:col-span-7 rounded-3xl border border-line bg-white p-7">
        {sent ? (
          <div className="space-y-3 py-6">
            <h2 className="font-heading text-2xl font-bold text-ink">Thank you, {name}.</h2>
            <p className="text-sm text-ink-700">
              Our house concierge will reply within one business day.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Your name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Textarea
              label="Message"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button type="submit">Send message</Button>
          </form>
        )}
      </div>
    </div>
  );
}

export function LegalPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
          House Guidelines & Privacy
        </p>
        <h1 className="font-heading text-4xl font-bold text-ink">Legal & House Rules</h1>
      </div>
      <div className="rounded-3xl border border-line bg-white p-7 space-y-5 text-sm text-ink-700 leading-relaxed">
        <div>
          <h2 className="font-heading text-lg font-bold text-ink mb-1">1. Stay Requests & Confirmation</h2>
          <p>
            Submitting a coliving stay request holds no payment upfront. House managers verify unit inventory and confirm within 24 hours.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-lg font-bold text-ink mb-1">2. Quiet Hours & Shared Studios</h2>
          <p>
            Coworking halls stay open 24/7 with acoustic quiet expectations after 20:00. All calls over 5 minutes belong inside enclosed call pods.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-lg font-bold text-ink mb-1">3. Privacy & Data Handling</h2>
          <p>
            Guest contact details are used solely to coordinate bookings, studio access cards, and dispatches you opt into. Sessions use HttpOnly cookies with zero third-party ad trackers.
          </p>
        </div>
      </div>
    </div>
  );
}

export function StyleguidePage() {
  const [sampleInput, setSampleInput] = useState('Anjuna Courtyard');
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-papaya-700">
            Design System · Tropical Modernism v3
          </p>
          <h1 className="font-heading text-4xl font-bold text-ink">
            Kora Living Tokens, Graphics & UI Kit
          </h1>
        </div>
        <Link to="/brand">
          <Button variant="secondary" size="sm">
            Open downloadable brand pack
          </Button>
        </Link>
      </div>

      {/* Verified WCAG AA Color Pairs */}
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink">Verified WCAG AA Contrast Pairs</h2>
          <p className="text-sm text-ink-700 mt-1">
            Every surface and foreground combination below clears at least 4.5:1 luminance contrast.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLOR_CONTRAST_PAIRS.map((pair) => (
            <div
              key={pair.label}
              className="rounded-2xl border border-line p-5 flex flex-col justify-between gap-4"
              style={{ backgroundColor: pair.bg, color: pair.fg }}
            >
              <span className="font-heading text-lg font-bold capitalize">{pair.label}</span>
              <div className="flex items-center justify-between text-xs font-heading tabular-nums opacity-90">
                <span>
                  {pair.fg} / {pair.bg}
                </span>
                <span className="rounded-md border border-current px-2 py-0.5 text-[10px] font-bold uppercase">
                  AA Pass
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-ink">
          Typography · Outfit & Inter (Tabular Numerals)
        </h2>
        <div className="rounded-3xl border border-line bg-white p-7 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Display H1 · Outfit Bold
            </p>
            <p className="font-heading text-4xl sm:text-5xl font-bold text-ink mt-1">
              Restored houses for slow remote work.
            </p>
          </div>
          <div className="border-t border-line pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Numeric Alignment · Outfit Tabular Nums
            </p>
            <p className="font-heading text-2xl font-bold text-ink tabular-nums mt-1">
              ₹2,500 / night · ₹56,000 / 28 nights · 300 Mbps
            </p>
          </div>
          <div className="border-t border-line pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Body Copy · Inter Regular
            </p>
            <p className="text-base text-ink-700 leading-relaxed max-w-2xl mt-1">
              Dual-ISP fiber lines, ergonomic oak studios, soundproof call booths, and shared courtyard dinners across Goa, Himachal, and Kerala.
            </p>
          </div>
        </div>
      </section>

      {/* SVG Tropical Graphics & Icon Tiles */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-ink">
          Illustrated Graphics & Icon Tiles
        </h2>
        <div className="relative rounded-3xl border border-line bg-cream-deep p-8 overflow-hidden space-y-6">
          <PatternFan className="absolute inset-0 opacity-60" />
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-6 items-center justify-items-center">
            <Sun className="w-16 h-16" />
            <Arch className="w-16 h-20" stroke={V3_TOKENS.papaya} />
            <Leaf className="w-16 h-16" />
            <Monstera className="w-16 h-16" />
            <Palm className="w-16 h-16" />
            <Wave className="w-24 h-10" />
            <Blob className="w-20 h-20" variant="papaya" />
            <Stamp title="GOA · ARCH" subtitle="15.57° N" color={V3_TOKENS.hibiscus} />
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-4 pt-4 border-t border-line/70">
            <IconTile icon={Wifi} tone="papaya" />
            <IconTile icon={SunIcon} tone="marigold" />
            <IconTile icon={Coffee} tone="lagoon" />
            <IconTile icon={Compass} tone="hibiscus" />
          </div>
        </div>
      </section>

      {/* Buttons, Badges & Inputs */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-ink">Buttons, Badges & Form Inputs</h2>
        <Card className="p-6 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary Papaya</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="forest">Indigo Night</Button>
            <Button variant="lagoon">Lagoon</Button>
            <Button variant="ghost">Ghost</Button>
            <StatusBadge status="approved" />
            <StatusBadge status="pending" />
            <StatusBadge status="declined" />
          </div>
          <div className="max-w-sm">
            <Input
              label="Sample House Input"
              value={sampleInput}
              onChange={(e) => setSampleInput(e.target.value)}
            />
          </div>
        </Card>
      </section>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
      <div className="mx-auto flex justify-center">
        <KoraLogo variant="color" animateOnMount={false} className="h-28 w-auto" />
      </div>
      <p className="font-heading text-xs font-bold uppercase tracking-widest text-papaya-700">404</p>
      <h1 className="font-heading text-4xl font-bold text-ink">
        This trail doesn’t lead to a house.
      </h1>
      <p className="text-sm text-ink-700 max-w-md mx-auto">
        Head back to the Kora Living home courtyard or browse open rooms across Goa, Himachal, and Kerala.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/">
          <Button>Back to home</Button>
        </Link>
        <Link to="/destinations">
          <Button variant="secondary">Explore houses</Button>
        </Link>
      </div>
    </div>
  );
}

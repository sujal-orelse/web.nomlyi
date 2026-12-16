import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight, Check, Phone, Mail, CalendarCheck } from 'lucide-react';
import { NomlyiLogo } from '@/graphics/NomlyiLogo';
import { SITE_CONFIG } from '@/config/site';
import { useSiteData } from '@/hooks/useSiteData';
import { useTheme } from '@/hooks/useTheme';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { Button } from '@/components/ui/Button';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { formatInr } from '@/lib/formatters';

export function Footer() {
  const { data } = useSiteData();
  const { themeMeta } = useTheme();
  const { showToast } = useToast();
  const { openBooking } = useDrawers();
  const destinations = data?.destinations || [];
  const contactEmail = data?.settings.contactEmail || SITE_CONFIG.contact.email;
  const whatsappClean = (data?.settings.whatsappNumber || SITE_CONFIG.contact.whatsappNumber).replace(/[^\d]/g, '');

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);

  async function handleQuickSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Enter a valid email address to subscribe.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/subscribers', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), interest: 'All' }),
      });
      setJoined(true);
      setEmail('');
      showToast('Welcome to the Nomlyi monthly dispatch.');
    } catch {
      showToast('Could not subscribe right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="relative mt-auto bg-[var(--surface)] text-[var(--ink)] border-t border-[var(--border-hairline)] pt-14 pb-24 md:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-5">
            <Link to="/" aria-label="Nomlyi Intentional Living home" className="inline-block">
              <NomlyiLogo
                variant={themeMeta.mode === 'dark' ? 'white' : 'color'}
                className="h-14 sm:h-16 w-auto"
              />
            </Link>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-xs">
              {SITE_CONFIG.tagline}
            </p>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] p-4 space-y-3 max-w-xs">
              <p className="text-xs font-medium text-[var(--accent)]">
                {SITE_CONFIG.contact.replyPromise}
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Call house</span>
                </a>
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Email</span>
                </a>
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:text-[var(--accent)] transition-colors text-left cursor-pointer"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Concierge form</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleQuickSubscribe} className="pt-1 flex gap-2 max-w-xs">
              <label htmlFor="footer-email" className="sr-only">
                Email for monthly dispatch
              </label>
              <input
                id="footer-email"
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 flex-1 min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              />
              <Button type="submit" size="sm" loading={submitting} aria-label="Subscribe">
                {joined ? <Check className="w-4 h-4" strokeWidth={1.5} /> : <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
              </Button>
            </form>
            {joined && (
              <p className="text-xs text-[var(--accent)]">Added to the seasonal house drop list.</p>
            )}
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-xs font-medium text-[var(--ink-subtle)]">Houses</p>
            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              {destinations.map((d) => (
                <li key={d.id}>
                  <Link to={`/destinations/${d.slug}`} className="link-draw hover:text-[var(--ink)] transition-colors">
                    {d.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/trail" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Nomlyi Trail Builder
                </Link>
              </li>
              <li>
                <Link to="/colive" className="link-draw hover:text-[var(--ink)] transition-colors">
                  All rooms
                </Link>
              </li>
              <li>
                <Link to="/deals" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Extended Residencies
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-medium text-[var(--ink-subtle)]">Offerings</p>
            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              <li>
                <Link to="/wellness" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Wellness &amp; Nomi AI
                </Link>
              </li>
              <li>
                <Link to="/plan-with-nomi" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Plan with Nomi
                </Link>
              </li>
              <li>
                <Link to="/cowork" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Coworking Studios
                </Link>
              </li>
              <li>
                <Link to="/team-retreats" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Team Retreats
                </Link>
              </li>
              <li>
                <Link to="/membership" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Nomlyi One Membership
                </Link>
              </li>
              <li>
                <Link to="/ecosystem" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Ecosystem &amp; Partners
                </Link>
              </li>
              <li>
                <Link to="/events" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Community Events
                </Link>
              </li>
              <li>
                <Link to="/the-post" className="link-draw hover:text-[var(--ink)] transition-colors">
                  The Post Journal
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-medium text-[var(--ink-subtle)]">Brand &amp; portals</p>
            <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
              <li>
                <Link to="/about" className="link-draw hover:text-[var(--ink)] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="link-draw hover:text-[var(--ink)] transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link to="/legal" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Legal &amp; House Rules
                </Link>
              </li>
              <li>
                <Link to="/account/bookings" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Member Bookings
                </Link>
              </li>
              <li>
                <Link to="/admin" className="link-draw hover:text-[var(--ink)] transition-colors">
                  House Admin
                </Link>
              </li>
              <li>
                <Link to="/brand" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Brand Kit &amp; Logos
                </Link>
              </li>
              <li>
                <Link to="/styleguide" className="link-draw hover:text-[var(--ink)] transition-colors">
                  Design System
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-subtle)]">
          <p>
            © Copyright 2026 | ORELSE Private Limited. All Rights Reserved.
          </p>
          <div className="flex items-center gap-5">
            <a
              href={data?.settings.instagramUrl || SITE_CONFIG.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)] transition-colors"
            >
              Instagram
            </a>
            <a
              href={data?.settings.linkedinUrl || SITE_CONFIG.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)] transition-colors"
            >
              LinkedIn
            </a>
            <span>{contactEmail}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton({ visible = true }: { visible?: boolean }) {
  const { data } = useSiteData();
  const num = (data?.settings.whatsappNumber || SITE_CONFIG.contact.whatsappNumber).replace(/[^\d]/g, '');

  return (
    <a
      href={`https://wa.me/${num}?text=${encodeURIComponent('Hi Nomlyi, I have a question about staying or coworking.')}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat with Nomlyi on WhatsApp"
      aria-label="Chat with Nomlyi on WhatsApp"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`group hidden md:inline-flex fixed bottom-5 right-5 z-30 w-11 h-11 items-center justify-center rounded-full bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--border-strong)] shadow-[var(--shadow-elevated)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] hover:border-transparent transition-[opacity,transform,background-color,color] duration-200 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
    </a>
  );
}

export function StickyCtaBar() {
  const { openBooking } = useDrawers();
  const { data } = useSiteData();
  const rooms = data?.roomTypes || [];
  const minMonthly = rooms.length > 0 ? Math.min(...rooms.map((r) => r.monthlyRateInr)) : 32000;

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--glass-bg)] backdrop-blur-md border-t border-[var(--border-hairline)] px-4 py-2 flex items-center justify-between gap-3 h-[56px]">
      <div className="min-w-0">
        <p className="text-[11px] text-[var(--ink-subtle)]">Monthly colive from</p>
        <p className="font-heading text-sm font-semibold text-[var(--ink)] tabular-nums">
          {formatInr(minMonthly)}/mo
        </p>
      </div>
      <Button size="sm" onClick={() => openBooking()}>
        Book a stay
      </Button>
    </div>
  );
}

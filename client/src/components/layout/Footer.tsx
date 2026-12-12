import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight, Check, Phone, Mail, CalendarCheck } from 'lucide-react';
import { KoraLogo } from '@/graphics/KoraLogo';
import { Wave } from '@/graphics';
import { SITE_CONFIG } from '@/config/site';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { Button } from '@/components/ui/Button';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';

export function Footer() {
  const { data } = useSiteData();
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
      showToast('Welcome to the Kora Living monthly dispatch.');
    } catch {
      showToast('Could not subscribe right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative mt-auto">
      <div className="bg-cream flex justify-center -mb-3 overflow-hidden" aria-hidden="true">
        <Wave className="w-full max-w-4xl h-10 opacity-75" />
      </div>
      <footer className="bg-indigo-night text-white pt-14 pb-24 md:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-4 space-y-4">
              <Link to="/" aria-label="nomlyi Intentional Living home" className="inline-block">
                <KoraLogo variant="white" className="h-16 sm:h-20 w-auto" />
              </Link>
              <p className="text-sm text-white/80 leading-relaxed max-w-xs">
                {SITE_CONFIG.tagline}
              </p>

              {/* 4-Channel Contact + Response Promise */}
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2.5 max-w-xs">
                <p className="font-heading text-xs font-bold uppercase tracking-wider text-marigold">
                  {SITE_CONFIG.contact.replyPromise}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/90 hover:text-marigold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-lagoon" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    className="inline-flex items-center gap-1.5 text-white/90 hover:text-marigold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-lagoon" aria-hidden="true" />
                    <span>Call house</span>
                  </a>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-1.5 text-white/90 hover:text-marigold transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-lagoon" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="inline-flex items-center gap-1.5 text-white/90 hover:text-marigold transition-colors text-left cursor-pointer"
                  >
                    <CalendarCheck className="w-3.5 h-3.5 text-lagoon" aria-hidden="true" />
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
                  className="h-10 flex-1 min-w-0 rounded-xl border border-white/20 bg-white/10 px-3 text-xs text-white placeholder:text-white/55 focus-visible:outline-3 focus-visible:outline-lagoon"
                />
                <Button type="submit" size="sm" loading={submitting} aria-label="Subscribe">
                  {joined ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Button>
              </form>
              {joined && (
                <p className="text-xs text-marigold">You're on the seasonal house drop list.</p>
              )}
            </div>

            <div className="md:col-span-2 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Houses</p>
              <ul className="space-y-2 text-sm text-white/85">
                {destinations.map((d) => (
                  <li key={d.id}>
                    <Link to={`/destinations/${d.slug}`} className="link-draw hover:text-marigold transition-colors">
                      {d.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/trail" className="link-draw hover:text-marigold transition-colors">
                    Kora Trail Builder
                  </Link>
                </li>
                <li>
                  <Link to="/colive" className="link-draw hover:text-marigold transition-colors">
                    All rooms
                  </Link>
                </li>
                <li>
                  <Link to="/deals" className="link-draw hover:text-marigold transition-colors">
                    Extended Residencies
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Offerings</p>
              <ul className="space-y-2 text-sm text-white/85">
                <li>
                  <Link to="/cowork" className="link-draw hover:text-marigold transition-colors">
                    Coworking Studios
                  </Link>
                </li>
                <li>
                  <Link to="/team-retreats" className="link-draw hover:text-marigold transition-colors">
                    Team Retreats
                  </Link>
                </li>
                <li>
                  <Link to="/membership" className="link-draw hover:text-marigold transition-colors">
                    Colive+ Membership
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="link-draw hover:text-marigold transition-colors">
                    Community Events
                  </Link>
                </li>
                <li>
                  <Link to="/the-post" className="link-draw hover:text-marigold transition-colors">
                    The Post Journal
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Brand & Portals</p>
              <ul className="space-y-2 text-sm text-white/85">
                <li>
                  <Link to="/about" className="link-draw hover:text-marigold transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="link-draw hover:text-marigold transition-colors">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="link-draw hover:text-marigold transition-colors">
                    Contact Concierge
                  </Link>
                </li>
                <li>
                  <Link to="/legal" className="link-draw hover:text-marigold transition-colors">
                    Legal & House Rules
                  </Link>
                </li>
                <li>
                  <Link to="/account/bookings" className="link-draw hover:text-marigold transition-colors">
                    Member Bookings
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="link-draw hover:text-marigold transition-colors">
                    House Admin
                  </Link>
                </li>
                <li>
                  <Link to="/brand" className="link-draw hover:text-marigold transition-colors">
                    Brand Kit & Logos
                  </Link>
                </li>
                <li>
                  <Link to="/styleguide" className="link-draw hover:text-marigold transition-colors">
                    Design System
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Centered brand reveal in footer */}
          <div className="pt-8 border-t border-white/15 flex flex-col items-center gap-6">
            <KoraLogo variant="white" animateOnView className="w-40 sm:w-48 h-auto opacity-95" />
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
              <p>© {new Date().getUTCFullYear()} {SITE_CONFIG.fullBrandName}. {SITE_CONFIG.founderNote}.</p>
              <div className="flex items-center gap-5">
                <a
                  href={data?.settings.instagramUrl || SITE_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={data?.settings.linkedinUrl || SITE_CONFIG.contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
                <span>{contactEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function WhatsAppButton({ visible = true }: { visible?: boolean }) {
  const { data } = useSiteData();
  const num = (data?.settings.whatsappNumber || SITE_CONFIG.contact.whatsappNumber).replace(/[^\d]/g, '');

  return (
    <a
      href={`https://wa.me/${num}?text=${encodeURIComponent('Hi Kora Living, I have a question about staying or coworking.')}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat with Kora Living concierge on WhatsApp"
      aria-label="Chat with Kora Living concierge on WhatsApp"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`group hidden md:inline-flex fixed bottom-5 right-5 z-30 items-center gap-2 rounded-full bg-indigo-night text-white border border-white/20 px-4 py-2.5 text-xs font-semibold shadow-xl hover:bg-lagoon hover:text-ink transition-all duration-200 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">Concierge</span>
    </a>
  );
}

export function StickyCtaBar() {
  const { openBooking } = useDrawers();
  const { data } = useSiteData();

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-cream/95 backdrop-blur-md border-t border-line px-4 py-1.5 flex items-center justify-between gap-3 h-[50px]">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink truncate tabular-nums">
          {data?.settings.heroPriceLabel || 'Colive+ from ₹36,000/mo'}
        </p>
      </div>
      <Button size="sm" onClick={() => openBooking()}>
        Book a stay
      </Button>
    </div>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Header } from './Header';
import { Footer, StickyCtaBar, WhatsAppButton } from './Footer';
import { BookingRequestDrawer } from '@/components/drawers/BookingRequestDrawer';
import { CoworkEnquiryDrawer } from '@/components/drawers/CoworkEnquiryDrawer';
import { RetreatEnquiryDrawer } from '@/components/drawers/RetreatEnquiryDrawer';
import { RsvpDrawer } from '@/components/drawers/RsvpDrawer';
import { NewsletterDrawer } from '@/components/drawers/NewsletterDrawer';
import { MotionShell } from '@/lib/motionShell';

const ROUTE_SEO: Array<{ match: (path: string) => boolean; title: string; description: string }> = [
  {
    match: (p) => p === '/',
    title: 'Kora Living — Tropical Modernist Coliving & Coworking across India',
    description:
      'Sunlit heritage homes with dual-fiber acoustic studios, community dinners, and flexible monthly stays in Goa, Himachal, and Kerala.',
  },
  {
    match: (p) => p.startsWith('/trail'),
    title: 'Kora Trail Builder — Multi-House Coliving Pass | Kora Living',
    description:
      'Plan a 2- or 3-house seasonal trail linking Goa, Bir, and Varkala with automatic length-of-stay and Colive+ savings.',
  },
  {
    match: (p) => p.startsWith('/destinations'),
    title: 'Houses & Interactive Map | Kora Living',
    description:
      'Explore restored coliving houses in Anjuna (Goa), Bir (Himachal), and Varkala (Kerala) with fiber specs and availability.',
  },
  {
    match: (p) => p.startsWith('/colive'),
    title: 'Coliving Rooms & Rate Comparison | Kora Living',
    description:
      'Compare sunlit studios, courtyard en-suites, and garden lofts across Goa, Himachal, and Kerala.',
  },
  {
    match: (p) => p.startsWith('/cowork'),
    title: 'Coworking Desks, Day Passes & Team Studios | Kora Living',
    description:
      'Acoustic workrooms, enclosed Zoom booths, and 300 Mbps redundant fiber across India.',
  },
  {
    match: (p) => p.startsWith('/team-retreats'),
    title: 'Distributed Team Retreats & Offsites | Kora Living',
    description:
      'Full-house buyouts, workshops, courtyard chef dining, and reliable sprint setups for remote teams.',
  },
  {
    match: (p) => p.startsWith('/events'),
    title: 'Community Calendar & Salons | Kora Living',
    description:
      'Demo nights, engineering roundtables, and coastal supper clubs across our houses.',
  },
  {
    match: (p) => p.startsWith('/brand'),
    title: 'Brand Kit & Logo Downloads | Kora Living',
    description:
      'Download official Kora Living SVG wordmarks, arch marks, and WCAG AA verified tropical color tokens.',
  },
  {
    match: (p) => p.startsWith('/styleguide'),
    title: 'Design System & UI Components | Kora Living',
    description:
      'Typography, color contrast pairs, Burle-Marx vector graphics, and interactive component patterns.',
  },
];

function RouteSeo({ pathname }: { pathname: string }) {
  useEffect(() => {
    const match = ROUTE_SEO.find((r) => r.match(pathname)) || ROUTE_SEO[0];
    document.title = match.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', match.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', match.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', match.description);
  }, [pathname]);

  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const isHome = pathname === '/';
  const isAdmin = pathname.startsWith('/admin');

  const [scrollRatio, setScrollRatio] = useState(0);
  const [showBackTop, setShowBackTop] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [cookieDelayElapsed, setCookieDelayElapsed] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(() => {
    try {
      return localStorage.getItem('kora_cookie_ok') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setShowBackTop(y > 560);
      setPastHero(y > 280);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollRatio(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  // Appear as a slim bottom bar only after 4 seconds on the page
  useEffect(() => {
    if (cookieDismissed || isAdmin) return;
    const timer = window.setTimeout(() => setCookieDelayElapsed(true), 4000);
    return () => window.clearTimeout(timer);
  }, [cookieDismissed, isAdmin]);

  function acceptCookies() {
    setCookieDismissed(true);
    try {
      localStorage.setItem('kora_cookie_ok', '1');
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <RouteSeo pathname={pathname} />
      {!isAdmin && <MotionShell />}

      {/* Compositor-driven 3px papaya reading progress bar along top edge */}
      {!isAdmin && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none"
        >
          <div
            className="h-full bg-papaya origin-left transition-transform duration-75 will-change-transform"
            style={{ transform: `scaleX(${scrollRatio})` }}
          />
        </div>
      )}

      {!isAdmin && <Header />}
      <motion.main
        key={pathname}
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
        className={`flex-1 ${!isHome && !isAdmin ? 'pt-14 lg:pt-[72px]' : ''}`}
      >
        {children}
      </motion.main>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppButton visible={pastHero} />}
      {!isAdmin && <StickyCtaBar />}

      <AnimatePresence>
        {!isAdmin && showBackTop && (
          <motion.button
            type="button"
            initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })}
            aria-label="Back to top"
            className="hidden md:inline-flex fixed bottom-[72px] right-5 z-30 items-center justify-center w-10 h-10 rounded-full bg-white text-ink border border-line shadow-md hover:bg-cream-deep transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Compact floating cookie notice appears after scrolling past hero so booking controls stay unobstructed */}
      <AnimatePresence>
        {!isAdmin && !cookieDismissed && cookieDelayElapsed && pastHero && (
          <motion.div
            role="region"
            aria-label="Cookie notice"
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 16 }}
            transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:block fixed bottom-5 left-5 max-w-md z-30 rounded-2xl border border-line bg-cream/95 backdrop-blur-md px-4 py-2.5 text-xs text-ink-700 shadow-lg"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="leading-snug">
                Session cookies keep stay requests active.{' '}
                <Link to="/legal" className="underline text-ink font-semibold">
                  Privacy
                </Link>
              </p>
              <button
                type="button"
                onClick={acceptCookies}
                className="shrink-0 rounded-lg bg-ink text-white px-3 py-1.5 font-semibold hover:bg-papaya-700 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BookingRequestDrawer />
      <CoworkEnquiryDrawer />
      <RetreatEnquiryDrawer />
      <RsvpDrawer />
      <NewsletterDrawer />
    </div>
  );
}

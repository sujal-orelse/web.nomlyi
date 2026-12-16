import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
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
    title: 'Nomlyi — Intentional Living | Coliving & Coworking across India',
    description:
      'Sunlit heritage homes with dual-fiber acoustic studios, community dinners, and flexible monthly stays in Goa, Himachal, and Kerala.',
  },
  {
    match: (p) => p.startsWith('/trail'),
    title: 'Nomlyi Trail Builder — Multi-House Coliving Pass | Nomlyi',
    description:
      'Plan a 2- or 3-house seasonal trail linking Goa, Bir, Dharamkot, and Varkala with automatic length-of-stay and Colive+ savings.',
  },
  {
    match: (p) => p.startsWith('/destinations'),
    title: 'Houses & Interactive Map | Nomlyi',
    description:
      'Explore restored coliving houses in Anjuna (Goa), Bir & Dharamkot (Himachal), and Varkala (Kerala) with fiber specs and availability.',
  },
  {
    match: (p) => p.startsWith('/colive'),
    title: 'Coliving Rooms & Rate Comparison | Nomlyi',
    description:
      'Compare sunlit studios, courtyard en-suites, tree houses, and sky domes across Goa, Himachal, and Kerala.',
  },
  {
    match: (p) => p.startsWith('/cowork'),
    title: 'Coworking Desks, Day Passes & Team Studios | Nomlyi',
    description:
      'Acoustic workrooms, enclosed Zoom booths, and 300 Mbps redundant fiber across India.',
  },
  {
    match: (p) => p.startsWith('/team-retreats'),
    title: 'Distributed Team Retreats & Offsites | Nomlyi',
    description:
      'Full-house buyouts, workshops, courtyard chef dining, and reliable sprint setups for remote teams.',
  },
  {
    match: (p) => p.startsWith('/events'),
    title: 'Community Calendar & Salons | Nomlyi',
    description:
      'Demo nights, engineering roundtables, and coastal supper clubs across our houses.',
  },
  {
    match: (p) => p.startsWith('/brand'),
    title: 'Brand Kit & Logo Downloads | Nomlyi',
    description:
      'Download official Nomlyi SVG wordmarks, arch marks, and WCAG AA verified tropical color tokens.',
  },
  {
    match: (p) => p.startsWith('/styleguide'),
    title: 'Design System & UI Components | Nomlyi',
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
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setPastHero(y > 280);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollRatio(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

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

      <BookingRequestDrawer />
      <CoworkEnquiryDrawer />
      <RetreatEnquiryDrawer />
      <RsvpDrawer />
      <NewsletterDrawer />
    </div>
  );
}

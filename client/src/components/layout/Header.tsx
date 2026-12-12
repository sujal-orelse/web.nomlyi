import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, Wifi, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { KoraLogo } from '@/graphics/KoraLogo';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { useSiteData } from '@/hooks/useSiteData';
import { useLanguage } from '@/i18n/translations';
import { formatInr } from '@/lib/formatters';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Header() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { openNewsletter, openBooking } = useDrawers();
  const { t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const destRef = useRef<HTMLDivElement | null>(null);
  const lastScrollY = useRef(0);

  const isHome = pathname === '/';
  const solidHeader = !isHome || scrolled || mobileOpen;
  const destinations = data?.destinations || [];

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 40);
      if (!destOpen && !mobileOpen) {
        if (currentY > 180 && currentY > lastScrollY.current + 8) {
          setHidden(true);
        } else if (currentY < lastScrollY.current - 6 || currentY <= 80) {
          setHidden(false);
        }
      }
      lastScrollY.current = currentY;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [destOpen, mobileOpen]);

  useEffect(() => {
    setDestOpen(false);
    setMobileOpen(false);
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (destRef.current && !destRef.current.contains(e.target as Node)) {
        setDestOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDestOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const linkColor = solidHeader
    ? 'text-ink hover:text-papaya-700'
    : 'text-white/95 hover:text-marigold';

  const navLinks = [
    { to: '/cowork', label: t.nav.cowork },
    { to: '/team-retreats', label: t.nav.retreats },
    { to: '/events', label: t.nav.events },
    { to: '/trail', label: t.nav.trail },
    { to: '/membership', label: t.nav.membership },
  ];

  return (
    <>
    <header
      className={`fixed top-0 inset-x-0 ${mobileOpen ? 'z-[60]' : 'z-40'} transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-out ${
        hidden && !mobileOpen && !destOpen ? '-translate-y-full' : 'translate-y-0'
      } ${
        solidHeader
          ? 'bg-cream/95 backdrop-blur-md border-b border-line text-ink shadow-xs'
          : 'bg-gradient-to-b from-ink/65 to-transparent text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-[72px] flex items-center justify-between gap-4">
        {/* Zone 1: Brand lockup */}
        <Link
          to="/"
          aria-label="nomlyi Intentional Living home"
          className="flex items-center whitespace-nowrap shrink-0 rounded-lg py-1 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-lagoon"
        >
          <KoraLogo variant={solidHeader ? 'color' : 'white'} className="h-11 lg:h-14 w-auto" />
        </Link>

        {/* Zone 2: Single-line navigation (1024px+ so tablets never crowd links) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium"
        >
          <div ref={destRef} className="relative">
            <button
              type="button"
              aria-expanded={destOpen}
              onClick={() => setDestOpen((v) => !v)}
              className={`relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer py-1.5 ${linkColor}`}
            >
              <span>{t.nav.destinations}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                  destOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {pathname.startsWith('/destinations') && (
                <motion.span
                  layoutId={prefersReduced ? undefined : 'header-nav-indicator'}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                    solidHeader ? 'bg-papaya' : 'bg-marigold'
                  }`}
                />
              )}
            </button>

            <AnimatePresence>
              {destOpen && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: prefersReduced ? 0 : 0.22, ease: EASE_OUT_EXPO }}
                  className="absolute left-0 top-full mt-3 w-[410px] rounded-2xl border border-line bg-white text-ink shadow-2xl p-3 z-50 origin-top-left"
                >
                  <div className="px-2.5 py-2 flex items-center justify-between border-b border-line mb-2">
                    <span className="text-xs font-semibold text-ink-500 uppercase tracking-wider">
                      Our Houses
                    </span>
                    <Link
                      to="/destinations"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-papaya-700 hover:underline whitespace-nowrap"
                    >
                      <span>Explore map & all houses</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="space-y-1.5">
                    {destinations.map((dest) => (
                      <Link
                        key={dest.id}
                        to={`/destinations/${dest.slug}`}
                        className="group flex items-center gap-3 rounded-xl p-2 hover:bg-cream-deep/60 transition-colors duration-200"
                      >
                        <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                          <SafeImage
                            src={dest.heroImage}
                            alt={dest.name}
                            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-heading text-sm font-semibold text-ink truncate group-hover:text-papaya-700 transition-colors">
                              {dest.name}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[11px] font-heading font-semibold text-palm shrink-0 tabular-nums">
                              <Wifi className="w-3 h-3" aria-hidden="true" />
                              {dest.wifiMbps}M
                            </span>
                          </div>
                          <p className="text-xs text-ink-700 truncate tabular-nums">
                            {dest.region} · From {formatInr(dest.nightlyFromInr || Math.round(dest.monthlyFromInr / 28))}/night
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-line px-2 flex items-center justify-between text-xs">
                    <Link to="/colive" className="font-medium text-ink-700 hover:text-papaya-700 whitespace-nowrap">
                      Compare all rooms
                    </Link>
                    <Link to="/trail" className="font-semibold text-papaya-700 hover:underline whitespace-nowrap">
                      Build Kora Trail →
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navLinks.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active ? '' : 'link-draw'
                } ${linkColor}`}
              >
                <span>{item.label}</span>
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'header-nav-indicator'}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                      solidHeader ? 'bg-papaya' : 'bg-marigold'
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + mobile/tablet menu trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden lg:block">
            <Button
              size="sm"
              magnetic
              variant={solidHeader ? 'primary' : 'secondary'}
              onClick={openNewsletter}
            >
              {t.nav.join}
            </Button>
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className={`lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl transition-colors duration-200 cursor-pointer ${
              solidHeader ? 'text-ink hover:bg-cream-deep' : 'text-white hover:bg-white/15'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>

      {/* Full-screen animated mobile & tablet menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: prefersReduced ? 0 : 0.24, ease: EASE_OUT_EXPO }}
            className="lg:hidden fixed inset-x-0 top-14 bottom-0 bg-cream text-ink z-[59] flex flex-col justify-between overflow-y-auto border-t border-line"
          >
            <div className="p-5 space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Destinations
                </p>
                <Link
                  to="/destinations"
                  className="text-xs font-semibold text-papaya-700 hover:underline"
                >
                  All houses →
                </Link>
              </div>
              <div className="space-y-2">
                {destinations.map((dest) => (
                  <Link
                    key={dest.id}
                    to={`/destinations/${dest.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5 hover:bg-cream-deep/40 transition-colors"
                  >
                    <SafeImage
                      src={dest.heroImage}
                      alt={dest.name}
                      className="w-11 h-11 rounded-lg object-cover shrink-0"
                    />
                    <div>
                      <p className="font-heading text-sm font-semibold text-ink">{dest.name}</p>
                      <p className="text-xs text-ink-700">{dest.region}</p>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-1 border-t border-line pt-4">
                {[
                  { to: '/trail', label: 'Kora Trail Builder' },
                  { to: '/colive', label: 'Coliving Rooms' },
                  { to: '/cowork', label: 'Coworking Studios' },
                  { to: '/deals', label: 'Extended Residencies' },
                  { to: '/team-retreats', label: 'Team Retreats' },
                  { to: '/events', label: 'Community Events' },
                  { to: '/membership', label: 'Colive+ Membership' },
                  { to: '/the-post', label: 'The Post Journal' },
                  { to: '/brand', label: 'Brand Kit' },
                  { to: '/account/bookings', label: 'My Bookings' },
                  { to: '/admin', label: 'House Admin' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="py-2.5 px-2 text-base font-medium text-ink hover:text-papaya-700 border-b border-line/60 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-5 border-t border-line bg-white flex gap-3">
              <Button
                className="flex-1"
                onClick={() => {
                  setMobileOpen(false);
                  openBooking();
                }}
              >
                Book a stay
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setMobileOpen(false);
                  openNewsletter();
                }}
              >
                {t.nav.join}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}


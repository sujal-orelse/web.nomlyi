import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, Wifi, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { NomlyiLogo } from '@/graphics/NomlyiLogo';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { useSiteData } from '@/hooks/useSiteData';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/i18n/translations';
import { formatInr } from '@/lib/formatters';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function Header() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { themeMeta } = useTheme();
  const { openNewsletter, openBooking } = useDrawers();
  const { t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const destRef = useRef<HTMLDivElement | null>(null);

  const isHome = pathname === '/';
  const solidHeader = !isHome || scrolled || mobileOpen;
  const destinations = data?.destinations || [];

  const logoVariant = !solidHeader
    ? 'white'
    : themeMeta.mode === 'dark'
    ? 'white'
    : 'color';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDestOpen(false);
    setMobileOpen(false);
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
    ? 'text-[var(--ink)] hover:text-[var(--accent)]'
    : 'text-white/95 hover:text-white';

  const navLinks = [
    { to: '/wellness', label: 'Wellness' },
    { to: '/wellness#programs', label: 'Programs' },
    { to: '/wellness#practitioners', label: 'Practitioners' },
    { to: '/events', label: 'Community' },
    { to: '/membership', label: 'Nomlyi One' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 ${mobileOpen ? 'z-[60]' : 'z-40'} transition-[background-color,border-color,color] duration-300 ease-[var(--ease-out)] ${
          solidHeader
            ? 'bg-[var(--glass-bg)] backdrop-blur-md border-b border-[var(--border-hairline)] text-[var(--ink)]'
            : 'bg-gradient-to-b from-black/55 to-transparent text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-4">
          <Link
            to="/"
            aria-label="Nomlyi Intentional Living home"
            className="flex items-center whitespace-nowrap shrink-0 rounded-lg py-1"
          >
            <NomlyiLogo variant={logoVariant} className="h-11 lg:h-12 w-auto" />
          </Link>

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
                <span>Spaces</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ease-[var(--ease-out)] ${
                    destOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                {pathname.startsWith('/destinations') && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'header-nav-indicator'}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                      solidHeader ? 'bg-[var(--accent)]' : 'bg-[var(--surface-raised)]'
                    }`}
                  />
                )}
              </button>

              <AnimatePresence>
                {destOpen && (
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(8px) scale(0.98)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                    exit={prefersReduced ? undefined : { opacity: 0, transform: 'translateY(6px) scale(0.98)' }}
                    transition={{ duration: prefersReduced ? 0 : 0.2, ease: EASE_OUT }}
                    style={{ transformOrigin: 'top left' }}
                    className="absolute left-0 top-full mt-3 w-[400px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] text-[var(--ink)] shadow-[var(--shadow-elevated)] p-3 z-50"
                  >
                    <div className="px-2.5 py-2 flex items-center justify-between border-b border-[var(--border-hairline)] mb-2">
                      <span className="text-xs font-medium text-[var(--ink-subtle)]">
                        Our houses
                      </span>
                      <Link
                        to="/destinations"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
                      >
                        <span>Explore all houses</span>
                        <ArrowRight className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="space-y-1">
                      {destinations.map((dest) => (
                        <Link
                          key={dest.id}
                          to={`/destinations/${dest.slug}`}
                          className="group flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--surface)] transition-colors duration-150"
                        >
                          <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                            <SafeImage
                              src={dest.heroImage}
                              alt={dest.name}
                              className="w-full h-full object-cover transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-heading text-sm font-medium text-[var(--ink)] truncate group-hover:text-[var(--accent)] transition-colors">
                                {dest.name}
                              </p>
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] shrink-0">
                                {dest.slug.includes('varkala')
                                  ? 'Slow Living · Sound Baths'
                                  : dest.slug.includes('bir')
                                  ? 'Mountain Focus · Breathwork'
                                  : dest.slug.includes('dharam')
                                  ? 'Forest Reset · Digital Sunset'
                                  : 'Coastal Calm · Yoga'}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--ink-subtle)] truncate tabular-nums">
                              {dest.region} — from {formatInr(dest.nightlyFromInr || Math.round(dest.monthlyFromInr / 28))}/night
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-[var(--border-hairline)] px-2 flex items-center justify-between text-xs">
                      <Link to="/colive" className="font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] whitespace-nowrap">
                        Explore sanctuaries &amp; stays
                      </Link>
                      <Link to="/plan-with-nomi" className="font-medium text-[var(--accent)] hover:underline whitespace-nowrap">
                        Plan with Nomi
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
                        solidHeader ? 'bg-[var(--accent)]' : 'bg-[var(--surface-raised)]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden lg:block">
              <Link to="/join">
                <Button
                  size="sm"
                  magnetic
                  variant={solidHeader ? 'primary' : 'secondary'}
                >
                  {t.nav.join}
                </Button>
              </Link>
            </div>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className={`lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl transition-colors duration-200 cursor-pointer ${
                solidHeader
                  ? 'text-[var(--ink)] hover:bg-[var(--surface)]'
                  : 'text-white hover:bg-[var(--surface-raised)]/15'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.5} /> : <Menu className="w-5 h-5" strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(-10px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={prefersReduced ? undefined : { opacity: 0, transform: 'translateY(-10px)' }}
            transition={{ duration: prefersReduced ? 0 : 0.22, ease: EASE_OUT }}
            className="lg:hidden fixed inset-x-0 top-16 bottom-0 bg-[var(--bg)] text-[var(--ink)] z-[59] flex flex-col justify-between overflow-y-auto border-t border-[var(--border-hairline)]"
          >
            <div className="p-5 space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--ink-subtle)]">Destinations</p>
                <Link to="/destinations" className="text-xs font-medium text-[var(--accent)] hover:underline">
                  All houses
                </Link>
              </div>
              <div className="space-y-2">
                {destinations.map((dest) => (
                  <Link
                    key={dest.id}
                    to={`/destinations/${dest.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] p-2.5 hover:bg-[var(--surface)] transition-colors"
                  >
                    <SafeImage
                      src={dest.heroImage}
                      alt={dest.name}
                      className="w-11 h-11 rounded-lg object-cover shrink-0"
                    />
                    <div>
                      <p className="font-heading text-sm font-medium text-[var(--ink)]">{dest.name}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{dest.region}</p>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-1 border-t border-[var(--border-hairline)] pt-4">
                {[
                  { to: '/wellness', label: 'Wellness & Nomi AI' },
                  { to: '/plan-with-nomi', label: 'Plan with Nomi' },
                  { to: '/trail', label: 'Nomlyi Trail Builder' },
                  { to: '/colive', label: 'Coliving Rooms' },
                  { to: '/cowork', label: 'Coworking Studios' },
                  { to: '/deals', label: 'Extended Residencies' },
                  { to: '/team-retreats', label: 'Team Retreats' },
                  { to: '/events', label: 'Community Events' },
                  { to: '/membership', label: 'Nomlyi One Membership' },
                  { to: '/ecosystem', label: 'Ecosystem & Partners' },
                  { to: '/business-ops', label: 'Business Ops' },
                  { to: '/the-post', label: 'The Post Journal' },
                  { to: '/account/bookings', label: 'My Bookings' },
                  { to: '/admin', label: 'House Admin' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="py-2.5 px-2 text-base font-medium text-[var(--ink)] hover:text-[var(--accent)] border-b border-[var(--border-hairline)] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-5 border-t border-[var(--border-hairline)] bg-[var(--surface-raised)] flex gap-3">
              <Button
                className="flex-1"
                onClick={() => {
                  setMobileOpen(false);
                  openBooking();
                }}
              >
                Book a stay
              </Button>
              <Link to="/join" onClick={() => setMobileOpen(false)}>
                <Button variant="secondary">
                  {t.nav.join}
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

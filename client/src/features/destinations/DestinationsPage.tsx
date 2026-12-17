import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Wifi,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Map as MapIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Picture } from '@/components/ui/Picture';
import { HousePhotoScrubber } from '@/components/ui/HousePhotoScrubber';
import { Skeleton } from '@/components/ui/StatusAndCard';
import { AvailabilityHeatCalendar } from '@/components/ui/AvailabilityHeatCalendar';
import { Stamp } from '@/graphics';
import { getHouseTheme } from '@/config/site';
import { getHouseCuratorGuide } from '@/lib/houseRhythm';
import { useSiteData } from '@/hooks/useSiteData';
import { useDrawers } from '@/components/drawers/DrawerContext';
import { formatInr, formatReadableDate } from '@/lib/formatters';
import { DestinationMap } from './DestinationMap';
import { LoghutsRateCardSection } from './LoghutsRateCardSection';

const LeafletHouseMap = lazy(() =>
  import('./LeafletHouseMap').then((m) => ({ default: m.LeafletHouseMap }))
);

type DestTag = 'All Houses' | 'Coastal Calm' | 'Mountain Focus' | 'Forest Reset' | 'Slow Living';
type GalleryCategory = 'All' | 'Rooms' | 'Workspace' | 'Community' | 'Surroundings';

interface GalleryEntry {
  src: string;
  category: Exclude<GalleryCategory, 'All'>;
  caption: string;
}

function getHouseWellnessActivities(slug?: string) {
  const s = (slug || '').toLowerCase();
  if (s.includes('bir') || s.includes('himachal') || s.includes('dharam')) {
    return [
      { title: 'Deodar Ridge Breathwork', desc: 'Guided morning CO2-tolerance & forest-air breathwork.' },
      { title: '24/7 Cedar Coworking Pods', desc: '250-300 Mbps dual-fiber acoustic booths with mountain views.' },
      { title: '5 PM Digital Sunset', desc: 'Unplugged evening herbal tea, journaling & ridge walks.' },
    ];
  }
  if (s.includes('varkala') || s.includes('kerala')) {
    return [
      { title: 'Cliffside Ashtanga & Sound Baths', desc: 'Sunrise yoga & evening Tibetan singing-bowl recovery.' },
      { title: 'Ocean-View Coworking Verandah', desc: 'Ergonomic sunlit desks with dual-fiber backup.' },
      { title: 'Ayurvedic Sattvic Kitchen', desc: 'Seasonal gut-friendly meals & herbal infusions.' },
    ];
  }
  return [
    { title: 'Sunrise Oceanfront Yoga', desc: 'Daily mobility & breathwork calibrated for remote workers.' },
    { title: 'Acoustic Coworking Studio', desc: '250-300 Mbps dual-fiber desks & quiet call booths.' },
    { title: 'Cold Plunge & Courtyard Suppers', desc: 'Evening nervous-system reset & Thursday long-table dinners.' },
  ];
}

export function DestinationsPage() {
  const prefersReduced = useReducedMotion();
  const { data, loading } = useSiteData();
  const [filter, setFilter] = useState<DestTag>('All Houses');
  const [showMap, setShowMap] = useState(true);
  const [mapMode, setMapMode] = useState<'carto' | 'india'>('carto');

  const destinations = data?.destinations || [];
  const filtered = useMemo(() => {
    if (filter === 'All Houses') return destinations;
    return destinations.filter((d) => {
      const s = d.slug.toLowerCase();
      if (filter === 'Coastal Calm') return s.includes('goa');
      if (filter === 'Mountain Focus') return s.includes('bir');
      if (filter === 'Forest Reset') return s.includes('dharam');
      if (filter === 'Slow Living') return s.includes('varkala');
      return true;
    });
  }, [destinations, filter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold  text-[var(--accent)]">
            Our Houses
          </p>
          <h1 className="font-heading text-4xl font-bold text-ink">
            Coastal and mountain houses built for deep work.
          </h1>
          <p className="text-base text-ink-700 leading-relaxed">
            Every Nomlyi house pairs restored regional architecture with dual-fiber internet, acoustic workrooms, and shared courtyard kitchens.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showMap && (
            <div className="inline-flex items-center rounded-xl bg-cream-deep p-1 border border-line">
              {(
                [
                  { id: 'carto', label: 'Map view (Carto)' },
                  { id: 'india', label: 'Stylized India map' },
                ] as const
              ).map((opt) => {
                const active = mapMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMapMode(opt.id)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active ? 'text-ink' : 'text-ink-700 hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'dest-map-mode-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[var(--surface-raised)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={() => setShowMap((v) => !v)}>
            <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showMap ? 'Hide map' : 'Show map'}</span>
          </Button>
          <Link to="/plan-with-nomi">
            <Button size="sm">Plan with Nomi</Button>
          </Link>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {(['All Houses', 'Coastal Calm', 'Mountain Focus', 'Forest Reset', 'Slow Living'] as DestTag[]).map((tag) => {
          const active = filter === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setFilter(tag)}
              className={`relative rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'text-white'
                  : 'bg-[var(--surface-raised)] border border-line text-ink-700 hover:bg-cream-deep'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={prefersReduced ? undefined : 'dest-page-filter-pill'}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-ink"
                />
              )}
              <span className="relative z-10">{tag}</span>
            </button>
          );
        })}
      </div>

      {showMap && destinations.length > 0 && (
        mapMode === 'carto' ? (
          <Suspense fallback={<Skeleton className="h-[380px] w-full rounded-3xl" />}>
            <LeafletHouseMap destinations={filtered.length > 0 ? filtered : destinations} />
          </Suspense>
        ) : (
          <DestinationMap destinations={filtered.length > 0 ? filtered : destinations} />
        )
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-line bg-[var(--surface-raised)] p-12 text-center space-y-3">
          <h2 className="font-heading text-xl font-bold text-ink">No {filter} house open yet</h2>
          <p className="text-sm text-ink-700">Explore our active coastal and Himalayan coliving houses.</p>
          <Button variant="secondary" onClick={() => setFilter('All Houses')}>
            Show all houses
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filtered.map((dest) => {
            const theme = getHouseTheme(dest.slug);
            const curator = getHouseCuratorGuide(dest.slug);
            const biome = dest.slug.includes('bir')
              ? 'himachal'
              : dest.slug.includes('varkala')
                ? 'kerala'
                : 'goa';
            return (
              <div
                key={dest.id}
                className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-[transform,background-color,border-color,color,opacity] duration-300"
              >
                <Link to={`/destinations/${dest.slug}`} className="aspect-[4/3] overflow-hidden block relative bg-cream-deep">
                  <HousePhotoScrubber
                    images={[dest.heroImage, ...(dest.gallery || [])]}
                    alt={dest.name}
                    biome={biome}
                  />
                  <span
                    className="pointer-events-none absolute top-4 left-3 z-20 rounded-lg px-2.5 py-1 text-[11px] font-heading font-bold tracking-wider uppercase"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    {theme.coords}
                  </span>
                </Link>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-ink-500">
                      <span>{dest.region}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-heading text-palm font-semibold">
                        {dest.wifiMbps} Mbps
                      </span>
                    </div>
                    <h2 className="font-heading text-2xl font-bold text-ink">{dest.name}</h2>
                    <p className="text-sm text-ink-700 leading-relaxed">{dest.tagline}</p>
                    <p className="text-xs text-ink-500 pt-1">
                      Host: {curator.hostName} · {curator.bestFor}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-line flex items-center justify-between">
                    <div>
                      <span className="font-heading text-sm font-bold text-ink tabular-nums">
                        From {formatInr(dest.nightlyFromInr || Math.round(dest.monthlyFromInr / 28))}/night
                      </span>
                      <p className="font-heading text-xs text-ink-500 tabular-nums">
                        {formatInr(dest.monthlyFromInr)}/mo
                      </p>
                    </div>
                    <Link to={`/destinations/${dest.slug}`}>
                      <Button size="sm">Explore house</Button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Wellness Activities Across All Sanctuaries */}
      <section className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-[var(--accent)]">
              Wellness-First Living
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              Daily wellness activities at every house
            </h2>
          </div>
          <Link
            to="/wellness"
            className="text-xs font-heading font-bold text-[var(--accent)] hover:underline"
          >
            Take 60s wellness check →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'Sunrise Yoga & Mobility',
              house: 'Anjuna, Goa',
              to: '/destinations/goa',
              image: '/images/image-12.jpg',
              desc: 'Oceanfront morning movement calibrated for desk workers.',
            },
            {
              title: 'Deodar Ridge Breathwork',
              house: 'Bir, Himachal',
              to: '/destinations/bir',
              image: '/images/image-35.jpg',
              desc: 'Guided CO2-tolerance breathwork & 5 PM digital-sunset walks.',
            },
            {
              title: 'Cliffside Sound Baths',
              house: 'Varkala, Kerala',
              to: '/destinations/varkala',
              image: '/images/image-81.jpg',
              desc: 'Evening Tibetan singing-bowl recovery & Ayurvedic sattvic meals.',
            },
            {
              title: 'Acoustic Deep-Work Studios',
              house: 'All Sanctuaries',
              to: '/wellness',
              image: '/images/image-100.jpg',
              desc: '250-300 Mbps dual-fiber studios paired with screen-free breaks.',
            },
          ].map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group rounded-2xl border border-line bg-[var(--bg)] overflow-hidden flex flex-col justify-between hover:border-[var(--accent)]/40 transition-colors"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-cream-deep">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-[11px] font-heading font-semibold text-[var(--accent)]">
                    {item.house}
                  </p>
                  <h3 className="font-heading text-base font-bold text-ink">{item.title}</h3>
                  <p className="text-xs text-ink-700 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const prefersReduced = useReducedMotion();
  const { data, loading } = useSiteData();
  const { openBooking, openCowork, openRsvp } = useDrawers();

  const [galleryCategory, setGalleryCategory] = useState<GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [selectedHeatRoomId, setSelectedHeatRoomId] = useState<string | undefined>(undefined);
  const touchStartX = useRef<number | null>(null);

  const dest = data?.destinations.find((d) => d.slug === slug);
  const theme = getHouseTheme(dest?.slug);
  const curator = getHouseCuratorGuide(dest?.slug);

  const rooms = useMemo(
    () => (dest ? (data?.roomTypes || []).filter((r) => r.destinationId === dest.id) : []),
    [data?.roomTypes, dest]
  );
  const cowork = useMemo(
    () => (dest ? (data?.coworkSpaces || []).filter((c) => c.destinationId === dest.id) : []),
    [data?.coworkSpaces, dest]
  );
  const events = useMemo(
    () => (dest ? (data?.events || []).filter((e) => e.destinationId === dest.id) : []),
    [data?.events, dest]
  );

  const galleryEntries = useMemo<GalleryEntry[]>(() => {
    if (!dest) return [];
    const seen = new Set<string>();
    const items: GalleryEntry[] = [];
    const pushItem = (
      src: string | undefined,
      category: GalleryEntry['category'],
      caption: string
    ) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      items.push({ src, category, caption });
    };

    pushItem(dest.heroImage, 'Surroundings', `${dest.name} — Courtyard & compound`);
    (dest.gallery || []).forEach((img, idx) => {
      const cat: GalleryEntry['category'] =
        idx % 3 === 0 ? 'Rooms' : idx % 3 === 1 ? 'Workspace' : 'Surroundings';
      pushItem(img, cat, `${dest.name} — ${cat} view`);
    });
    rooms.forEach((r) => pushItem(r.image, 'Rooms', `${r.name} (${r.category})`));
    cowork.forEach((c) => pushItem(c.image, 'Workspace', `${c.name} — ${c.deskType}`));
    events.forEach((e) => pushItem(e.image, 'Community', `${e.title} — ${e.category}`));

    return items;
  }, [dest, rooms, cowork, events]);

  const filteredGallery = useMemo(() => {
    if (galleryCategory === 'All') return galleryEntries;
    return galleryEntries.filter((g) => g.category === galleryCategory);
  }, [galleryEntries, galleryCategory]);

  useEffect(() => {
    if (lightboxIdx === null || filteredGallery.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setZoomed(false);
      }
      if (e.key === 'ArrowRight') {
        setZoomed(false);
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % filteredGallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setZoomed(false);
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + filteredGallery.length) % filteredGallery.length));
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, filteredGallery.length]);

  function handleTouchStart(e: TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: TouchEvent) {
    if (touchStartX.current === null || filteredGallery.length <= 1) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    setZoomed(false);
    if (delta < 0) {
      setLightboxIdx((i) => (i === null ? 0 : (i + 1) % filteredGallery.length));
    } else {
      setLightboxIdx((i) => (i === null ? 0 : (i - 1 + filteredGallery.length) % filteredGallery.length));
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!dest) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-heading text-3xl font-bold text-ink">Destination not found</h1>
        <p className="text-sm text-ink-700">This house may have moved or is currently seasonal.</p>
        <Link to="/destinations">
          <Button variant="secondary">Back to destinations</Button>
        </Link>
      </div>
    );
  }

  return (
    <div
      style={
        {
          '--accent': theme.accent,
          '--accent-2': theme.accent2,
        } as CSSProperties
      }
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-14"
    >
      <div className="space-y-5">
        <Link
          to="/destinations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 hover:text-[var(--accent)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All destinations</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Hero & Preview Strip */}
          <div className="lg:col-span-7 space-y-3">
            <button
              type="button"
              onClick={() => {
                setGalleryCategory('All');
                setLightboxIdx(0);
              }}
              data-cursor="View"
              className="group relative w-full rounded-3xl overflow-hidden border border-line aspect-[16/10] block cursor-pointer"
            >
              <Picture
                src={dest.heroImage}
                alt={dest.name}
                caption={dest.name}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-ink/85 text-white px-3.5 py-1.5 text-xs font-semibold">
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open gallery ({galleryEntries.length})</span>
              </span>
            </button>
            {galleryEntries.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {galleryEntries.slice(0, 3).map((item, i) => (
                  <button
                    key={item.src + i}
                    type="button"
                    onClick={() => {
                      setGalleryCategory('All');
                      setLightboxIdx(i);
                    }}
                    className="aspect-[16/9] rounded-2xl overflow-hidden border border-line cursor-pointer hover:opacity-90"
                  >
                    <Picture
                      src={item.src}
                      alt={item.caption}
                      caption={item.category}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-line bg-[var(--surface-raised)] p-5 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>{dest.region}</span>
                    <span aria-hidden="true">·</span>
                    <Wifi className="w-3.5 h-3.5 text-palm" aria-hidden="true" />
                    <span className="tabular-nums font-heading font-semibold text-ink">
                      {dest.wifiMbps} Mbps dual fiber
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] px-2.5 py-0.5 text-[11px] font-heading font-semibold">
                      {dest.slug.includes('varkala')
                        ? 'Slow Living · Sound Baths'
                        : dest.slug.includes('bir')
                        ? 'Mountain Focus · Breathwork'
                        : dest.slug.includes('dharam')
                        ? 'Forest Reset · Digital Sunset'
                        : 'Coastal Calm · Yoga'}
                    </span>
                  </div>
                  <p className="font-heading text-xs font-semibold tracking-wider text-ink-500 uppercase">
                    {theme.coords}
                  </p>
                </div>
                <Stamp
                  title={theme.stampTitle}
                  subtitle={theme.coords}
                  color={theme.accent2}
                  className="nomlyi-stamp-drop w-16 h-16 sm:w-20 sm:h-20 shrink-0"
                />
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink">{dest.name}</h1>
              <p className="text-sm text-ink-700 leading-relaxed">{dest.summary}</p>
              <p className="text-xs text-ink-500 pt-1">{dest.climateNote}</p>
            </div>

            <ul className="space-y-2 border-t border-line pt-4">
              {dest.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-xs text-ink">
                  <Check className="w-4 h-4 text-palm shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-ink-500">Monthly stays from</p>
                <p className="font-heading text-lg font-bold text-ink tabular-nums">
                  {formatInr(dest.monthlyFromInr)}/mo
                </p>
              </div>
              <Button onClick={() => openBooking({ destinationId: dest.id })}>
                Request stay
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* House-Specific Wellness & Coworking Activities */}
      <section className="rounded-3xl border border-line bg-[var(--surface-raised)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-heading font-semibold uppercase tracking-wider text-coral">
              Daily House Rhythm
            </p>
            <h2 className="font-heading text-2xl font-bold text-ink">
              Wellness &amp; coworking activities at {dest.name}
            </h2>
          </div>
          <Link
            to="/wellness"
            className="text-xs font-heading font-bold text-plum hover:text-coral hover:underline"
          >
            Run 60s wellness check →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {getHouseWellnessActivities(dest.slug).map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-[var(--bg)] p-5 space-y-1.5">
              <h3 className="font-heading text-base font-bold text-ink">{item.title}</h3>
              <p className="text-sm text-ink-700 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Community Curator Note & Walkable Neighborhood Immersion */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold  text-[var(--accent)]">
                House Curator Note
              </p>
              <h2 className="font-heading text-xl font-bold text-ink mt-1">
                {curator.hostName}
              </h2>
              <p className="text-xs text-ink-500">{curator.hostRole}</p>
            </div>
          </div>
          <p className="text-sm text-ink-700 leading-relaxed">“{curator.hostNote}”</p>
          <div className="pt-3 border-t border-line space-y-1 text-xs">
            <p className="text-ink-500">
              <span className="font-semibold text-ink">Best suited for:</span> {curator.bestFor}
            </p>
            <p className="text-palm font-semibold tabular-nums">{curator.acousticSpec}</p>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4">
          <div>
            <p className="text-xs font-semibold  text-[var(--accent)]">
              Local Immersion Guide
            </p>
            <h2 className="font-heading text-xl font-bold text-ink mt-1">
              Walkable radius & transit times
            </h2>
          </div>
          <div className="divide-y divide-line">
            {curator.walkablePlaces.map((item) => (
              <div key={item.place} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="text-ink font-medium">{item.place}</span>
                <span className="font-heading text-xs font-semibold text-[var(--accent)] tabular-nums whitespace-nowrap">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Loghuts by Nomlyi Rate Card & Comforts (Dharamkot, Dharamshala) */}
      {dest.slug === 'dharamkot-dharamshala' && (
        <LoghutsRateCardSection
          onBookRoom={(roomTypeId) => openBooking({ destinationId: dest.id, roomTypeId })}
        />
      )}

      {/* Categorized Masonry Photo Gallery */}
      {galleryEntries.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold  text-[var(--accent)]">
                House Lookbook
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mt-1">
                Inside {dest.name}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Rooms', 'Workspace', 'Community', 'Surroundings'] as GalleryCategory[]).map(
                (cat) => {
                  const active = galleryCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGalleryCategory(cat)}
                      className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'bg-[var(--surface-raised)] border border-line text-ink-700 hover:bg-cream-deep'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : 'dest-gallery-cat-pill'}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-ink"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.src + item.category}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx(idx);
                }}
                data-cursor="View"
                className={`group relative rounded-2xl overflow-hidden border border-line bg-cream-deep text-left cursor-pointer ${
                  idx === 0 && filteredGallery.length > 2 ? 'sm:col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                }`}
              >
                <Picture
                  src={item.src}
                  alt={item.caption}
                  caption={item.caption}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent text-white flex items-center justify-between gap-2">
                  <span className="text-xs font-medium truncate">{item.caption}</span>
                  <span className="rounded-md bg-[var(--surface-raised)]/90 text-ink px-2 py-0.5 text-[10px] font-heading font-bold  shrink-0">
                    {item.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Rooms at this house */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              Rooms in {dest.name}
            </h2>
            <p className="text-sm text-ink-700 mt-1">
              Every stay includes 24/7 coworking studio access and weekly housekeeping.
            </p>
          </div>
          <Link
            to={`/colive?destination=${dest.slug}`}
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Compare all rooms
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="group rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-[transform,background-color,border-color,color,opacity] duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden bg-cream-deep relative">
                <Picture
                  src={room.image}
                  alt={room.name}
                  caption={room.name}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
                <span className="absolute top-3 left-3 rounded-lg bg-marigold text-ink px-2.5 py-1 text-[11px] font-heading font-bold">
                  {room.inventory <= 2 ? `Only ${room.inventory} left` : `${room.inventory} suites`}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-ink-500">
                    {room.category} · Min {room.minNights} nights
                  </p>
                  <h3 className="font-heading text-xl font-bold text-ink">{room.name}</h3>
                  <p className="text-xs text-ink-700 leading-relaxed">{room.description}</p>
                </div>
                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <div>
                    <p className="font-heading text-sm font-bold text-ink tabular-nums">
                      {formatInr(room.nightlyRateInr)}/night
                    </p>
                    <p className="font-heading text-xs text-ink-500 tabular-nums">
                      {formatInr(room.monthlyRateInr)}/mo
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => openBooking({ destinationId: dest.id, roomTypeId: room.id })}
                  >
                    Request
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Monthly Availability Heatmap */}
      {rooms.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink">
                House Occupancy Heatmap
              </h2>
              <p className="text-sm text-ink-700">
                Inspect open windows and blocked seasonal maintenance dates by suite type.
              </p>
            </div>
            {rooms.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {rooms.map((r) => {
                  const active = (selectedHeatRoomId || rooms[0].id) === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedHeatRoomId(r.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        active ? 'bg-ink text-white' : 'bg-[var(--surface-raised)] border border-line text-ink-700'
                      }`}
                    >
                      {r.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <AvailabilityHeatCalendar
            rooms={rooms}
            selectedRoomId={selectedHeatRoomId || rooms[0]?.id}
          />
        </section>
      )}

      {/* Cowork + Events */}
      {(cowork.length > 0 || events.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-line">
          {cowork.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-ink">Workspace here</h2>
              {cowork.map((c) => (
                <div key={c.id} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-3">
                  <p className="text-xs text-ink-500">
                    {c.deskType} · {c.seatsAvailable} seats
                  </p>
                  <h3 className="font-heading text-xl font-bold text-ink">{c.name}</h3>
                  <p className="text-sm text-ink-700">{c.summary}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-heading text-xs text-ink font-semibold tabular-nums">
                      {formatInr(c.dayPassInr)}/day · {formatInr(c.monthlyDeskInr)}/mo
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openCowork({ destinationId: dest.id, deskType: c.deskType })}
                    >
                      Book desk
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {events.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-ink">Upcoming house events</h2>
              {events.map((evt) => (
                <div key={evt.id} className="rounded-2xl border border-line bg-[var(--surface-raised)] p-5 space-y-3">
                  <p className="text-xs text-ink-500">
                    {evt.category} · {formatReadableDate(evt.dateIso)} · {evt.timeLabel}
                  </p>
                  <h3 className="font-heading text-xl font-bold text-ink">{evt.title}</h3>
                  <p className="text-sm text-ink-700">{evt.description}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-ink-500 tabular-nums">
                      {evt.rsvpCount}/{evt.capacity} spots claimed
                    </span>
                    <Button size="sm" variant="secondary" onClick={() => openRsvp(evt)}>
                      {evt.rsvpCount >= evt.capacity ? 'Join waitlist' : 'RSVP'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Enhanced Lightbox Modal with Animated Transitions, Zoom, Thumbnails & Touch Swipe */}
      <AnimatePresence>
        {lightboxIdx !== null && filteredGallery[lightboxIdx] && (
          <motion.div
            key="lightbox-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Destination photo gallery"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
                className="p-2.5 rounded-full bg-[var(--surface-raised)]/15 text-white hover:bg-[var(--surface-raised)]/25 cursor-pointer transition-colors"
              >
                {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxIdx(null);
                  setZoomed(false);
                }}
                aria-label="Close gallery"
                className="p-2.5 rounded-full bg-[var(--surface-raised)]/15 text-white hover:bg-[var(--surface-raised)]/25 cursor-pointer transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {filteredGallery.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx(
                    (lightboxIdx - 1 + filteredGallery.length) % filteredGallery.length
                  );
                }}
                aria-label="Previous photo"
                className="absolute left-4 z-20 p-3 rounded-full bg-[var(--surface-raised)]/15 text-white hover:bg-[var(--surface-raised)]/25 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="max-w-4xl w-full max-h-[90vh] flex flex-col items-center gap-3 overflow-hidden">
              <div
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[68vh] w-full flex items-center justify-center overflow-auto rounded-2xl cursor-zoom-in transition-transform duration-300 ${
                  zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={filteredGallery[lightboxIdx].src}
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0, scale: 0.985 }}
                    transition={{ duration: prefersReduced ? 0 : 0.24, ease: 'easeOut' }}
                    className="flex items-center justify-center"
                  >
                    <Picture
                      src={filteredGallery[lightboxIdx].src}
                      alt={filteredGallery[lightboxIdx].caption}
                      caption={filteredGallery[lightboxIdx].caption}
                      className="max-h-[66vh] w-auto rounded-2xl object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-white/90 font-heading tabular-nums">
                <span className="rounded-md bg-[var(--surface-raised)]/15 px-2 py-0.5 text-[11px] ">
                  {filteredGallery[lightboxIdx].category}
                </span>
                <span>
                  {lightboxIdx + 1} / {filteredGallery.length} · {filteredGallery[lightboxIdx].caption}
                </span>
              </div>

              {filteredGallery.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1 px-2">
                  {filteredGallery.map((entry, idx) => {
                    const active = idx === lightboxIdx;
                    return (
                      <button
                        key={entry.src + idx}
                        type="button"
                        onClick={() => {
                          setZoomed(false);
                          setLightboxIdx(idx);
                        }}
                        aria-label={`View photo ${idx + 1}: ${entry.caption}`}
                        aria-current={active ? 'true' : undefined}
                        className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 transition-[transform,background-color,border-color,color,opacity] cursor-pointer ${
                          active
                            ? 'ring-2 ring-marigold opacity-100 scale-105'
                            : 'opacity-55 hover:opacity-85'
                        }`}
                      >
                        <Picture
                          src={entry.src}
                          alt={entry.caption}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {filteredGallery.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxIdx((lightboxIdx + 1) % filteredGallery.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 z-20 p-3 rounded-full bg-[var(--surface-raised)]/15 text-white hover:bg-[var(--surface-raised)]/25 cursor-pointer transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

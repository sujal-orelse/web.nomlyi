import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Arch, Blob, Sun } from '@/graphics';
import { Picture } from '@/components/ui/Picture';
import { useSiteData } from '@/hooks/useSiteData';
import { useLanguage } from '@/i18n/translations';

interface HeroScene {
  id: string;
  num: string;
  label: string;
  subtitle: string;
  src: string;
  biome: 'goa' | 'himachal' | 'kerala' | 'community';
}

const HERO_SCENES: HeroScene[] = [
  {
    id: 'goa',
    num: '01',
    label: 'Goa Courtyard',
    subtitle: 'Anjuna palms & sunlit pool terrace',
    src: '/media/hero/goa-courtyard.jpg',
    biome: 'goa',
  },
  {
    id: 'bir',
    num: '02',
    label: 'Bir Forest Domes',
    subtitle: 'Snow-dusted deodar pines & glowing geodesic domes',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06__1__eb828dbe.jpeg',
    biome: 'himachal',
  },
  {
    id: 'varkala',
    num: '03',
    label: 'Varkala Cliff',
    subtitle: 'South Cliff laterite ocean overlook',
    src: '/media/kerala/cliff.jpg',
    biome: 'kerala',
  },
  {
    id: 'bir-night',
    num: '04',
    label: 'Starlit Pine Domes',
    subtitle: 'Heated forest suites under tall Himalayan cedars',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_19.15.06__2__ec7e9a4d.jpeg',
    biome: 'himachal',
  },
  {
    id: 'community',
    num: '05',
    label: 'Shared Table',
    subtitle: 'Thursday suppers & builder demos',
    src: '/media/community/dinner-long-table.jpg',
    biome: 'community',
  },
];

const SLIDE_INTERVAL_MS = 6500;

export function HeroVideo() {
  const prefersReduced = useReducedMotion();
  const { data } = useSiteData();
  const { t } = useLanguage();

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const available = data?.availableMedia || [];
  const hasDesktopWebm = available.includes('/media/hero/hero.webm');
  const hasDesktopMp4 = available.includes('/media/hero/hero.mp4');
  const hasMobileMp4 = available.includes('/media/hero/hero-mobile.mp4');
  const hasPoster = available.includes('/media/hero/poster.jpg');
  const hasVideo = hasDesktopWebm || hasDesktopMp4 || hasMobileMp4;

  const activeScenes = useMemo(() => {
    const present = HERO_SCENES.filter((s) => available.includes(s.src));
    return present.length > 0 ? present : [HERO_SCENES[0]];
  }, [available]);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [paused, setPaused] = useState(Boolean(prefersReduced));
  const [isMobile, setIsMobile] = useState(false);

  const currentScene = activeScenes[sceneIdx % activeScenes.length] || HERO_SCENES[0];

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (prefersReduced) {
      setPaused(true);
      videoRef.current?.pause();
    }
  }, [prefersReduced]);

  // Auto-advance photo showcase unless paused or reduced motion or video active
  useEffect(() => {
    if (paused || prefersReduced || activeScenes.length <= 1 || videoReady) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % activeScenes.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, prefersReduced, activeScenes.length, videoReady, sceneIdx]);

  // Pause video when off-screen or browser tab is hidden
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || !videoRef.current || !hasVideo || prefersReduced) return;

    const handleVisibility = () => {
      if (!videoRef.current) return;
      if (document.hidden) videoRef.current.pause();
      else if (!paused) videoRef.current.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!videoRef.current) return;
        if (entry.isIntersecting && !paused && !document.hidden) {
          videoRef.current.play().catch(() => {});
        } else {
          videoRef.current.pause();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hasVideo, paused, prefersReduced]);

  function toggleMotion() {
    const next = !paused;
    setPaused(next);
    if (videoRef.current && hasVideo) {
      if (next) videoRef.current.pause();
      else videoRef.current.play().catch(() => {});
    }
  }

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[480px] sm:min-h-[580px] h-[74svh] sm:h-[85svh] max-h-[860px] w-full overflow-hidden bg-cream"
    >
      <div className="hero-shrink-card relative w-full h-full overflow-hidden flex items-end bg-indigo-night">
        {/* Tropical Modernist architectural gradient fallback */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#1B1F4B] via-[#0F2A2E] to-[#0B7A55]/90"
        />

        {/* Real 4-scene photography crossfade + gentle Ken Burns zoom drift */}
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={currentScene.id}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.75, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full overflow-hidden"
          >
            <div
              className={`w-full h-full ${
                !prefersReduced ? 'kora-kenburns' : ''
              } ${paused ? 'kora-kenburns-paused' : ''}`}
            >
              <Picture
                src={currentScene.src}
                alt={`${currentScene.label} — ${currentScene.subtitle}`}
                eager
                biome={currentScene.biome}
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Optional looping video activates automatically when files exist in /client/public/media/hero/ */}
        {hasVideo && (
          <video
            ref={videoRef}
            autoPlay={!prefersReduced}
            muted
            loop
            playsInline
            poster={hasPoster ? '/media/hero/poster.jpg' : '/media/hero/goa-courtyard.jpg'}
            onCanPlay={() => setVideoReady(true)}
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              videoReady && sceneIdx % activeScenes.length === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {isMobile && hasMobileMp4 ? (
              <source src="/media/hero/hero-mobile.mp4" type="video/mp4" />
            ) : (
              <>
                {hasDesktopWebm && <source src="/media/hero/hero.webm" type="video/webm" />}
                {hasDesktopMp4 && <source src="/media/hero/hero.mp4" type="video/mp4" />}
              </>
            )}
          </video>
        )}

        {/* Restrained Burle-Marx inspired geometric graphics framing real photography */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity ${
            paused ? 'opacity-35' : 'opacity-50'
          }`}
        >
          <Blob
            variant="papaya"
            className={`absolute -right-28 -top-24 w-[420px] h-[420px] opacity-55 ${
              !paused && !prefersReduced ? 'animate-float-slow' : ''
            }`}
          />
          <Blob
            variant="lagoon"
            className={`hidden md:block absolute right-10 bottom-8 w-[300px] h-[280px] opacity-45 ${
              !paused && !prefersReduced ? 'animate-float-slow-alt' : ''
            }`}
          />
          <div className="hidden lg:flex items-center justify-center absolute right-12 top-20 w-56 h-72 opacity-75">
            <Arch stroke="#FFB400" className="w-full h-full" />
            <Sun
              color="#FF5A1F"
              raysColor="#FFB400"
              className="absolute bottom-12 w-20 h-20"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/40 to-ink/25"
        />

        {/* Hero Editorial Headline + Interactive 4-Scene Switcher */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-12 sm:pb-16 md:pb-24 flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8">
          <div className="max-w-3xl space-y-4 sm:space-y-5 text-white">
            {/* Crisp architectural location label */}
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-lg bg-ink/85 border border-white/20 px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-heading font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-marigold shadow-md">
              <span>{t.hero.eyebrow}</span>
              <span className="hidden sm:inline text-white/40" aria-hidden="true">|</span>
              <span className="hidden sm:inline text-white/90 font-medium tracking-wider tabular-nums">
                {currentScene.label} · {currentScene.subtitle}
              </span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl lg:text-[64px] font-bold leading-[1.06] tracking-tight">
              {[t.hero.headlineLine1, t.hero.headlineLine2].map((line, lineIdx) => (
                <motion.span
                  key={line}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prefersReduced ? 0 : lineIdx * 0.12, duration: 0.45 }}
                  className="block"
                >
                  {line}
                </motion.span>
              ))}
            </h1>

            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {t.hero.subline}
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0 max-w-full">
            {activeScenes.length > 1 && (
              <div
                role="group"
                aria-label="Hero showcase scenes"
                className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/20 bg-ink/75 backdrop-blur-md p-1.5 max-w-full"
              >
                {activeScenes.map((scene, idx) => {
                  const active = idx === sceneIdx % activeScenes.length;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setSceneIdx(idx)}
                      aria-pressed={active}
                      className={`relative overflow-hidden rounded-xl min-h-[38px] px-2.5 sm:px-3 py-1.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-ink shadow-xs'
                          : 'text-white/85 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-[11px] font-heading font-bold whitespace-nowrap tabular-nums">
                        <span className={active ? 'text-papaya-700' : 'text-marigold'}>
                          {scene.num}
                        </span>
                        <span className="hidden sm:inline">{scene.label}</span>
                      </span>
                      {active && !paused && !prefersReduced && (
                        <motion.span
                          key={`bar-${scene.id}-${sceneIdx}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }}
                          style={{ transformOrigin: 'left center' }}
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-papaya"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={paused}
              aria-label={paused ? t.hero.playMotion : t.hero.pauseMotion}
              className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-white/25 bg-ink/75 backdrop-blur-md px-4 py-2 text-xs font-semibold text-white hover:bg-ink transition-colors cursor-pointer"
            >
              {paused ? (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.hero.playMotion}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.hero.pauseMotion}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

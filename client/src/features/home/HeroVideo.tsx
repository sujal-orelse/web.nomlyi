import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function HeroVideo() {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const node = sectionRef.current;
    const video = videoRef.current;
    if (!node || !video) return;

    if (prefersReduced) {
      video.pause();
      return;
    }

    const handleVisibility = () => {
      if (!videoRef.current) return;
      if (document.hidden) videoRef.current.pause();
      else videoRef.current.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!videoRef.current) return;
        if (entry.isIntersecting && !document.hidden) {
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
  }, [prefersReduced]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[540px] sm:min-h-[620px] h-[80svh] sm:h-[85svh] max-h-[840px] w-full overflow-hidden bg-cream"
    >
      <div className="hero-shrink-card relative w-full h-full overflow-hidden flex items-center justify-center bg-[#141A18]">
        {/* Full-bleed background video */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/video-1.mp4" type="video/mp4" />
        </video>

        {/* Light architectural scrim so hero video stays crisp while keeping text legible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/45"
        />

        {/* Centered Editorial Content */}
        <div className="relative z-10 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, transform: 'translateY(16px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: prefersReduced ? 0 : 0.5, ease: EASE_OUT }}
            className="space-y-5 text-white flex flex-col items-center drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]"
          >
            <p className="text-sm font-medium text-white/95">
              INTENTIONAL LIVING · STAYS · WELLNESS
            </p>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[64px] font-semibold leading-[1.06] tracking-tight text-white max-w-3xl">
              Find your rhythm. Feel like yourself again.
            </h1>

            <p className="text-base sm:text-lg text-white/95 leading-relaxed max-w-2xl">
              Intentional stays, daily rhythms, and restorative programs designed around how you want to feel - not just where you want to sleep.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/wellness#wellness-check"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] px-7 py-3 text-sm font-heading font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97]"
              >
                <Sparkles className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Take the 60-Second Wellness Check-in</span>
              </Link>
              <Link
                to="/destinations"
                className="inline-flex items-center justify-center rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/30 text-white px-6 py-3 text-sm font-heading font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97]"
              >
                Explore our houses
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

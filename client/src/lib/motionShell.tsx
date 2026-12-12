import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function MotionShell() {
  const { pathname } = useLocation();
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);

  // Lenis + GSAP ScrollTrigger sync + route-based animation choreography
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      window.scrollTo({ top: 0 });
      return;
    }

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    lenis.scrollTo(0, { immediate: true });

    const mm = gsap.matchMedia();

    // Small delay allows route DOM nodes to finish mounting
    const timer = window.setTimeout(() => {
      // 1. Desktop-only Hero scroll-shrink card & Day-at-Kora sky scroll arc
      mm.add('(min-width: 1024px)', () => {
        const heroCard = document.querySelector('.hero-shrink-card');
        if (heroCard) {
          gsap.fromTo(
            heroCard,
            { borderRadius: '0px', scale: 1 },
            {
              borderRadius: '32px',
              scale: 0.96,
              ease: 'none',
              scrollTrigger: {
                trigger: heroCard,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        const dayBand = document.querySelector('.day-kora-band');
        const sunEl = document.querySelector('.day-sun-arc');
        if (dayBand) {
          gsap.fromTo(
            dayBand,
            { backgroundColor: '#FFF9EF', color: '#0F2A2E' },
            {
              backgroundColor: '#FFEBCB',
              ease: 'none',
              scrollTrigger: {
                trigger: dayBand,
                start: 'top 75%',
                end: 'bottom 30%',
                scrub: true,
              },
            }
          );
        }
        if (sunEl) {
          gsap.fromTo(
            sunEl,
            { y: 18, rotation: -12 },
            {
              y: -14,
              rotation: 24,
              ease: 'none',
              scrollTrigger: {
                trigger: dayBand || sunEl,
                start: 'top 80%',
                end: 'bottom 20%',
                scrub: true,
              },
            }
          );
        }
      });

      // 2. Mission statement word opacity scrub (all screens)
      const missionWords = gsap.utils.toArray<HTMLElement>('.mission-word');
      if (missionWords.length > 0) {
        gsap.fromTo(
          missionWords,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: 'none',
            scrollTrigger: {
              trigger: '.mission-scrub-wrap',
              start: 'top 82%',
              end: 'bottom 52%',
              scrub: true,
            },
          }
        );
      }

      // 3. RouteLine dash draw
      const routePath = document.querySelector('.kora-route-path');
      if (routePath) {
        gsap.fromTo(
          routePath,
          { strokeDashoffset: 120 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: routePath,
              start: 'top 85%',
              end: 'bottom 45%',
              scrub: true,
            },
          }
        );
      }

      // 4. Stamp scale-in drop
      const stampEl = document.querySelector('.kora-stamp-drop');
      if (stampEl) {
        gsap.fromTo(
          stampEl,
          { scale: 1.5, opacity: 0, rotation: -18 },
          {
            scale: 1,
            opacity: 1,
            rotation: -8,
            duration: 0.55,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: stampEl,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      ScrollTrigger.refresh();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      mm.revert();
      ScrollTrigger.getAll().forEach((st) => st.kill());
      gsap.ticker.remove(rafTick);
      lenis.destroy();
    };
  }, [pathname]);

  // Custom desktop cursor follower (12px dot -> 72px pill on [data-cursor])
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    const el = cursorRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      setCursorVisible(true);
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      const label = target?.getAttribute('data-cursor') || null;
      setCursorLabel(label);
    };

    const onLeave = () => {
      setCursorVisible(false);
      setCursorLabel(null);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 hidden lg:flex items-center justify-center rounded-full transition-[width,height,background-color,opacity] duration-150 -translate-x-1/2 -translate-y-1/2 ${
        !cursorVisible ? 'opacity-0' : 'opacity-100'
      } ${
        cursorLabel
          ? 'w-[72px] h-[72px] bg-papaya text-ink shadow-xl font-heading text-xs font-bold tracking-wide'
          : 'w-3 h-3 bg-papaya/85 border border-ink/30'
      }`}
    >
      {cursorLabel}
    </div>
  );
}

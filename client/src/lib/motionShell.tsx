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

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      window.scrollTo({ top: 0 });
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.3,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    lenis.scrollTo(0, { immediate: true });

    const mm = gsap.matchMedia();

    const timer = window.setTimeout(() => {
      mm.add('(min-width: 1024px)', () => {
        const heroCard = document.querySelector('.hero-shrink-card');
        if (heroCard) {
          gsap.fromTo(
            heroCard,
            { borderRadius: '0px', scale: 1 },
            {
              borderRadius: '28px',
              scale: 0.97,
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

        const sunEl = document.querySelector('.day-sun-arc');
        if (sunEl) {
          gsap.fromTo(
            sunEl,
            { y: 14, rotation: -10 },
            {
              y: -12,
              rotation: 20,
              ease: 'none',
              scrollTrigger: {
                trigger: '.day-nomlyi-band',
                start: 'top 80%',
                end: 'bottom 20%',
                scrub: true,
              },
            }
          );
        }
      });

      const routePath = document.querySelector('.nomlyi-route-path');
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

  // Pointer-gated pill cursor only on elements explicitly tagged with [data-cursor]
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    const el = cursorRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      const label = target?.getAttribute('data-cursor') || null;
      setCursorLabel(label);
    };

    const onLeave = () => {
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
      className={`pointer-events-none fixed top-0 left-0 z-50 hidden lg:flex items-center justify-center rounded-full px-3.5 py-1.5 bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-elevated)] font-heading text-xs font-medium -translate-x-1/2 -translate-y-1/2 transition-[opacity,transform] duration-150 ease-[var(--ease-out)] ${
        cursorLabel ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
      }`}
    >
      {cursorLabel}
    </div>
  );
}

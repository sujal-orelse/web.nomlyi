import { useMemo, useState, type MouseEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Picture, type PictureProps } from '@/components/ui/Picture';

export interface HousePhotoScrubberProps {
  images: string[];
  alt: string;
  biome?: PictureProps['biome'];
  captions?: string[];
  className?: string;
}

export function HousePhotoScrubber({
  images,
  alt,
  biome,
  captions = [],
  className = '',
}: HousePhotoScrubberProps) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  const slides = useMemo(() => {
    const unique: string[] = [];
    for (const src of images) {
      const clean = src?.trim();
      if (clean && !unique.includes(clean)) {
        unique.push(clean);
      }
      if (unique.length >= 4) break;
    }
    return unique;
  }, [images]);

  const safeIdx = slides.length > 0 ? Math.min(activeIdx, slides.length - 1) : 0;
  const currentSrc = slides[safeIdx] || '';
  const currentCaption = captions[safeIdx] || alt;

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (slides.length <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
    const nextIdx = Math.floor(ratio * slides.length);
    if (nextIdx !== safeIdx) {
      setActiveIdx(nextIdx);
    }
  }

  function stepSlide(delta: -1 | 1, e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (slides.length <= 1) return;
    setActiveIdx((prev) => (prev + delta + slides.length) % slides.length);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setActiveIdx(0)}
      className={`relative w-full h-full overflow-hidden ${className}`}
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={currentSrc || 'placeholder'}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.26, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full"
        >
          <Picture
            src={currentSrc}
            alt={currentCaption}
            caption={currentCaption}
            biome={biome}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 && (
        <>
          {/* Prev / Next micro-controls on hover/focus without triggering enclosing Link */}
          <button
            type="button"
            onClick={(e) => stepSlide(-1, e)}
            aria-label={`Previous photo of ${alt}`}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-ink/75 text-white border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-ink cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => stepSlide(1, e)}
            aria-label={`Next photo of ${alt}`}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-ink/75 text-white border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-ink cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Multi-photo segment indicator bar centered at top so curved arch masks never clip */}
          <div
            aria-hidden="true"
            className="absolute top-3 left-1/2 -translate-x-1/2 w-24 z-20 flex items-center gap-1 opacity-75 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
          >
            {slides.map((s, i) => (
              <span
                key={s + i}
                className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                  i === safeIdx ? 'bg-[var(--surface-raised)] shadow-xs' : 'bg-[var(--surface-raised)]/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

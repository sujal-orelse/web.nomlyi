import { useState, type ImgHTMLAttributes } from 'react';
import { useSiteData } from '@/hooks/useSiteData';
import { PatternFan, Arch, Sun, Palm, Leaf } from '@/graphics';

export interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string;
  alt: string;
  caption?: string;
  biome?: 'goa' | 'himachal' | 'kerala' | 'work' | 'community';
  eager?: boolean;
}

const BIOME_PALETTES = {
  goa: {
    bg: 'from-[#FFEBCB] via-[#FF5A1F]/25 to-[#D81B60]/20',
    stroke: '#FF5A1F',
    badge: 'Anjuna · North Goa',
  },
  himachal: {
    bg: 'from-[#E5F7F6] via-[#00A6A6]/25 to-[#161615]/20',
    stroke: '#00A6A6',
    badge: 'Bir · Kangra Valley',
  },
  kerala: {
    bg: 'from-[#E8F5EF] via-[#0B7A55]/20 to-[#FFB400]/25',
    stroke: '#0B7A55',
    badge: 'Varkala · South Cliff',
  },
  work: {
    bg: 'from-[#FFF9EF] via-[#00A6A6]/20 to-[#FFB400]/20',
    stroke: '#161615',
    badge: 'Nomlyi Acoustic Studio',
  },
  community: {
    bg: 'from-[#FFEBCB] via-[#FFB400]/30 to-[#D81B60]/18',
    stroke: '#D81B60',
    badge: 'Nomlyi Community',
  },
} as const;

function inferBiome(src?: string): keyof typeof BIOME_PALETTES {
  if (!src) return 'goa';
  if (src.includes('himachal')) return 'himachal';
  if (src.includes('kerala')) return 'kerala';
  if (src.includes('work')) return 'work';
  if (src.includes('community')) return 'community';
  return 'goa';
}

export function Picture({
  src,
  alt,
  caption,
  biome,
  eager = false,
  className = '',
  ...props
}: PictureProps) {
  const { data } = useSiteData();
  const [errored, setErrored] = useState(false);

  const available = data?.availableMedia || [];
  const normalizedSrc = src?.trim() || '';
  const baseUrl = import.meta.env.BASE_URL || '/';
  const resolvedSrc =
    normalizedSrc.startsWith('/') && baseUrl !== '/'
      ? `${baseUrl.replace(/\/$/, '')}${normalizedSrc}`
      : normalizedSrc;
  const isKnownStaticAsset =
    normalizedSrc.startsWith('/images/') ||
    normalizedSrc.startsWith('/media/') ||
    normalizedSrc.startsWith('/assets/');
  const isAvailableOnDisk = Boolean(
    normalizedSrc && (available.includes(normalizedSrc) || isKnownStaticAsset) && !errored
  );

  if (isAvailableOnDisk) {
    return (
      <picture className="block w-full h-full">
        <img
          src={resolvedSrc}
          alt={alt}
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
          className={className}
          {...props}
        />
      </picture>
    );
  }

  const activeBiome = biome || inferBiome(normalizedSrc);
  const style = BIOME_PALETTES[activeBiome];

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br ${style.bg} text-ink p-3 sm:p-5 text-center select-none ${className}`}
    >
      <PatternFan className="absolute inset-0 opacity-85" />
      <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 sm:gap-2.5 max-w-[240px]">
        <div className="relative flex items-center justify-center w-12 h-14 sm:w-16 sm:h-18">
          <Arch stroke={style.stroke} className="w-11 h-14 sm:w-14 sm:h-18 opacity-80" />
          <div className="absolute -bottom-0.5 -right-1.5">
            {activeBiome === 'kerala' ? (
              <Palm className="w-7 h-7 sm:w-9 sm:h-9" />
            ) : activeBiome === 'himachal' ? (
              <Leaf className="w-6 h-6 sm:w-8 sm:h-8" />
            ) : (
              <Sun className="w-6 h-6 sm:w-8 sm:h-8" color="#FFB400" raysColor={style.stroke} />
            )}
          </div>
        </div>
        <div className="space-y-0.5 px-1">
          <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/70 truncate max-w-[200px]">
            {style.badge}
          </p>
          <p className="font-heading text-xs sm:text-sm font-semibold text-ink leading-tight line-clamp-2">
            {caption || alt}
          </p>
        </div>
      </div>
    </div>
  );
}

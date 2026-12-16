import { Download, CheckCircle2 } from 'lucide-react';
import { BRAND_LOGO_SRC, NomlyiLogo } from '@/graphics/NomlyiLogo';
import { COLOR_CONTRAST_PAIRS, SITE_CONFIG, V3_TOKENS } from '@/config/site';

const LOGO_ASSETS = [
  {
    name: 'Full-Color Brand Lockup',
    file: BRAND_LOGO_SRC,
    bg: 'bg-cream border border-line',
    variant: 'color' as const,
    markOnly: false,
  },
  {
    name: 'White Logo (Dark Surfaces)',
    file: BRAND_LOGO_SRC,
    bg: 'bg-indigo-night',
    variant: 'white' as const,
    markOnly: false,
  },
  {
    name: 'Ink Monochrome Logo',
    file: BRAND_LOGO_SRC,
    bg: 'bg-[var(--surface-raised)] border border-line',
    variant: 'ink' as const,
    markOnly: false,
  },
  {
    name: 'Sunburst Emblem Mark',
    file: BRAND_LOGO_SRC,
    bg: 'bg-cream-deep border border-line',
    variant: 'color' as const,
    markOnly: true,
  },
];

export function BrandPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold  text-[var(--accent)]">
          Brand Identity · Sunburst Lockup
        </p>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-ink">
          {SITE_CONFIG.fullBrandName} Brand Kit
        </h1>
        <p className="text-base text-ink-700 leading-relaxed">
          Built around the radiant 24-ray sunburst emblem, ochre focal point, and classic “nomlyi — Intentional Living” serif wordmark across light and dark architectural surfaces.
        </p>
      </div>

      {/* Logo Variants + Instant PNG Downloads */}
      <section className="space-y-5">
        <h2 className="font-heading text-2xl font-bold text-ink">Logo & Mark Files</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {LOGO_ASSETS.map((item) => (
            <div key={item.name} className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden flex flex-col">
              <div className={`h-44 flex items-center justify-center p-6 ${item.bg}`}>
                <NomlyiLogo
                  variant={item.variant}
                  markOnly={item.markOnly}
                  animateOnMount={false}
                  className={item.markOnly ? 'h-20 w-20' : 'h-28 w-auto'}
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2 border-t border-line">
                <p className="font-heading text-xs font-bold text-ink">{item.name}</p>
                <a
                  href={item.file}
                  download="nomlyi-intentional-living-logo.png"
                  className="inline-flex items-center gap-1 rounded-lg bg-cream-deep px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-papaya transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Palette & WCAG AA Pairs */}
      <section className="space-y-5">
        <h2 className="font-heading text-2xl font-bold text-ink">Verified WCAG AA Color Pairs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLOR_CONTRAST_PAIRS.map((pair) => (
            <div
              key={pair.label}
              style={{ backgroundColor: pair.bg, color: pair.fg }}
              className="rounded-2xl p-5 border border-line/40 space-y-2 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-heading text-xs font-bold ">
                  AA Verified
                </span>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="font-heading text-lg font-bold capitalize">{pair.label}</p>
              <p className="text-xs opacity-85 tabular-nums">
                {pair.fg} on {pair.bg}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* House Accent Tokens */}
      <section className="rounded-3xl border border-line bg-[var(--surface-raised)] p-7 space-y-4">
        <h2 className="font-heading text-xl font-bold text-ink">Typography & House Accents</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <p className="font-heading font-bold text-ink">Display & Numerals</p>
            <p className="text-ink-700 mt-1">
              <strong>Outfit</strong> with <code className="text-xs">tabular-nums</code> across prices, sliders, and availability badges.
            </p>
          </div>
          <div>
            <p className="font-heading font-bold text-ink">Body Copy</p>
            <p className="text-ink-700 mt-1">
              <strong>Inter</strong> at 15–17px comfortable reading width with <code className="text-xs">text-wrap: balance</code> on headings.
            </p>
          </div>
          <div>
            <p className="font-heading font-bold text-ink">Core Palette Hexes</p>
            <p className="text-ink-700 mt-1 tabular-nums text-xs">
              Papaya {V3_TOKENS.papaya} · Marigold {V3_TOKENS.marigold} · Hibiscus {V3_TOKENS.hibiscus} · Lagoon {V3_TOKENS.lagoon} · Palm {V3_TOKENS.palm}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

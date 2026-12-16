import { useState, type MouseEvent } from 'react';

interface TrailStop {
  id: 'goa' | 'bir' | 'varkala';
  label: string;
  elevation: string;
  readout: string;
}

const TRAIL_STOPS: readonly TrailStop[] = [
  {
    id: 'goa',
    label: 'Anjuna Courtyard',
    elevation: '12m coastal',
    readout: 'Stop 01 — Anjuna Courtyard, Goa: arched laterite rooms, 300 Mbps dual fiber, morning surf',
  },
  {
    id: 'bir',
    label: 'Bir Cedar Domes',
    elevation: '1,525m alpine',
    readout: 'Stop 02 — Bir & Dharamkot, Himachal: heated cedar domes, quiet acoustic studio, pine trails',
  },
  {
    id: 'varkala',
    label: 'Varkala Cliff',
    elevation: '45m laterite cliff',
    readout: 'Stop 03 — South Cliff, Kerala: ocean-facing pavilion, breathwork deck, slow evening suppers',
  },
];

export function HairlineTrailFigure() {
  const [activeStop, setActiveStop] = useState<'goa' | 'bir' | 'varkala'>('goa');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const current = TRAIL_STOPS.find((s) => s.id === activeStop) ?? TRAIL_STOPS[0];

  function handlePointerMove(e: MouseEvent<HTMLDivElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 6, y: ny * -4 });
    if (nx < -0.16) setActiveStop('goa');
    else if (nx > 0.16) setActiveStop('varkala');
    else setActiveStop('bir');
  }

  function handlePointerLeave() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div className="space-y-4">
      <div
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        className="relative rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-raised)] p-5 sm:p-6 overflow-hidden select-none"
      >
        <svg
          viewBox="0 0 640 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Isometric architectural line diagram of Nomlyi houses across Goa, Himachal, and Kerala"
          className="w-full h-auto transition-transform duration-300 ease-[var(--ease-out)]"
          style={{
            transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
          }}
        >
          {/* Baseline architectural contour */}
          <path
            d="M 48 188 L 190 176 L 320 132 L 450 176 L 592 184"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 4"
          />

          {/* Connecting route line */}
          <path
            d="M 122 146 C 185 112, 245 96, 320 104 C 395 112, 455 128, 518 148"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="nomlyi-route-path"
            strokeDasharray="120"
          />

          {/* 01: Goa Coastal Arch House (Isometric Prism + Arch) */}
          <g
            onClick={() => setActiveStop('goa')}
            className="cursor-pointer"
            stroke={activeStop === 'goa' ? 'var(--accent)' : 'var(--ink)'}
            strokeOpacity={activeStop === 'goa' ? 1 : 0.48}
            strokeWidth={activeStop === 'goa' ? 1.85 : 1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 76 154 L 122 132 L 168 154 L 122 176 Z" />
            <path d="M 76 154 V 118 L 122 96 L 168 118 V 154" />
            <path d="M 122 96 V 132" />
            <path d="M 96 150 V 134 C 96 126, 108 122, 108 130 V 144" />
            <path d="M 136 144 V 128 C 136 120, 148 124, 148 132 V 150" />
          </g>

          {/* 02: Bir Cedar Geodesic Dome (Isometric Faceted Dome) */}
          <g
            onClick={() => setActiveStop('bir')}
            className="cursor-pointer"
            stroke={activeStop === 'bir' ? 'var(--accent)' : 'var(--ink)'}
            strokeOpacity={activeStop === 'bir' ? 1 : 0.48}
            strokeWidth={activeStop === 'bir' ? 1.85 : 1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <ellipse cx="320" cy="124" rx="52" ry="18" />
            <path d="M 268 124 C 268 82, 294 58, 320 58 C 346 58, 372 82, 372 124" />
            <path d="M 284 114 L 320 58 L 356 114" />
            <path d="M 274 102 L 320 88 L 366 102" />
            <path d="M 304 138 V 114 C 304 106, 336 106, 336 114 V 138" />
          </g>

          {/* 03: Varkala Laterite Cliff Pavilion (Cantilevered Deck) */}
          <g
            onClick={() => setActiveStop('varkala')}
            className="cursor-pointer"
            stroke={activeStop === 'varkala' ? 'var(--accent)' : 'var(--ink)'}
            strokeOpacity={activeStop === 'varkala' ? 1 : 0.48}
            strokeWidth={activeStop === 'varkala' ? 1.85 : 1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 468 152 L 518 130 L 568 152 L 518 174 Z" />
            <path d="M 476 148 V 118 L 518 100 L 560 118 V 148" />
            <path d="M 464 118 L 518 94 L 572 118 L 518 140 Z" />
            <path d="M 488 158 V 176 M 548 158 V 176 M 518 174 V 190" />
          </g>
        </svg>

        <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{current.readout}</p>
          <div className="flex items-center gap-1.5 shrink-0">
            {TRAIL_STOPS.map((stop) => {
              const active = stop.id === activeStop;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => setActiveStop(stop.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {stop.label.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

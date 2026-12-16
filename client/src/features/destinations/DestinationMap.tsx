import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Wifi, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { Picture } from '@/components/ui/Picture';
import { formatInr } from '@/lib/formatters';
import type { Destination } from '@/types/api';

interface DestinationMapProps {
  destinations: Destination[];
  selectedId?: string;
  onSelect?: (dest: Destination) => void;
}

// Bounding box across India for clean pin projection: lat 6..35, lng 68..90
function projectCoord(lat: number, lng: number) {
  const x = ((lng - 68) / (90 - 68)) * 390 + 55;
  const y = ((35 - lat) / (35 - 6)) * 380 + 44;
  return { x, y };
}

export function DestinationMap({ destinations, selectedId, onSelect }: DestinationMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(selectedId || destinations[0]?.id || null);
  const [zoom, setZoom] = useState(1);

  const activeDest =
    destinations.find((d) => d.id === (hoveredId || selectedId)) || destinations[0];

  return (
    <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7 relative bg-cream-deep bg-tropical-pattern min-h-[380px] flex items-center justify-center overflow-hidden p-5">
        <div className="absolute top-3 left-4 z-10 rounded-full bg-[var(--surface-raised)]/95 border border-line px-3 py-1 text-[11px] font-semibold text-ink">
          India House Network · Tap a pin
        </div>

        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-[var(--surface-raised)]/95 border border-line rounded-xl p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in map"
            className="p-1.5 rounded-lg hover:bg-cream-deep text-ink cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out map"
            className="p-1.5 rounded-lg hover:bg-cream-deep text-ink cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset map zoom"
            className="p-1.5 rounded-lg hover:bg-cream-deep text-ink cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          style={{ transform: `scale(${zoom})` }}
          className="relative w-full max-w-[460px] aspect-square transition-transform duration-200"
        >
          {/* Stylized silhouette map of Peninsular & Himalayan India */}
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full drop-shadow-xs"
            aria-label="Interactive map of Nomlyi locations across India"
          >
            <path
              d="M212,42 C232,42 252,55 268,78 C256,94 252,108 268,122 C298,144 345,152 388,154 C412,155 432,168 424,186 C410,206 382,216 346,214 C328,236 308,266 286,296 C262,334 238,382 214,432 C208,445 196,446 190,434 C166,386 146,336 126,288 C108,264 88,244 82,232 C80,218 106,208 118,196 C116,174 126,154 152,134 C164,114 166,88 180,66 C190,50 200,42 212,42 Z"
              className="fill-cream stroke-lagoon/45 stroke-[2.5] stroke-linejoin-round"
            />
            <path
              d="M180,96 Q240,122 315,154"
              className="fill-none stroke-line stroke-[1.5] stroke-dasharray-[4,4]"
            />
            <path
              d="M155,296 Q180,350 200,418"
              className="fill-none stroke-lagoon/35 stroke-[2]"
            />
          </svg>

          {destinations.map((dest) => {
            const lat = dest.location?.lat ?? 15.5;
            const lng = dest.location?.lng ?? 73.7;
            const { x, y } = projectCoord(lat, lng);
            const isSelected = activeDest?.id === dest.id;

            return (
              <button
                key={dest.id}
                type="button"
                onMouseEnter={() => setHoveredId(dest.id)}
                onFocus={() => setHoveredId(dest.id)}
                onClick={() => {
                  setHoveredId(dest.id);
                  onSelect?.(dest);
                }}
                style={{
                  left: `${(x / 500) * 100}%`,
                  top: `${(y / 500) * 100}%`,
                }}
                aria-label={`${dest.name} (${dest.region})`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-lg transition-[transform,background-color,border-color,color,opacity] cursor-pointer ${
                  isSelected
                    ? 'bg-papaya text-ink scale-110 z-20 ring-4 ring-white'
                    : 'bg-indigo-night text-white hover:bg-papaya hover:text-ink z-10'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{dest.name.split(',')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected house card */}
      <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5 bg-[var(--surface-raised)]">
        {activeDest ? (
          <>
            <div className="space-y-4">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-line">
                <Picture
                  src={activeDest.heroImage}
                  alt={activeDest.name}
                  caption={activeDest.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-ink-500">
                  <span>{activeDest.region}</span>
                  <span className="inline-flex items-center gap-1 font-heading font-semibold text-palm tabular-nums">
                    <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                    {activeDest.wifiMbps} Mbps
                  </span>
                </div>
                <h3 className="font-heading text-2xl font-bold text-ink">{activeDest.name}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{activeDest.tagline}</p>
                <p className="text-xs text-ink-500">{activeDest.location?.address || activeDest.climateNote}</p>
              </div>
            </div>
            <div className="pt-4 border-t border-line flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-ink-500">Nightly from</p>
                <p className="font-heading text-base font-bold text-ink tabular-nums">
                  {formatInr(activeDest.nightlyFromInr || Math.round(activeDest.monthlyFromInr / 28))}
                </p>
              </div>
              <Link
                to={`/destinations/${activeDest.slug}`}
                className="inline-flex items-center justify-center rounded-xl bg-papaya px-4 py-2.5 text-sm font-heading font-semibold text-ink hover:bg-papaya-700 hover:text-white transition-colors"
              >
                Explore house
              </Link>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

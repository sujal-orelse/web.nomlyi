import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Wifi } from 'lucide-react';
import { Picture } from '@/components/ui/Picture';
import { formatInr } from '@/lib/formatters';
import { getHouseTheme } from '@/config/site';
import type { Destination } from '@/types/api';

function createHouseIcon(label: string, color: string, selected: boolean) {
  return L.divIcon({
    className: 'nomlyi-leaflet-pin',
    html: `<div style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:9999px;background:${
      selected ? color : '#0F2A2E'
    };color:${
      selected && color !== '#0B7A55' ? '#0F2A2E' : '#FFFFFF'
    };font-family:Outfit,sans-serif;font-weight:700;font-size:12px;white-space:nowrap;box-shadow:0 6px 18px rgba(15,42,46,0.28);border:2px solid #FFFFFF;transform:translate(-50%,-50%);">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function LeafletHouseMap({
  destinations,
  selectedId,
  onSelect,
}: {
  destinations: Destination[];
  selectedId?: string;
  onSelect?: (dest: Destination) => void;
}) {
  const [activeId, setActiveId] = useState<string>(selectedId || destinations[0]?.id || '');

  const activeDest = useMemo(
    () => destinations.find((d) => d.id === activeId) || destinations[0],
    [destinations, activeId]
  );

  return (
    <div className="rounded-3xl border border-line bg-[var(--surface-raised)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7 min-h-[380px] relative">
        <MapContainer
          center={[20.5, 76.2]}
          zoom={5}
          scrollWheelZoom={false}
          className="w-full h-full min-h-[380px]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          {destinations.map((dest) => {
            const lat = dest.location?.lat ?? 15.5736;
            const lng = dest.location?.lng ?? 73.7407;
            const theme = getHouseTheme(dest.slug);
            const selected = activeDest?.id === dest.id;
            return (
              <Marker
                key={dest.id}
                position={[lat, lng]}
                icon={createHouseIcon(dest.name.split(',')[0], theme.accent, selected)}
                eventHandlers={{
                  click: () => {
                    setActiveId(dest.id);
                    onSelect?.(dest);
                  },
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <p className="font-heading font-bold text-ink">{dest.name}</p>
                    <p className="text-ink-700">{dest.wifiMbps} Mbps fiber</p>
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="font-semibold text-[var(--accent)] underline"
                    >
                      Open house →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Selected House Details Side Card */}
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
                  <span className="inline-flex items-center gap-1 font-heading font-bold text-palm tabular-nums">
                    <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                    {activeDest.wifiMbps} Mbps
                  </span>
                </div>
                <h3 className="font-heading text-2xl font-bold text-ink">{activeDest.name}</h3>
                <p className="text-sm text-ink-700 leading-relaxed">{activeDest.tagline}</p>
                <p className="text-xs text-ink-500">
                  {getHouseTheme(activeDest.slug).coords} · {activeDest.location?.address}
                </p>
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

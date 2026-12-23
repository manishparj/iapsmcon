import { useMemo, useState } from 'react';
import {
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import {
  BEYOND_JODHPUR,
  JODHPUR_HERITAGE_SITES,
  JODHPUR_MARKETS,
  JODHPUR_TRANSIT_HUBS,
} from '../data/jodhpurData';

type PinCategory = 'hub' | 'heritage' | 'market' | 'beyond';
type FilterMode = 'all' | PinCategory;

interface GeoPin {
  id: string;
  label: string;
  hindiName?: string;
  category: PinCategory;
  categoryLabel: string;
  lat: number;
  lng: number;
  summary: string;
  timingOrRole: string;
  maruTip?: string;
}

const ICMR_COORDS = { lat: 26.2389, lng: 73.0211 };

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const PIN_COLOR: Record<PinCategory, string> = {
  hub: '#0E6B6B',
  heritage: '#183D7A',
  market: '#A84426',
  beyond: '#B07C25',
};

export function JodhpurInteractiveMap() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchText, setSearchText] = useState('');

  const allPins = useMemo<GeoPin[]>(() => {
    const hubs: GeoPin[] = JODHPUR_TRANSIT_HUBS.map((h) => ({
      id: h.id,
      label: h.name,
      hindiName: h.hindiName,
      category: 'hub',
      categoryLabel: 'Venue & Transit Hub',
      lat: h.lat,
      lng: h.lng,
      summary: h.summary,
      timingOrRole: h.role,
    }));

    const heritage: GeoPin[] = JODHPUR_HERITAGE_SITES.map((s) => ({
      id: s.id,
      label: s.name,
      hindiName: s.hindiName,
      category: 'heritage',
      categoryLabel: s.category,
      lat: s.lat,
      lng: s.lng,
      summary: s.history,
      timingOrRole: s.idealTime,
      maruTip: s.maruTip,
    }));

    const markets: GeoPin[] = JODHPUR_MARKETS.map((m, idx) => ({
      id: `mkt-${idx}`,
      label: m.market,
      category: 'market',
      categoryLabel: 'Historic Market',
      lat: m.lat,
      lng: m.lng,
      summary: `${m.specialty} — ${m.whatToBuy}`,
      timingOrRole: `Open ${m.timings}`,
    }));

    const beyond: GeoPin[] = BEYOND_JODHPUR.filter((b) => b.lat && b.lng).map((b, idx) => ({
      id: `beyond-${idx}`,
      label: b.name,
      category: 'beyond',
      categoryLabel: 'Marwar Excursion',
      lat: b.lat!,
      lng: b.lng!,
      summary: b.description,
      timingOrRole: b.distance,
    }));

    return [...hubs, ...heritage, ...markets, ...beyond];
  }, []);

  const [selectedId, setSelectedId] = useState<string>('mehrangarh');

  const visiblePins = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allPins.filter((p) => {
      if (filter !== 'all' && p.category !== filter) return false;
      if (q && !p.label.toLowerCase().includes(q) && !p.summary.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allPins, filter, searchText]);

  const activePin =
    visiblePins.find((p) => p.id === selectedId) ??
    allPins.find((p) => p.id === selectedId) ??
    allPins[0];

  const geodesicKm = haversineKm(ICMR_COORDS.lat, ICMR_COORDS.lng, activePin.lat, activePin.lng);
  const estRoadKm = activePin.id === 'icmr-nihr' ? 0 : Math.max(1.2, geodesicKm * 1.24);
  const estDriveMins =
    activePin.id === 'icmr-nihr' ? 0 : Math.max(5, Math.round((estRoadKm / 30) * 60));

  return (
    <div className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm">
      {/* Header & Filters */}
      <div className="p-4 sm:p-6 border-b border-[#E0D8C8] bg-[#FAF8F4] space-y-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#0E6B6B] font-semibold">
            Location Directory · Jodhpur &amp; Marwar
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] mt-1">
            Jodhpur &amp; Marwar Explorer Details
          </h3>
          <p className="text-xs sm:text-sm text-[#525866] mt-1">
            Browse venue &amp; transit hubs, 10 heritage landmarks, 7 historic markets, and nearby
            Marwar excursions with estimated road distances from ICMR–NIHR Jodhpur.
          </p>
        </div>

        {/* Category Filters & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E6DFD2]">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All Locations (${allPins.length})` },
                { id: 'hub', label: 'Venue & Transit (3)' },
                { id: 'heritage', label: 'Heritage (10)' },
                { id: 'market', label: 'Markets (7)' },
                { id: 'beyond', label: 'Beyond Jodhpur (3)' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  filter === f.id
                    ? 'bg-[#183D7A] text-white border-[#183D7A]'
                    : 'bg-white text-[#3E434E] border-[#D8CFBE] hover:border-[#183D7A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search
              className="w-3.5 h-3.5 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Find fort, bazaar, airport..."
              aria-label="Filter Jodhpur locations"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#D8CFBE] rounded-md text-[#171A21] focus:border-[#183D7A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Details-only Split Layout: Selectable List + Detailed Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Destination Directory */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#E0D8C8] flex flex-col">
          <div className="p-3.5 bg-[#FCFBF8] border-b border-[#EFEAE0] text-[11px] font-semibold uppercase tracking-wider text-[#525866] flex items-center justify-between">
            <span>Select Destination ({visiblePins.length})</span>
            <MapPin className="w-3.5 h-3.5 text-[#183D7A]" aria-hidden="true" />
          </div>
          <div className="divide-y divide-[#EFEAE0] max-h-[380px] overflow-y-auto">
            {visiblePins.length === 0 ? (
              <p className="p-6 text-xs text-[#525866] text-center">
                No matching destinations found.
              </p>
            ) : (
              visiblePins.map((pin) => {
                const selected = pin.id === activePin.id;
                const km =
                  pin.id === 'icmr-nihr'
                    ? 0
                    : Math.max(
                        1.2,
                        haversineKm(ICMR_COORDS.lat, ICMR_COORDS.lng, pin.lat, pin.lng) * 1.24,
                      );
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setSelectedId(pin.id)}
                    className={`w-full text-left px-4 py-3 transition-colors flex items-center justify-between gap-3 ${
                      selected ? 'bg-[#183D7A] text-white' : 'hover:bg-[#FAF8F4] text-[#171A21]'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                        style={{ backgroundColor: PIN_COLOR[pin.category] }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium truncate">{pin.label}</p>
                        <p
                          className={`text-[11px] truncate ${
                            selected ? 'text-white/75' : 'text-[#525866]'
                          }`}
                        >
                          {pin.categoryLabel}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[11px] shrink-0 tabular-nums ${
                        selected ? 'text-[#E8C57B]' : 'text-[#525866]'
                      }`}
                    >
                      {km === 0 ? 'Hub' : `${km.toFixed(1)} km`}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Location Full Details */}
        <div className="lg:col-span-7 p-5 sm:p-7 bg-white flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className="font-semibold uppercase tracking-wider"
                style={{ color: PIN_COLOR[activePin.category] }}
              >
                {activePin.categoryLabel}
              </span>
              <span className="font-mono text-[11px] text-[#525866] tabular-nums">
                {activePin.lat.toFixed(4)}° N, {activePin.lng.toFixed(4)}° E
              </span>
            </div>

            <div>
              <h4 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] leading-snug">
                {activePin.label}
              </h4>
              {activePin.hindiName && (
                <p className="font-hindi text-sm text-[#B07C25] mt-0.5">{activePin.hindiName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#FAF8F4] border border-[#E0D8C8] rounded-lg p-3.5 sm:p-4">
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#525866]">
                  From ICMR–NIHR
                </p>
                <p className="font-mono text-sm sm:text-base font-semibold text-[#183D7A] tabular-nums mt-0.5">
                  {activePin.id === 'icmr-nihr'
                    ? '0.0 km (Host)'
                    : `~${estRoadKm.toFixed(1)} km road`}
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#525866]">
                  Est. Drive Time
                </p>
                <p className="font-mono text-sm sm:text-base font-semibold text-[#0E6B6B] tabular-nums mt-0.5">
                  {activePin.id === 'icmr-nihr' ? 'Reference Point' : `~${estDriveMins} min`}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#3E434E] leading-relaxed">{activePin.summary}</p>

            <p className="text-xs sm:text-sm text-[#525866] inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#B07C25] shrink-0" aria-hidden="true" />
              {activePin.timingOrRole}
            </p>

            {activePin.maruTip && (
              <p className="text-xs sm:text-sm text-[#3E434E] bg-[#F4F0E7] border border-[#E0D8C8] p-3.5 rounded-lg leading-relaxed">
                <span className="font-semibold text-[#183D7A]">MARU Tip: </span>
                {activePin.maruTip}
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-[#EFEAE0] flex flex-wrap gap-2.5">
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=${ICMR_COORDS.lat},${ICMR_COORDS.lng}&destination=${activePin.lat},${activePin.lng}&travelmode=driving`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              Route from ICMR–NIHR
            </a>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${activePin.lat},${activePin.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3.5 py-2.5 text-xs font-medium text-[#183D7A] border border-[#D8CFBE] hover:border-[#183D7A] rounded-md transition-colors"
            >
              Open Location in Google Maps
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Category Legend Footer */}
      <div className="px-4 sm:px-6 py-3 bg-[#FAF8F4] border-t border-[#E0D8C8] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#525866]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0E6B6B]" />
            Venue &amp; Transit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#183D7A]" />
            Heritage Sites
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A84426]" />
            Historic Markets
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B07C25]" />
            Marwar Excursions
          </span>
        </div>
        <span className="font-mono tabular-nums">
          Distances calculated from ICMR–NIHR Jodhpur
        </span>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  Compass,
  ExternalLink,
  Layers,
  Map as MapIcon,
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
type MapRenderMode = 'osm-live' | 'gps-3d';
type OsmZoomLevel = 'street' | 'district' | 'city';

interface GeoPin {
  id: string;
  label: string;
  shortLabel: string;
  hindiName?: string;
  category: PinCategory;
  categoryLabel: string;
  lat: number;
  lng: number;
  summary: string;
  timingOrRole: string;
  maruTip?: string;
  mapsQuery: string;
}

const ICMR_COORDS = { lat: 26.2389, lng: 73.0211 };

// Accurate Haversine geodesic distance in kilometres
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

function buildOsmEmbedUrl(lat: number, lng: number, zoom: OsmZoomLevel): string {
  const delta = zoom === 'street' ? 0.012 : zoom === 'district' ? 0.042 : 0.11;
  const minLng = (lng - delta * 1.35).toFixed(5);
  const minLat = (lat - delta).toFixed(5);
  const maxLng = (lng + delta * 1.35).toFixed(5);
  const maxLat = (lat + delta).toFixed(5);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${lat.toFixed(5)}%2C${lng.toFixed(5)}`;
}

// Equirectangular projection for Jodhpur Urban Corridor GPS SVG map
const CITY_BOUNDS = {
  minLat: 26.225,
  maxLat: 26.365,
  minLng: 72.875,
  maxLng: 73.072,
};

function projectCityGps(lat: number, lng: number): { x: number; y: number; inBounds: boolean } {
  const inBounds =
    lat >= CITY_BOUNDS.minLat - 0.01 &&
    lat <= CITY_BOUNDS.maxLat + 0.01 &&
    lng >= CITY_BOUNDS.minLng - 0.01 &&
    lng <= CITY_BOUNDS.maxLng + 0.01;

  const clampedLat = Math.max(CITY_BOUNDS.minLat, Math.min(CITY_BOUNDS.maxLat, lat));
  const clampedLng = Math.max(CITY_BOUNDS.minLng, Math.min(CITY_BOUNDS.maxLng, lng));

  const x = 60 + ((clampedLng - CITY_BOUNDS.minLng) / (CITY_BOUNDS.maxLng - CITY_BOUNDS.minLng)) * 680;
  const y = 440 - ((clampedLat - CITY_BOUNDS.minLat) / (CITY_BOUNDS.maxLat - CITY_BOUNDS.minLat)) * 390;
  return { x, y, inBounds };
}

const PIN_COLOR: Record<PinCategory, string> = {
  hub: '#0E6B6B',
  heritage: '#183D7A',
  market: '#A84426',
  beyond: '#B07C25',
};

export function JodhpurInteractiveMap() {
  const [mapMode, setMapMode] = useState<MapRenderMode>('osm-live');
  const [osmZoom, setOsmZoom] = useState<OsmZoomLevel>('district');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchText, setSearchText] = useState('');
  const [tilt3D, setTilt3D] = useState(true);

  const allPins = useMemo<GeoPin[]>(() => {
    const hubs: GeoPin[] = JODHPUR_TRANSIT_HUBS.map((h) => ({
      id: h.id,
      label: h.name,
      shortLabel: h.id === 'icmr-nihr' ? 'ICMR–NIHR' : h.id === 'jodhpur-airport' ? 'Airport JDH' : 'Jodhpur Jn',
      hindiName: h.hindiName,
      category: 'hub',
      categoryLabel: 'Venue & Transit Hub',
      lat: h.lat,
      lng: h.lng,
      summary: h.summary,
      timingOrRole: h.role,
      mapsQuery: h.mapsQuery,
    }));

    const heritage: GeoPin[] = JODHPUR_HERITAGE_SITES.map((s) => ({
      id: s.id,
      label: s.name,
      shortLabel: s.name.split('(')[0].trim(),
      hindiName: s.hindiName,
      category: 'heritage',
      categoryLabel: s.category,
      lat: s.lat,
      lng: s.lng,
      summary: s.history,
      timingOrRole: s.idealTime,
      maruTip: s.maruTip,
      mapsQuery: s.mapsQuery,
    }));

    const markets: GeoPin[] = JODHPUR_MARKETS.map((m, idx) => ({
      id: `mkt-${idx}`,
      label: m.market,
      shortLabel: m.market.split('(')[0].trim(),
      category: 'market',
      categoryLabel: 'Historic Market',
      lat: m.lat,
      lng: m.lng,
      summary: `${m.specialty} — ${m.whatToBuy}`,
      timingOrRole: `Open ${m.timings}`,
      mapsQuery: `${encodeURIComponent(m.market)}+Jodhpur+Rajasthan`,
    }));

    const beyond: GeoPin[] = BEYOND_JODHPUR.filter((b) => b.lat && b.lng).map((b, idx) => ({
      id: `beyond-${idx}`,
      label: b.name,
      shortLabel: b.name.split('&')[0].trim(),
      category: 'beyond',
      categoryLabel: 'Marwar Excursion',
      lat: b.lat!,
      lng: b.lng!,
      summary: b.description,
      timingOrRole: b.distance,
      mapsQuery: `${encodeURIComponent(b.name)}+Jodhpur+Rajasthan`,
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

  const activePin = allPins.find((p) => p.id === selectedId) ?? allPins[0];

  const geodesicKm = haversineKm(ICMR_COORDS.lat, ICMR_COORDS.lng, activePin.lat, activePin.lng);
  const estRoadKm = activePin.id === 'icmr-nihr' ? 0 : Math.max(1.2, geodesicKm * 1.24);
  const estDriveMins = activePin.id === 'icmr-nihr' ? 0 : Math.max(5, Math.round((estRoadKm / 30) * 60));

  const venueSvgPt = projectCityGps(ICMR_COORDS.lat, ICMR_COORDS.lng);
  const activeSvgPt = projectCityGps(activePin.lat, activePin.lng);

  // Real GPS-projected Jodhpur road corridors for the 3D Route Map
  const nh62Points = [
    projectCityGps(26.228, 73.019),
    projectCityGps(26.2389, 73.0211), // ICMR-NIHR
    projectCityGps(26.265, 73.023),
    projectCityGps(26.2838, 73.0222), // Railway Stn
    projectCityGps(26.2951, 73.0243), // Ghanta Ghar
    projectCityGps(26.3522, 73.0355), // Mandore
  ]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const airportRoadPoints = [
    projectCityGps(26.2389, 73.0211),
    projectCityGps(26.2511, 73.0489), // Airport
    projectCityGps(26.2809, 73.047), // Umaid Bhawan
    projectCityGps(26.2902, 73.0298), // Sojati Gate
  ]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const kaylanaRoadPoints = [
    projectCityGps(26.2838, 73.0222),
    projectCityGps(26.291, 72.995),
    projectCityGps(26.2943, 72.9685), // Kaylana
    projectCityGps(26.2712, 72.885), // Arna Jharna
  ]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const kaylanaPt = projectCityGps(26.2943, 72.9685);
  const mehrangarhPt = projectCityGps(26.2981, 73.0185);

  return (
    <div className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm">
      {/* Header & Dual Map Mode Controls */}
      <div className="p-5 sm:p-6 border-b border-[#E0D8C8] bg-[#FAF8F4] space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#0E6B6B] font-semibold">
              Accurate GPS Spatial Explorer · 26.2389° N, 73.0211° E
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] mt-1">
              Jodhpur & Marwar Interactive Explorer Map
            </h3>
            <p className="text-xs sm:text-sm text-[#525866] mt-1">
              Real-world GPS coordinates anchored to ICMR–NIHR Jodhpur, Airport (JDH), Railway
              Station, 10 Heritage Sites, 7 Historic Markets, and Marwar Excursions.
            </p>
          </div>

          {/* Live Street Map vs 3D GPS Route Switcher */}
          <div
            role="group"
            aria-label="Map view mode"
            className="inline-flex items-center gap-1 p-1 bg-[#EFEAE0] rounded-lg"
          >
            <button
              type="button"
              onClick={() => setMapMode('osm-live')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mapMode === 'osm-live'
                  ? 'bg-[#183D7A] text-white font-semibold shadow-sm'
                  : 'text-[#3E434E] hover:text-[#171A21]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Live Street Map
            </button>
            <button
              type="button"
              onClick={() => setMapMode('gps-3d')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mapMode === 'gps-3d'
                  ? 'bg-[#183D7A] text-white font-semibold shadow-sm'
                  : 'text-[#3E434E] hover:text-[#171A21]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              GPS 3D Route Map
            </button>
          </div>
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
              aria-label="Filter Jodhpur map pins"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#D8CFBE] rounded-md text-[#171A21] focus:border-[#183D7A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Map Stage (Left 8 cols) + GPS Inspector & Directory (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Map Stage */}
        <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r border-[#E0D8C8] flex flex-col">
          {mapMode === 'osm-live' ? (
            <div className="relative flex-1 min-h-[440px] sm:min-h-[500px] bg-[#ECE7DC]">
              <iframe
                key={`${activePin.id}-${osmZoom}`}
                title={`Live OpenStreetMap centered on ${activePin.label}, Jodhpur`}
                src={buildOsmEmbedUrl(activePin.lat, activePin.lng, osmZoom)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[440px] sm:min-h-[500px] border-0 block"
              />

              {/* Floating Map Zoom & Coordinates Control */}
              <div className="absolute top-3 right-3 flex flex-wrap items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-[#D8CFBE] rounded-lg p-1 shadow-md">
                {(
                  [
                    { id: 'street', label: 'Street Zoom' },
                    { id: 'district', label: 'District' },
                    { id: 'city', label: 'Full City' },
                  ] as const
                ).map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setOsmZoom(z.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                      osmZoom === z.id
                        ? 'bg-[#183D7A] text-white font-semibold'
                        : 'text-[#3E434E] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>

              <div className="absolute bottom-3 left-3 bg-[#0D172A]/90 text-white px-3 py-1.5 rounded-md text-[11px] font-mono tabular-nums shadow">
                Pin: {activePin.shortLabel} · {activePin.lat.toFixed(4)}° N,{' '}
                {activePin.lng.toFixed(4)}° E
              </div>
            </div>
          ) : (
            /* Mode 2: Mathematically GPS-Projected 3D Marwar Route Map */
            <div className="relative flex-1 min-h-[460px] bg-[#EFE9DC] p-4 sm:p-5 overflow-hidden flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <span className="font-mono text-[11px] text-[#3E434E] tabular-nums">
                  True Equirectangular Projection · Lat 26.22°–26.37° N · Lng 72.87°–73.07° E
                </span>
                <button
                  type="button"
                  onClick={() => setTilt3D((t) => !t)}
                  className="px-3 py-1 text-[11px] font-medium rounded-md border border-[#D8CFBE] bg-white text-[#183D7A] hover:border-[#183D7A]"
                >
                  {tilt3D ? 'Switch to Flat Top View' : 'Enable 3D Relief Angle'}
                </button>
              </div>

              <div
                style={{ perspective: '1100px' }}
                className="w-full flex-1 flex items-center justify-center"
              >
                <div
                  style={{
                    transform: tilt3D ? 'rotateX(22deg) scale(0.97)' : 'rotateX(0deg) scale(1)',
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="w-full bg-[#FAF6ED] border border-[#D8CFBE] rounded-xl shadow-xl overflow-hidden"
                >
                  <svg
                    viewBox="0 0 800 480"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="GPS-projected route map of Jodhpur from ICMR-NIHR to heritage landmarks"
                  >
                    {/* Latitude / Longitude Graticule */}
                    {[80, 170, 260, 350, 440].map((y) => (
                      <line
                        key={`lat-${y}`}
                        x1="40"
                        y1={y}
                        x2="760"
                        y2={y}
                        stroke="#E3DAC8"
                        strokeDasharray="3 5"
                        strokeWidth="1"
                      />
                    ))}
                    {[120, 260, 400, 540, 680].map((x) => (
                      <line
                        key={`lng-${x}`}
                        x1={x}
                        y1="30"
                        x2={x}
                        y2="455"
                        stroke="#E3DAC8"
                        strokeDasharray="3 5"
                        strokeWidth="1"
                      />
                    ))}

                    {/* Kaylana Lake real GPS water body */}
                    <ellipse
                      cx={kaylanaPt.x}
                      cy={kaylanaPt.y}
                      rx="36"
                      ry="20"
                      fill="#BFD9E8"
                      stroke="#7FAAC6"
                      strokeWidth="1.5"
                    />
                    <text
                      x={kaylanaPt.x}
                      y={kaylanaPt.y + 32}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#183D7A"
                      fontWeight="600"
                    >
                      Kaylana Lake
                    </text>

                    {/* Mehrangarh Volcanic Rhyolite Ridge Contour */}
                    <ellipse
                      cx={mehrangarhPt.x - 8}
                      cy={mehrangarhPt.y - 4}
                      rx="42"
                      ry="24"
                      fill="#E6D9C0"
                      stroke="#C9B694"
                      strokeWidth="1.2"
                      opacity="0.7"
                    />

                    {/* Real Jodhpur Arterial Road Corridors */}
                    <polyline
                      points={nh62Points}
                      fill="none"
                      stroke="#C9BEA8"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={nh62Points}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      strokeDasharray="6 4"
                    />

                    <polyline
                      points={airportRoadPoints}
                      fill="none"
                      stroke="#D4C9B4"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <polyline
                      points={kaylanaRoadPoints}
                      fill="none"
                      stroke="#D4C9B4"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Highway Labels */}
                    <text x="580" y="388" fontSize="10" fill="#6E675A" fontFamily="monospace">
                      NH-62 New Pali Rd
                    </text>
                    <text x="655" y="318" fontSize="10" fill="#6E675A" fontFamily="monospace">
                      Airport Rd
                    </text>
                    <text x="275" y="295" fontSize="10" fill="#6E675A" fontFamily="monospace">
                      Kaylana Rd
                    </text>

                    {/* Animated Curved Route from ICMR-NIHR Jodhpur to Active Pin */}
                    {activePin.id !== 'icmr-nihr' && activeSvgPt.inBounds && (
                      <path
                        d={`M ${venueSvgPt.x} ${venueSvgPt.y} Q ${(venueSvgPt.x + activeSvgPt.x) / 2 - 25} ${(venueSvgPt.y + activeSvgPt.y) / 2 - 35} ${activeSvgPt.x} ${activeSvgPt.y}`}
                        fill="none"
                        stroke="#0E6B6B"
                        strokeWidth="3"
                        strokeDasharray="7 5"
                      />
                    )}

                    {/* Compass Rose (True North) */}
                    <g transform="translate(742, 62)">
                      <circle cx="0" cy="0" r="20" fill="#FFFFFF" stroke="#D8CFBE" />
                      <path d="M 0 -13 L 5 4 L 0 0 L -5 4 Z" fill="#183D7A" />
                      <text
                        x="0"
                        y="14"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="#183D7A"
                      >
                        N
                      </text>
                    </g>

                    {/* Plotted GPS Pins inside Jodhpur urban corridor */}
                    {visiblePins
                      .filter((pin) => projectCityGps(pin.lat, pin.lng).inBounds)
                      .map((pin) => {
                        const pt = projectCityGps(pin.lat, pin.lng);
                        const selected = pin.id === activePin.id;
                        const fill = PIN_COLOR[pin.category];
                        return (
                          <g
                            key={pin.id}
                            transform={`translate(${pt.x}, ${pt.y})`}
                            onClick={() => setSelectedId(pin.id)}
                            className="cursor-pointer"
                          >
                            {selected && (
                              <circle
                                cx="0"
                                cy="0"
                                r="15"
                                fill={fill}
                                opacity="0.22"
                              />
                            )}
                            <circle
                              cx="0"
                              cy="0"
                              r={selected ? 8 : 5.5}
                              fill={fill}
                              stroke="#FFFFFF"
                              strokeWidth="2"
                            />
                            {(selected || pin.category === 'hub' || pin.id === 'mehrangarh' || pin.id === 'umaid-bhawan' || pin.id === 'mandore-gardens') && (
                              <g transform="translate(0, -13)">
                                <rect
                                  x="-54"
                                  y="-14"
                                  width="108"
                                  height="17"
                                  rx="4"
                                  fill={selected ? '#0D172A' : '#FFFFFF'}
                                  stroke={selected ? '#E8C57B' : '#D8CFBE'}
                                  strokeWidth="1"
                                />
                                <text
                                  x="0"
                                  y="-2"
                                  textAnchor="middle"
                                  fontSize="9.5"
                                  fontWeight="600"
                                  fill={selected ? '#FFFFFF' : '#171A21'}
                                >
                                  {pin.shortLabel.slice(0, 17)}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                  </svg>
                </div>
              </div>

              {!activeSvgPt.inBounds && (
                <p className="text-xs text-[#A84426] font-medium pt-3">
                  {activePin.label} lies outside the central Jodhpur urban grid ({estRoadKm.toFixed(0)} km
                  away) — switch to “Live Street Map” above to explore its exact Marwar regional location.
                </p>
              )}
            </div>
          )}

          {/* Legend Footer */}
          <div className="px-5 py-3 bg-[#FAF8F4] border-t border-[#E0D8C8] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#525866]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0E6B6B]" />
                Venue & Transit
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

        {/* Right GPS Detail Inspector + Scrollable Pin Directory */}
        <div className="lg:col-span-4 flex flex-col bg-white">
          {/* Selected Pin Details Card */}
          <div className="p-5 border-b border-[#E0D8C8] bg-[#FCFBF8] space-y-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className="font-semibold"
                style={{ color: PIN_COLOR[activePin.category] }}
              >
                {activePin.categoryLabel}
              </span>
              <span className="font-mono text-[11px] text-[#525866] tabular-nums">
                {activePin.lat.toFixed(4)}° N, {activePin.lng.toFixed(4)}° E
              </span>
            </div>

            <div>
              <h4 className="font-serif text-xl font-semibold text-[#171A21] leading-snug">
                {activePin.label}
              </h4>
              {activePin.hindiName && (
                <p className="font-hindi text-xs text-[#B07C25] mt-0.5">{activePin.hindiName}</p>
              )}
            </div>

            {/* Real Computed Distance Readout */}
            <div className="grid grid-cols-2 gap-2.5 bg-white border border-[#E0D8C8] rounded-lg p-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#525866]">
                  From ICMR–NIHR
                </p>
                <p className="font-mono text-sm font-semibold text-[#183D7A] tabular-nums mt-0.5">
                  {activePin.id === 'icmr-nihr'
                    ? '0.0 km (Host)'
                    : `~${estRoadKm.toFixed(1)} km road`}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#525866]">
                  Est. Drive Time
                </p>
                <p className="font-mono text-sm font-semibold text-[#0E6B6B] tabular-nums mt-0.5">
                  {activePin.id === 'icmr-nihr' ? 'Reference Point' : `~${estDriveMins} min`}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#3E434E] leading-relaxed">{activePin.summary}</p>

            <p className="text-xs text-[#525866] inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#B07C25] shrink-0" aria-hidden="true" />
              {activePin.timingOrRole}
            </p>

            {activePin.maruTip && (
              <p className="text-[11px] text-[#3E434E] bg-[#F4F0E7] border border-[#E0D8C8] p-2.5 rounded-md leading-relaxed">
                <span className="font-semibold text-[#183D7A]">MARU Tip: </span>
                {activePin.maruTip}
              </p>
            )}

            <div className="pt-1 flex flex-wrap gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${ICMR_COORDS.lat},${ICMR_COORDS.lng}&destination=${activePin.lat},${activePin.lng}&travelmode=driving`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                Route from ICMR–NIHR
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${activePin.lat},${activePin.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#183D7A] border border-[#D8CFBE] hover:border-[#183D7A] rounded-md transition-colors"
              >
                Open Pin
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Interactive Location Picker List */}
          <div className="p-3 bg-[#FAF8F4] border-b border-[#EFEAE0] text-[11px] font-semibold uppercase tracking-wider text-[#525866] flex items-center justify-between">
            <span>Select Destination ({visiblePins.length})</span>
            <MapPin className="w-3.5 h-3.5 text-[#183D7A]" aria-hidden="true" />
          </div>
          <div className="divide-y divide-[#EFEAE0] max-h-[270px] overflow-y-auto">
            {visiblePins.map((pin) => {
              const selected = pin.id === activePin.id;
              const km =
                pin.id === 'icmr-nihr'
                  ? 0
                  : Math.max(1.2, haversineKm(ICMR_COORDS.lat, ICMR_COORDS.lng, pin.lat, pin.lng) * 1.24);
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelectedId(pin.id)}
                  className={`w-full text-left px-4 py-2.5 transition-colors flex items-center justify-between gap-3 ${
                    selected ? 'bg-[#183D7A] text-white' : 'hover:bg-[#FAF8F4] text-[#171A21]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                      style={{ backgroundColor: PIN_COLOR[pin.category] }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{pin.label}</p>
                      <p
                        className={`text-[10px] truncate ${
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
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

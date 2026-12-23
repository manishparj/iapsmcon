import { useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Compass, Eye, Layers, MapPin } from 'lucide-react';
import { ASSETS } from '../data/conferenceData';
import { ResilientImage } from './ResilientImage';

type CameraMode = 'drone' | 'topdown' | 'walkthrough';

interface AerialWaypoint {
  id: string;
  title: string;
  hindi: string;
  altitude: string;
  x: number;
  y: number;
  panX: number;
  panY: number;
  summary: string;
}

const AERIAL_WAYPOINTS: AerialWaypoint[] = [
  {
    id: 'fort-bastion',
    title: 'Mehrangarh Hilltop Bastions',
    hindi: 'मेहरानगढ़ प्राचीर',
    altitude: '410 ft Cliff Elevation',
    x: 74,
    y: 34,
    panX: -4,
    panY: 3,
    summary:
      'Founded in 1459 by Rao Jodha, Mehrangarh’s carved sandstone ramparts crown Bhakurcheeria hill overlooking the entire conference host city.',
  },
  {
    id: 'blue-rooftops',
    title: 'Navchowkiya Blue City Quarter',
    hindi: 'नीली नगरी बस्ती',
    altitude: 'Heritage Core · 15th Century',
    x: 28,
    y: 58,
    panX: 5,
    panY: -3,
    summary:
      'Centuries-old lime-indigo havelis engineered to cool interiors under the Thar sun—featured on our guided delegate heritage walk.',
  },
  {
    id: 'bazaar-spine',
    title: 'Old City Bazaar & Stepwell Spine',
    hindi: 'बाज़ार एवं झालरा मार्ग',
    altitude: 'Walking Distance to Ghanta Ghar',
    x: 47,
    y: 66,
    panX: 1,
    panY: -4,
    summary:
      'Connects Toorji Ka Jhalra stepwell with Sardar Market, Nai Sarak Bandhej workshops, and Mochi Bazaar artisans.',
  },
  {
    id: 'jai-pol-gate',
    title: 'Fort Approach & Rao Jodha Trail',
    hindi: 'जयपोल एवं डेज़र्ट रॉक पार्क',
    altitude: '72-Hectare Desert Ecology Zone',
    x: 68,
    y: 64,
    panX: -3,
    panY: -3,
    summary:
      'Panoramic ascending approach flanked by volcanic rhyolite rock gardens restoring over 250 native Thar plant species.',
  },
];

/**
 * Interactive 3D Aerial Drone, Top-Down Bird's-Eye, and 3D Walkthrough Perspective Stage.
 * Uses GPU-composited 3D perspective transforms and pointer-steered gimbal springs.
 */
export function AerialDroneStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('drone');
  const [altitudeZoom, setAltitudeZoom] = useState<number>(1.12);
  const [activeWaypointId, setActiveWaypointId] = useState<string>(AERIAL_WAYPOINTS[0].id);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 22 });

  const gimbalRotateY = useTransform(smoothX, [-0.5, 0.5], [-9, 9]);
  const gimbalRotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);

  const activeWaypoint =
    AERIAL_WAYPOINTS.find((w) => w.id === activeWaypointId) ?? AERIAL_WAYPOINTS[0];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const modeTransform =
    cameraMode === 'topdown'
      ? {
          rotateX: 34,
          rotateZ: -4,
          scale: Math.max(1.22, altitudeZoom + 0.14),
          x: `${activeWaypoint.panX}%`,
          y: `${activeWaypoint.panY - 4}%`,
        }
      : cameraMode === 'walkthrough'
        ? {
            rotateX: 6,
            rotateZ: 0,
            scale: Math.max(1.26, altitudeZoom + 0.2),
            x: `${activeWaypoint.panX * 1.4}%`,
            y: `${activeWaypoint.panY * 1.2}%`,
          }
        : {
            rotateX: 14,
            rotateZ: 1,
            scale: altitudeZoom,
            x: `${activeWaypoint.panX}%`,
            y: `${activeWaypoint.panY}%`,
          };

  return (
    <div className="bg-[#0B1426] text-white border border-[#223458] rounded-xl overflow-hidden">
      {/* Header & Camera Mode Switcher */}
      <div className="p-5 sm:p-6 border-b border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B]">
            Aerial Perspective Explorer · Interactive Gimbal
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
            Jodhpur Drone View, Top-Down & 3D Flyover
          </h2>
        </div>

        <div
          role="group"
          aria-label="Select aerial camera angle"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/10 rounded-lg w-fit"
        >
          {[
            { id: 'drone' as const, label: '3D Drone Orbit', icon: Compass },
            { id: 'topdown' as const, label: 'Top-Down Bird’s Eye', icon: Layers },
            { id: 'walkthrough' as const, label: '3D Close Flyover', icon: Eye },
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setCameraMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  cameraMode === mode.id
                    ? 'bg-[#E8C57B] text-[#171A21] font-semibold'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Gimbal Viewport */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: '1200px' }}
        className="relative aspect-[16/10] sm:aspect-[16/8.5] max-h-[540px] w-full overflow-hidden bg-[#060D1A]"
      >
        <motion.div
          style={{
            rotateX: gimbalRotateX,
            rotateY: gimbalRotateY,
            transformStyle: 'preserve-3d',
          }}
          className="w-full h-full will-change-transform"
        >
          <motion.div
            animate={modeTransform}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full h-full will-change-transform"
          >
            <ResilientImage
              src={ASSETS.droneAerial}
              alt="High-altitude sunrise aerial drone view of Jodhpur Blue City and Mehrangarh Fort"
              fallbackTitle="Jodhpur Aerial Drone Panorama"
              className="w-full h-full object-cover object-center"
            />

            {/* Subtle Topographic Elevation Grid Overlay in Top-Down Mode */}
            {cameraMode === 'topdown' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(232,197,123,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,197,123,0.45) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
            )}

            {/* Clickable Aerial Waypoints Pinned on the 3D Terrain */}
            {AERIAL_WAYPOINTS.map((wp) => {
              const selected = wp.id === activeWaypoint.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => setActiveWaypointId(wp.id)}
                  aria-label={`Fly camera to ${wp.title}`}
                  aria-pressed={selected}
                  style={{ left: `${wp.x}%`, top: `${wp.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                >
                  <span
                    className={`flex items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform ${
                      selected
                        ? 'w-8 h-8 bg-[#E8C57B] text-[#171A21] scale-110'
                        : 'w-5 h-5 bg-[#183D7A] text-white hover:scale-125'
                    }`}
                  >
                    {selected && <MapPin className="w-4 h-4" aria-hidden="true" />}
                  </span>
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 -top-8 px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shadow transition-opacity ${
                      selected
                        ? 'bg-[#0B1426]/95 text-[#E8C57B] border border-[#E8C57B]/50 opacity-100'
                        : 'bg-[#0B1426]/85 text-white opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {wp.title}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Bottom Scrim & Camera HUD Strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#091122]/95 via-[#091122]/55 to-transparent"
        />

        <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl space-y-1">
            <p className="font-mono text-[11px] text-[#E8C57B] tabular-nums">
              {activeWaypoint.altitude} · <span className="font-hindi">{activeWaypoint.hindi}</span>
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white">
              {activeWaypoint.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              {activeWaypoint.summary}
            </p>
          </div>

          {/* Interactive Altitude Zoom Slider */}
          <label className="bg-[#0B1426]/85 border border-white/20 rounded-md px-3.5 py-2.5 backdrop-blur-sm flex items-center gap-3 shrink-0">
            <span className="font-mono text-[11px] text-white/80 whitespace-nowrap">
              Altitude Zoom
            </span>
            <input
              type="range"
              min={1.04}
              max={1.34}
              step={0.02}
              value={altitudeZoom}
              onChange={(e) => setAltitudeZoom(Number(e.target.value))}
              aria-label="Adjust aerial camera zoom"
              className="w-24 accent-[#E8C57B]"
            />
            <span className="font-mono text-[11px] text-[#E8C57B] tabular-nums w-10 text-right">
              {Math.round(altitudeZoom * 100)}%
            </span>
          </label>
        </div>
      </div>

      {/* Waypoint Quick-Jump Strip */}
      <div className="p-4 bg-[#081020] border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {AERIAL_WAYPOINTS.map((wp, idx) => {
          const active = wp.id === activeWaypoint.id;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => setActiveWaypointId(wp.id)}
              className={`px-3 py-2.5 rounded-md border text-left transition-colors ${
                active
                  ? 'bg-[#183D7A] border-[#E8C57B] text-white'
                  : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="block font-mono text-[10px] text-[#E8C57B] tabular-nums">
                Waypoint 0{idx + 1}
              </span>
              <span className="block text-xs font-medium truncate mt-0.5">{wp.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

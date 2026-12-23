import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { ASSETS } from '../data/conferenceData';
import { ResilientImage } from './ResilientImage';

type TransitionThemeId = 'cube3d' | 'irisDepth' | 'curtainWipe' | 'spatialTilt' | 'cinematicZoom';

interface ReelSlide {
  id: string;
  tag: string;
  title: string;
  hindi: string;
  caption: string;
  durationSec: number;
  src: string;
}

const REEL_SLIDES: ReelSlide[] = [
  {
    id: 'reel-fort',
    tag: 'Scene 01 · Architectural Horizon',
    title: 'Mehrangarh Fort Overlooking the Blue City',
    hindi: 'मेहरानगढ़ दुर्ग एवं नीली नगरी',
    caption:
      'Golden-hour sandstone ramparts rising 125 metres above Jodhpur’s indigo-painted havelis.',
    durationSec: 5.5,
    src: ASSETS.heroMehrangarh,
  },
  {
    id: 'reel-marble',
    tag: 'Scene 02 · Luminous Stillness',
    title: 'Jaswant Thada Reflected in Desert Morning Light',
    hindi: 'जसवंत थड़ा · मकराना संगमरमर',
    caption:
      'Carved sheets of translucent Makrana marble glowing over serene lakeside gardens.',
    durationSec: 5.5,
    src: ASSETS.jaswantThada,
  },
  {
    id: 'reel-palace',
    tag: 'Scene 03 · Royal Symmetry',
    title: 'Umaid Bhawan Palace & Chittar Hill Gardens',
    hindi: 'उम्मेद भवन पैलेस',
    caption:
      'Twentieth-century Indo-Art Deco craftsmanship sculpted from interlocking golden sandstone.',
    durationSec: 5.5,
    src: ASSETS.umaidBhawan,
  },
  {
    id: 'reel-market',
    tag: 'Scene 04 · Living Craft Economy',
    title: 'Ghanta Ghar Clock Tower & Sardar Market',
    hindi: 'घंटाघर एवं सरदार बाज़ार',
    caption:
      'Bandhej textiles, Mathania spices, lac bangles, and centuries-old Marwar bazaar life.',
    durationSec: 5.5,
    src: ASSETS.sardarMarket,
  },
  {
    id: 'reel-food',
    tag: 'Scene 05 · Culinary Heritage',
    title: 'Authentic Flavours of Royal Marwar',
    hindi: 'जोधपुरी खानपान परंपरा',
    caption:
      'Mirchi Bada, Pyaaz Kachori, Dal Baati Churma, Makhaniya Lassi, and Mawa Kachori.',
    durationSec: 5.5,
    src: ASSETS.culinaryThali,
  },
  {
    id: 'reel-maru',
    tag: 'Scene 06 · Conference Identity',
    title: 'MARU — The Public Health Ambassador of Rajasthan',
    hindi: 'मरू · जनस्वास्थ्य राजदूत',
    caption:
      'Guiding IAPSMCON 2028 delegates across scientific sessions, workshops, and Blue City heritage.',
    durationSec: 5.5,
    src: ASSETS.maruMascot,
  },
];

const TRANSITION_THEMES: { id: TransitionThemeId; label: string }[] = [
  { id: 'cube3d', label: '3D Cube Rotate' },
  { id: 'irisDepth', label: 'Depth Iris Zoom' },
  { id: 'curtainWipe', label: 'Portal Curtain' },
  { id: 'spatialTilt', label: 'Spatial Cross-Tilt' },
  { id: 'cinematicZoom', label: 'Ken Burns Reel' },
];

function getTransitionVariants(mode: TransitionThemeId, direction: number) {
  switch (mode) {
    case 'cube3d':
      return {
        initial: {
          opacity: 0,
          rotateY: direction > 0 ? 55 : -55,
          scale: 0.88,
          x: direction > 0 ? 90 : -90,
        },
        animate: { opacity: 1, rotateY: 0, scale: 1, x: 0 },
        exit: {
          opacity: 0,
          rotateY: direction > 0 ? -55 : 55,
          scale: 0.88,
          x: direction > 0 ? -90 : 90,
        },
      };
    case 'irisDepth':
      return {
        initial: {
          opacity: 0,
          scale: 1.22,
          clipPath: 'circle(14% at 50% 50%)',
        },
        animate: {
          opacity: 1,
          scale: 1,
          clipPath: 'circle(85% at 50% 50%)',
        },
        exit: {
          opacity: 0,
          scale: 0.92,
          clipPath: 'circle(10% at 50% 50%)',
        },
      };
    case 'curtainWipe':
      return {
        initial: {
          opacity: 0.35,
          clipPath:
            direction > 0
              ? 'inset(0% 0% 0% 100%)'
              : 'inset(0% 100% 0% 0%)',
          scale: 1.08,
        },
        animate: {
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
        },
        exit: {
          opacity: 0.25,
          clipPath:
            direction > 0
              ? 'inset(0% 100% 0% 0%)'
              : 'inset(0% 0% 0% 100%)',
          scale: 0.96,
        },
      };
    case 'spatialTilt':
      return {
        initial: {
          opacity: 0,
          rotateX: 22,
          rotateZ: direction > 0 ? 3 : -3,
          y: 45,
          scale: 0.92,
        },
        animate: { opacity: 1, rotateX: 0, rotateZ: 0, y: 0, scale: 1 },
        exit: {
          opacity: 0,
          rotateX: -18,
          rotateZ: direction > 0 ? -3 : 3,
          y: -35,
          scale: 0.94,
        },
      };
    case 'cinematicZoom':
    default:
      return {
        initial: { opacity: 0, scale: 1.12 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.96 },
      };
  }
}

/**
 * Interactive 3D Photo & Motion-Reel Showcase supporting 5 live switchable
 * Scrolltide / MotionSites transition engines, Ken Burns slow camera pan, and reel controls.
 */
export function CinematicReelStage() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [transitionMode, setTransitionMode] = useState<TransitionThemeId>('cube3d');

  useEffect(() => {
    if (!isPlaying) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % REEL_SLIDES.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [isPlaying, transitionMode]);

  const go = (nextIndex: number) => {
    setDirection(nextIndex >= index ? 1 : -1);
    setIndex((nextIndex + REEL_SLIDES.length) % REEL_SLIDES.length);
  };

  const active = REEL_SLIDES[index];
  const variants = getTransitionVariants(transitionMode, direction);

  return (
    <div className="bg-[#0B1426] text-white border border-[#223458] rounded-xl overflow-hidden">
      {/* Top Control Header */}
      <div className="p-5 sm:p-6 border-b border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B]">
            Cinematic Photo & Motion Reel · Live 3D Transitions
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-0.5">
            Experience Jodhpur in Motion
          </h2>
        </div>

        {/* 5 Live Switchable 3D Transition Themes */}
        <div
          role="group"
          aria-label="Select 3D photo transition style"
          className="flex flex-wrap items-center gap-1 p-1 bg-white/10 rounded-lg w-fit"
        >
          {TRANSITION_THEMES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setTransitionMode(mode.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                transitionMode === mode.id
                  ? 'bg-[#E8C57B] text-[#171A21] font-semibold'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3D Stage Viewport */}
      <div
        className="relative aspect-[16/9] max-h-[520px] w-full overflow-hidden bg-[#060C18]"
        style={{ perspective: '1300px' }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${active.id}-${transitionMode}`}
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="absolute inset-0 will-change-transform"
          >
            {/* Subtle Ken Burns Continuous Camera Drift */}
            <motion.div
              initial={{ scale: 1.02 }}
              animate={{ scale: isPlaying ? 1.09 : 1.02 }}
              transition={{ duration: 5.4, ease: 'linear' }}
              className="w-full h-full will-change-transform"
            >
              <ResilientImage
                src={active.src}
                alt={active.title}
                fallbackTitle={active.title}
                className="w-full h-full object-cover object-center"
              />
            </motion.div>

            {/* Measured Contrast Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#091122]/95 via-[#091122]/35 to-transparent"
            />

            {/* Scene Metadata Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#E8C57B] font-mono">
                  <span>{active.tag}</span>
                  <span aria-hidden="true">/</span>
                  <span className="font-hindi text-white/85">{active.hindi}</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                  {active.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {active.caption}
                </p>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="Previous scene"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-white/25 bg-black/35 text-white hover:bg-white/15 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause motion reel' : 'Play motion reel'}
                  className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-md border border-[#E8C57B]/60 bg-[#E8C57B]/15 text-[#E8C57B] hover:bg-[#E8C57B]/25 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      Pause Reel
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Play Reel
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="Next scene"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-white/25 bg-black/35 text-white hover:bg-white/15 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Live Reel Progress Hairline */}
        {isPlaying && (
          <motion.div
            key={`bar-${index}-${transitionMode}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 5.2, ease: 'linear' }}
            style={{ transformOrigin: '0% 50%' }}
            className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#E8C57B] z-20"
          />
        )}
      </div>

      {/* Thumbnail Scene Selector Rail */}
      <div className="p-4 bg-[#081020] grid grid-cols-3 sm:grid-cols-6 gap-2.5 border-t border-white/10">
        {REEL_SLIDES.map((slide, idx) => {
          const isCurrent = idx === index;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => go(idx)}
              aria-label={`Jump to ${slide.title}`}
              className={`group relative rounded-md overflow-hidden border transition-all text-left ${
                isCurrent
                  ? 'border-[#E8C57B] ring-1 ring-[#E8C57B]'
                  : 'border-white/15 opacity-65 hover:opacity-100'
              }`}
            >
              <div className="aspect-[16/10] bg-[#101C33]">
                <ResilientImage
                  src={slide.src}
                  alt={slide.title}
                  fallbackTitle={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="block px-2 py-1 text-[10px] font-mono text-white/90 truncate bg-[#0B1426]">
                0{idx + 1}. {slide.title.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

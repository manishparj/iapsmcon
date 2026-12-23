import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { FAMOUS_JODHPUR_HIGHLIGHTS } from '../data/conferenceData';
import type { NavSection, PortalSubTab } from './OverviewView';
import { ResilientImage } from './ResilientImage';
import { MagneticButton } from './SpatialMotion';

interface FamousJodhpurShowcaseProps {
  onNavigate: (section: NavSection, portalTab?: PortalSubTab) => void;
}

export function FamousJodhpurShowcase({ onNavigate }: FamousJodhpurShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 150, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 150, damping: 24 });

  // True multi-layer 3D parallax (stage tilt + background counter-shift + floating text shift)
  const stageRotateX = useTransform(smoothY, [0, 1], [6.5, -6.5]);
  const stageRotateY = useTransform(smoothX, [0, 1], [-8, 8]);
  const bgParallaxX = useTransform(smoothX, [0, 1], ['2.5%', '-2.5%']);
  const bgParallaxY = useTransform(smoothY, [0, 1], ['2.5%', '-2.5%']);
  const fgParallaxX = useTransform(smoothX, [0, 1], ['-10px', '10px']);
  const fgParallaxY = useTransform(smoothY, [0, 1], ['-8px', '8px']);
  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);

  const specularBeam = useMotionTemplate`radial-gradient(560px circle at ${glareX}% ${glareY}%, rgba(232, 197, 123, 0.24), rgba(24, 61, 122, 0.06) 45%, transparent 72%)`;

  const total = FAMOUS_JODHPUR_HIGHLIGHTS.length;
  const activeItem = FAMOUS_JODHPUR_HIGHLIGHTS[activeIndex];

  const goTo = (nextIdx: number) => {
    const wrapped = (nextIdx + total) % total;
    setDirection(nextIdx >= activeIndex ? 1 : -1);
    setActiveIndex(wrapped);
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, total]);

  const handleStageMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleStageLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const slideMotion = {
    initial: {
      opacity: 0,
      x: direction > 0 ? '6%' : '-6%',
      scale: 0.98,
    },
    animate: {
      opacity: 1,
      x: '0%',
      scale: 1,
    },
    exit: {
      opacity: 0,
      x: direction > 0 ? '-6%' : '6%',
      scale: 0.98,
    },
  };

  return (
    <section className="max-w-6xl mx-auto px-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[#E0D8C8] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
            Host City Spotlight · Sun City & Blue City
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171A21] mt-1">
            What Makes Jodhpur World-Famous
          </h2>
          <p className="text-sm text-[#525866] mt-1 max-w-2xl">
            Explore six iconic landmarks, crafts, and flavours of Marwar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MagneticButton
            onClick={() => onNavigate('jodhpur')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Full Jodhpur Guide
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </MagneticButton>
        </div>
      </div>

      {/* Main 3D Interactive Stage + Layered Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left 8 Cols: Multi-Plane 3D Cinema Stage */}
        <div className="lg:col-span-8" style={{ perspective: '1700px' }}>
          <motion.div
            ref={stageRef}
            onMouseMove={handleStageMove}
            onMouseLeave={handleStageLeave}
            style={{
              rotateX: stageRotateX,
              rotateY: stageRotateY,
              transformStyle: 'preserve-3d',
            }}
            className="relative rounded-2xl overflow-hidden border border-[#24324E] bg-[#0A1326] min-h-[430px] sm:min-h-[480px] h-full shadow-2xl will-change-transform"
          >
            {/* Animated 3D Transitioning 4K Photo Plane */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeItem.id}
                initial={slideMotion.initial}
                animate={slideMotion.animate}
                exit={slideMotion.exit}
                transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="absolute inset-0 will-change-transform"
              >
                {/* Parallax Counter-Shifted 4K Image with Slow Living Ken Burns Drift */}
                <motion.div
                  style={{ x: bgParallaxX, y: bgParallaxY }}
                  className="absolute -inset-6 will-change-transform"
                >
                  <motion.div
                    initial={{ scale: 1.03 }}
                    animate={{ scale: 1.12 }}
                    transition={{ duration: 6.5, ease: 'easeOut' }}
                    className="w-full h-full will-change-transform"
                  >
                    <ResilientImage
                      src={activeItem.image}
                      alt={`${activeItem.title} in Jodhpur, Rajasthan`}
                      fallbackTitle={activeItem.title}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </motion.div>

                {/* Deep Cinema Gradient & Golden Rim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#070E1D]/95 via-[#070E1D]/45 to-[#070E1D]/20"
                />
              </motion.div>
            </AnimatePresence>

            {/* Cursor-Tracking 4K Volumetric Specular Light Beam */}
            <motion.div
              aria-hidden="true"
              style={{ background: specularBeam }}
              className="pointer-events-none absolute inset-0 z-10"
            />

            {/* Subtle Jharokha Cinema Frame Lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 border border-[#E8C57B]/25 rounded-xl z-10"
            />

            {/* Top Transport Bar inside Stage */}
            <div className="relative z-20 p-5 sm:p-6 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 bg-black/45 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-md text-[11px] font-mono text-[#E8C57B] tabular-nums">
                <span>
                  0{activeIndex + 1} / 0{total}
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="text-white/90">{activeItem.badge}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause auto tour' : 'Resume auto tour'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium bg-black/45 hover:bg-black/65 backdrop-blur-md text-white border border-white/20 rounded-md transition-colors"
                >
                  {autoPlay ? (
                    <>
                      <Pause className="w-3 h-3 text-[#E8C57B]" aria-hidden="true" />
                      Auto
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 text-[#E8C57B]" aria-hidden="true" />
                      Paused
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIndex - 1)}
                  aria-label="Previous Jodhpur icon"
                  className="p-1.5 bg-black/45 hover:bg-black/70 backdrop-blur-md text-white border border-white/20 rounded-md transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIndex + 1)}
                  aria-label="Next Jodhpur icon"
                  className="p-1.5 bg-black/45 hover:bg-black/70 backdrop-blur-md text-white border border-white/20 rounded-md transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Floating Foreground 3D Elevated Caption Deck */}
            <motion.div
              style={{ x: fgParallaxX, y: fgParallaxY, transform: 'translateZ(36px)' }}
              className="relative z-20 mt-auto px-6 sm:px-8 pb-6 sm:pb-8 pt-24"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-2.5 text-white max-w-2xl"
                >
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-hindi text-[#E8C57B] text-sm font-medium">
                      {activeItem.hindiTitle}
                    </span>
                    <span aria-hidden="true" className="text-white/40">
                      /
                    </span>
                    <span className="font-mono text-white/90 tabular-nums">{activeItem.stat}</span>
                  </div>

                  <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-white leading-tight drop-shadow">
                    {activeItem.title}
                  </h3>

                  <p className="text-sm sm:text-base font-medium text-[#F5DFB0]">
                    {activeItem.tagline}
                  </p>

                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {activeItem.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Smooth Auto-Play Cinema Progress Bar */}
              <div className="mt-5 h-1 w-full bg-white/15 rounded-full overflow-hidden">
                <motion.div
                  key={`${activeItem.id}-${autoPlay}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: autoPlay ? 1 : 0.35 }}
                  transition={{ duration: autoPlay ? 5.2 : 0.3, ease: 'linear' }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="h-full bg-gradient-to-r from-[#E8C57B] via-[#FFF1CC] to-[#0E6B6B]"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Right 4 Cols: Tactile 3D Selector Cards */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-2.5">
          {FAMOUS_JODHPUR_HIGHLIGHTS.map((item, idx) => {
            const selected = idx === activeIndex;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => goTo(idx)}
                whileHover={{ x: 5, scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center gap-3.5 ${
                  selected
                    ? 'bg-[#183D7A] text-white border-[#E8C57B] shadow-lg'
                    : 'bg-white text-[#171A21] border-[#E0D8C8] hover:border-[#183D7A]'
                }`}
              >
                <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 border border-white/25 bg-[#0D172A]">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      selected ? 'scale-110' : ''
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        selected ? 'text-[#E8C57B]' : 'text-[#0E6B6B]'
                      }`}
                    >
                      0{idx + 1} · {item.stat}
                    </span>
                  </div>
                  <p className="font-serif text-[15px] font-semibold truncate mt-0.5">
                    {item.title}
                  </p>
                  <p
                    className={`text-[11px] truncate ${
                      selected ? 'text-white/80' : 'text-[#525866]'
                    }`}
                  >
                    {item.hindiTitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

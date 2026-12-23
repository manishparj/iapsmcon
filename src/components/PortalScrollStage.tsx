import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Compass } from 'lucide-react';
import { ASSETS } from '../data/conferenceData';
import type { NavSection, PortalSubTab } from './OverviewView';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { ResilientImage } from './ResilientImage';
import { MagneticButton } from './SpatialMotion';

interface PortalScrollStageProps {
  onNavigate: (section: NavSection, portalTab?: PortalSubTab) => void;
}

const CHAPTERS = [
  {
    id: 'heritage',
    index: '01',
    label: 'The Portal to Marwar',
    eyebrow: 'Jodhpur · Founded 1459 CE',
    title: 'Step Through Five Centuries of Sandstone & Indigo',
    copy: 'Mehrangarh rises 125 metres above the Blue City—welcoming India’s public health community to a host city where living heritage frames modern discourse.',
  },
  {
    id: 'science',
    index: '02',
    label: 'Science Meets Tomorrow',
    eyebrow: 'ICMR–NIHR Jodhpur · February 2028',
    title: 'Ten Scientific Tracks, One National Public Health Horizon',
    copy: 'From climate and desert resilience to AI epidemiology, implementation science, and One Health, IAPSMCON 2028 convenes 2,000+ researchers, clinicians, and scholars.',
  },
  {
    id: 'maru',
    index: '03',
    label: 'Meet MARU Ambassador',
    eyebrow: 'Public Health Ambassador of Rajasthan',
    title: 'Hospitality, Academic Rigour & Cultural Warmth',
    copy: 'Guided by MARU across digital QR passes, pre-conference skill workshops, heritage trails, and traditional Marwar evenings.',
  },
];

/**
 * Scrolltide-inspired sticky 3D Portal Doorway scrollytelling stage.
 * As visitors scroll through the vertical track, the sculpted architectural portal expands
 * smoothly in 3D perspective while cross-fading three spatial narrative chapters.
 */
export function PortalScrollStage({ onNavigate }: PortalScrollStageProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [manualChapter, setManualChapter] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // 3D Portal frame expansion & tilt
  const portalScale = useTransform(smooth, [0, 0.35, 1], [0.88, 1.0, 1.04]);
  const portalRotateX = useTransform(smooth, [0, 0.3, 1], [8, 0, -2]);
  const portalRadius = useTransform(smooth, [0, 0.45], [24, 12]);
  const bgScale = useTransform(smooth, [0, 1], [1.02, 1.18]);

  // Chapter opacities & Z-feel vertical glides
  const ch1Opacity = useTransform(smooth, [0, 0.24, 0.34], [1, 1, 0]);
  const ch1Y = useTransform(smooth, [0, 0.34], [0, -32]);

  const ch2Opacity = useTransform(smooth, [0.28, 0.4, 0.62, 0.72], [0, 1, 1, 0]);
  const ch2Y = useTransform(smooth, [0.28, 0.4, 0.72], [32, 0, -32]);

  const ch3Opacity = useTransform(smooth, [0.66, 0.78, 1], [0, 1, 1]);
  const ch3Y = useTransform(smooth, [0.66, 0.8], [32, 0]);

  const progressWidth = useTransform(smooth, [0, 1], ['0%', '100%']);

  const jumpToChapter = (idx: number) => {
    setManualChapter(idx);
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const absoluteTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetFraction = idx === 0 ? 0.06 : idx === 1 ? 0.5 : 0.92;
    window.scrollTo({
      top: absoluteTop + scrollable * targetFraction,
      behavior: 'smooth',
    });
    window.setTimeout(() => setManualChapter(null), 900);
  };

  return (
    <section
      ref={trackRef}
      aria-label="Cinematic 3D portal journey into IAPSMCON 2028 Jodhpur"
      className="relative h-[220vh] bg-[#0B1426] border-y border-[#1E2E4E]"
    >
      <div
        className="sticky top-16 h-[calc(100vh-4rem)] min-h-[540px] max-h-[780px] flex items-center justify-center overflow-hidden px-4 sm:px-8 py-6"
        style={{ perspective: '1300px' }}
      >
        {/* Interactive Fluid Canvas Backdrop */}
        <div className="absolute inset-0 z-0 opacity-85">
          <AmbientDesertCanvas />
        </div>

        {/* Expanding 3D Architectural Portal Window */}
        <motion.div
          style={{
            scale: portalScale,
            rotateX: portalRotateX,
            borderRadius: portalRadius,
            transformStyle: 'preserve-3d',
          }}
          className="relative z-10 w-full max-w-6xl h-full max-h-[620px] overflow-hidden border border-[#E8C57B]/35 shadow-2xl bg-[#0F1B33] will-change-transform"
        >
          {/* Parallax Image Layer */}
          <motion.div
            style={{ scale: bgScale }}
            className="absolute inset-0 will-change-transform"
          >
            <ResilientImage
              src={ASSETS.heroMehrangarh}
              alt="Mehrangarh Fort rising above Jodhpur Blue City"
              fallbackTitle="Mehrangarh Fort & Marwar Horizon"
              className="w-full h-full object-cover object-center opacity-55"
            />
          </motion.div>

          {/* Architectural Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A1326]/92 via-[#0A1326]/72 to-[#0A1326]/45"
          />

          {/* Top Chapter Rail inside Portal */}
          <div className="relative z-20 px-6 sm:px-10 pt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className={`font-mono transition-colors whitespace-nowrap shrink-0 ${
                    manualChapter === idx
                      ? 'text-[#E8C57B] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {ch.index}. {ch.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[#E8C57B]/85 hidden sm:inline">
              Scroll to traverse 3D chapters
            </span>
          </div>

          {/* 3 Cross-Fading 3D Depth Chapters */}
          <div className="relative z-20 h-[calc(100%-96px)] px-6 sm:px-10 flex items-center">
            {/* Chapter 1 */}
            <motion.div
              style={{ opacity: ch1Opacity, y: ch1Y }}
              className="absolute inset-x-6 sm:inset-x-10 max-w-2xl space-y-4 pointer-events-auto"
            >
              <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B]">
                01 / {CHAPTERS[0].eyebrow}
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                {CHAPTERS[0].title}
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                {CHAPTERS[0].copy}
              </p>
            </motion.div>

            {/* Chapter 2 */}
            <motion.div
              style={{ opacity: ch2Opacity, y: ch2Y }}
              className="absolute inset-x-6 sm:inset-x-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pointer-events-none"
            >
              <div className="lg:col-span-7 space-y-4">
                <p className="font-mono text-xs uppercase tracking-widest text-[#7BD4D0]">
                  02 / {CHAPTERS[1].eyebrow}
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                  {CHAPTERS[1].title}
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  {CHAPTERS[1].copy}
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                {[
                  { num: '2,000+', label: 'National & Global Delegates' },
                  { num: '10', label: 'Scientific Tracks' },
                  { num: '4 Days', label: 'Workshops & Plenaries' },
                  { num: '7', label: 'National Awards & Quiz' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-4"
                  >
                    <p className="font-mono text-2xl font-semibold text-[#E8C57B] tabular-nums">
                      {stat.num}
                    </p>
                    <p className="text-xs text-white/85 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Chapter 3 */}
            <motion.div
              style={{ opacity: ch3Opacity, y: ch3Y }}
              className="absolute inset-x-6 sm:inset-x-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-7 space-y-5">
                <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B]">
                  03 / {CHAPTERS[2].eyebrow}
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
                  {CHAPTERS[2].title}
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  {CHAPTERS[2].copy}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <MagneticButton
                    onClick={() => onNavigate('jodhpur')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#171A21] bg-[#E8C57B] hover:bg-[#DFB660] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    Enter Explore Jodhpur
                  </MagneticButton>
                  <MagneticButton
                    onClick={() => onNavigate('portal', 'registration')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-medium text-white border border-white/40 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
                  >
                    Delegate Registration
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </MagneticButton>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-5 justify-end">
                <div className="w-60 h-60 rounded-xl overflow-hidden border-2 border-[#E8C57B]/50 shadow-2xl bg-[#FAF8F4]">
                  <ResilientImage
                    src={ASSETS.maruMascot}
                    alt="MARU mascot ambassador for IAPSMCON 2028"
                    fallbackTitle="MARU — Rajasthan"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom Hairline Scrub Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
            <motion.div
              style={{ width: progressWidth }}
              className="h-full bg-gradient-to-r from-[#E8C57B] via-[#7BD4D0] to-white"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

import { useRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ASSETS } from '../data/conferenceData';
import { ResilientImage } from './ResilientImage';

/**
 * 1. Hairline scroll progress rail anchored cleanly below the top navigation bar.
 */
export function ScrollProgressRibbon() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-16 lg:top-[105px] left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#183D7A] via-[#E8C57B] to-[#0E6B6B] z-50 pointer-events-none"
    />
  );
}

/**
 * 2. Kinetic Split-Word 3D Optical Rack-Focus Headline.
 */
interface KineticHeadlineProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2';
}

export function KineticHeadline({
  text,
  className = '',
  as = 'h1',
}: KineticHeadlineProps) {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className} style={{ perspective: '1000px' }}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0 py-0.5"
        >
          <motion.span
            initial={{ y: '108%', rotateX: 34, opacity: 0, filter: 'blur(5px)' }}
            animate={{ y: '0%', rotateX: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{
              duration: 0.68,
              delay: idx * 0.055,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ transformOrigin: '50% 100%' }}
            className="inline-block will-change-transform"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * 3. Magnetic Spring CTA Button with tactile 3D spring physics.
 */
interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  type = 'button',
  onClick,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 320, damping: 20 });
  const springY = useSpring(y, { stiffness: 320, damping: 20 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(dx);
    y.set(dy);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`will-change-transform ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}

/**
 * 4. Interactive 3D perspective tilt card with spring physics and specular 4K desert-gold sheen.
 */
interface SpatialTiltCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export function SpatialTiltCard({
  children,
  className = '',
  intensity = 7,
}: SpatialTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 210, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 210, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [intensity, -intensity]);
  const rotateY = useTransform(smoothX, [0, 1], [-intensity, intensity]);
  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);

  const glareBackground = useMotionTemplate`radial-gradient(460px circle at ${glareX}% ${glareY}%, rgba(232, 197, 123, 0.22), rgba(24, 61, 122, 0.04) 45%, transparent 70%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: '1250px' }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ y: -3 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full will-change-transform transition-shadow duration-300 hover:shadow-xl ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glareBackground }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] z-20 opacity-90"
        />
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 5. 4K Optical Rack-Focus Scroll Reveal (3D pitch + depth settling into sharp focus).
 */
interface ScrollReveal3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function ScrollReveal3D({
  children,
  className = '',
  delay = 0,
}: ScrollReveal3DProps) {
  return (
    <div style={{ perspective: '1300px' }} className={className}>
      <motion.div
        initial={{ opacity: 0, y: 34, rotateX: 10, scale: 0.968, filter: 'blur(5px)' }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          duration: 0.72,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformOrigin: '50% 100%' }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 6. Cinematic 3D Tab Scene Switcher (optical rack-focus + depth transition across tabs on all pages).
 */
interface CinematicTabStageProps {
  sceneKey: string;
  children: ReactNode;
  className?: string;
}

export function CinematicTabStage({
  sceneKey,
  children,
  className = '',
}: CinematicTabStageProps) {
  return (
    <div className={className}>
      <AnimatePresence mode="wait">
        <motion.div
          key={sceneKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * 7. 4K Multi-Plane Cinematic Parallax Hero Banner (used across all 5 conference pages).
 *    Combines scroll depth, subtle pointer 3D parallax, slow living Ken Burns drift,
 *    volumetric desert-gold light sweep, and architectural Jharokha framing.
 */
interface SpatialParallaxBannerProps {
  background: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SpatialParallaxBanner({
  background,
  children,
  className = '',
}: SpatialParallaxBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
  });

  // Pointer-reactive subtle 3D cinema camera drift
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const smoothPtrX = useSpring(pointerX, { stiffness: 75, damping: 22 });
  const smoothPtrY = useSpring(pointerY, { stiffness: 75, damping: 22 });

  const camShiftX = useTransform(smoothPtrX, [0, 1], ['1.8%', '-1.8%']);
  const camShiftY = useTransform(smoothPtrY, [0, 1], ['1.5%', '-1.5%']);
  const lightX = useTransform(smoothPtrX, [0, 1], [15, 85]);
  const lightY = useTransform(smoothPtrY, [0, 1], [15, 75]);
  const volumetricGlow = useMotionTemplate`radial-gradient(680px circle at ${lightX}% ${lightY}%, rgba(232, 197, 123, 0.16), rgba(14, 107, 107, 0.06) 45%, transparent 72%)`;

  const bgScale = useTransform(smoothProgress, [0, 1], [1.04, 1.2]);
  const bgY = useTransform(smoothProgress, [0, 1], ['0%', '18%']);
  const contentY = useTransform(smoothProgress, [0, 1], ['0%', '-12%']);
  const contentOpacity = useTransform(smoothProgress, [0, 0.88], [1, 0.25]);
  const archScale = useTransform(smoothProgress, [0, 1], [1, 1.12]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set((e.clientX - rect.left) / rect.width);
    pointerY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Living 4K Background Plane with Scroll + Pointer Parallax & Gentle Breathing Drift */}
      <motion.div
        style={{ scale: bgScale, y: bgY, x: camShiftX }}
        className="absolute -inset-4 will-change-transform"
      >
        <motion.div
          style={{ y: camShiftY }}
          animate={{ scale: [1, 1.045, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full h-full will-change-transform"
        >
          {background}
        </motion.div>
      </motion.div>

      {/* Volumetric Golden-Hour Cinema Light Beam */}
      <motion.div
        aria-hidden="true"
        style={{ background: volumetricGlow }}
        className="pointer-events-none absolute inset-0 z-[5]"
      />

      {/* Architectural Marwar Jharokha Portal Frame */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1440 640"
        preserveAspectRatio="none"
        style={{ scale: archScale }}
        className="pointer-events-none absolute inset-0 w-full h-full z-[6] opacity-30 will-change-transform"
      >
        <path
          d="M 40 640 L 40 180 C 40 90, 260 40, 720 18 C 1180 40, 1400 90, 1400 180 L 1400 640"
          fill="none"
          stroke="#E8C57B"
          strokeWidth="1.25"
        />
        <path
          d="M 72 640 L 72 195 C 72 114, 276 66, 720 46 C 1164 66, 1368 114, 1368 195 L 1368 640"
          fill="none"
          stroke="#E8C57B"
          strokeWidth="0.65"
          strokeDasharray="6 6"
        />
      </motion.svg>

      {/* Foreground Content Layer */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 8. Self-drawing Marwar Fort & Arch horizon divider triggered on scroll.
 */
export function SelfDrawingHeritageDivider() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-2" aria-hidden="true">
      <svg
        viewBox="0 0 1120 44"
        fill="none"
        className="w-full h-9 text-[#B07C25]"
        preserveAspectRatio="xMidYMid meet"
      >
        <motion.path
          d="M 0 36 L 460 36 C 495 36 510 10 560 4 C 610 10 625 36 660 36 L 1120 36"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.25 }}
          whileInView={{ pathLength: 1, opacity: 0.8 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.circle
          cx="560"
          cy="22"
          r="3.5"
          stroke="#183D7A"
          strokeWidth="1.25"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 0.9 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.45 }}
        />
      </svg>
    </div>
  );
}

/**
 * 9. Continuous 3D Heritage Photo Filmstrip (MotionSites kinetic gallery ribbon).
 */
const FILMSTRIP_ITEMS = [
  { title: 'Mehrangarh Fort', sub: '1459 CE · Blue City', src: ASSETS.heroMehrangarh },
  { title: 'Jaswant Thada', sub: 'Makrana Marble', src: ASSETS.jaswantThada },
  { title: 'Umaid Bhawan Palace', sub: 'Chittar Sandstone', src: ASSETS.umaidBhawan },
  { title: 'Ghanta Ghar & Sardar Market', sub: 'Living Crafts', src: ASSETS.sardarMarket },
  { title: 'Taste of Jodhpur', sub: 'Marwari Cuisine', src: ASSETS.culinaryThali },
  { title: 'MARU Ambassador', sub: 'IAPSMCON 2028', src: ASSETS.maruMascot },
];

export function KineticPhotoMarquee() {
  const doubled = [...FILMSTRIP_ITEMS, ...FILMSTRIP_ITEMS];

  return (
    <div
      aria-label="Continuous Jodhpur heritage visual showcase"
      className="relative overflow-hidden py-5 border-y border-[#E0D8C8] bg-[#F4EFE5]"
    >
      <motion.div
        className="flex gap-5 w-max will-change-transform"
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          repeat: Infinity,
          duration: 36,
          ease: 'linear',
        }}
      >
        {doubled.map((item, idx) => (
          <motion.div
            key={`${item.title}-${idx}`}
            whileHover={{ y: -6, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="w-64 sm:w-72 shrink-0 bg-white border border-[#E0D8C8] rounded-lg overflow-hidden group shadow-sm hover:shadow-xl"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#EFEAE0]">
              <ResilientImage
                src={item.src}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            <div className="px-3.5 py-2.5 flex items-baseline justify-between gap-2">
              <p className="font-serif text-sm font-semibold text-[#171A21] truncate">
                {item.title}
              </p>
              <span className="text-[11px] text-[#525866] whitespace-nowrap shrink-0">
                {item.sub}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ASSETS } from '../data/conferenceData';
import { ResilientImage } from './ResilientImage';

interface ShowcaseSlide {
  id: string;
  eyebrow: string;
  title: string;
  hindi: string;
  caption: string;
  image: string;
}

const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'mehrangarh',
    eyebrow: '01 · Hilltop Fortress · 1459 CE',
    title: 'Mehrangarh Fort & Blue City',
    hindi: 'मेहरानगढ़ दुर्ग',
    caption: 'Towering sandstone ramparts crowning Jodhpur’s indigo-painted historic quarters.',
    image: ASSETS.heroMehrangarh,
  },
  {
    id: 'jaswant',
    eyebrow: '02 · Makrana Marble · 1899 CE',
    title: 'Jaswant Thada Cenotaph',
    hindi: 'जसवंत थड़ा',
    caption: 'Translucent carved white marble reflected in serene morning hillside waters.',
    image: ASSETS.jaswantThada,
  },
  {
    id: 'umaid',
    eyebrow: '03 · Indo-Art Deco · Chittar Hill',
    title: 'Umaid Bhawan Palace',
    hindi: 'उम्मेद भवन पैलेस',
    caption: 'Monumental golden Chittar sandstone dome, royal museum, and terraced gardens.',
    image: ASSETS.umaidBhawan,
  },
  {
    id: 'market',
    eyebrow: '04 · Living Craft Bazaar',
    title: 'Ghanta Ghar & Sardar Market',
    hindi: 'घंटाघर एवं सरदार बाज़ार',
    caption: 'Mathania spices, Bandhej textiles, lac bangles, and centuries-old Marwar trade.',
    image: ASSETS.sardarMarket,
  },
  {
    id: 'cuisine',
    eyebrow: '05 · Gastronomic Heritage',
    title: 'A Taste of Jodhpur',
    hindi: 'जोधपुरी व्यंजन',
    caption: 'Mirchi Bada, Pyaaz Kachori, Dal Baati Churma, Makhaniya Lassi, and Mawa Kachori.',
    image: ASSETS.culinaryThali,
  },
  {
    id: 'akshardham',
    eyebrow: '06 · Sandstone Temple · Soorsagar',
    title: 'Akshardham (BAPS Mandir)',
    hindi: 'अक्षरधाम मंदिर',
    caption: 'Intricately carved Jodhpur sandstone shikhars, tranquil lawns, and luminous evening aarti.',
    image: ASSETS.akshardhamShikhars,
  },
  {
    id: 'maru',
    eyebrow: '07 · Official Mascot Concept',
    title: 'MARU — Rajasthan Ambassador',
    hindi: 'मरू — जनस्वास्थ्य दूत',
    caption: 'Welcoming IAPSMCON 2028 delegates with Marwar hospitality and scientific pride.',
    image: ASSETS.maruMascot,
  },
];

/**
 * Interactive 3D Coverflow / Depth-Stacking Showcase Deck (MotionSites-style 3D stage).
 * Side slides rotate in Y-axis Z-depth space; clicking any card or arrow orbits it cleanly to center.
 */
export function SpatialDeckGallery() {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () =>
    setActiveIndex((i) => (i - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length);
  const next = () => setActiveIndex((i) => (i + 1) % SHOWCASE_SLIDES.length);

  const getOffset = (idx: number) => {
    const total = SHOWCASE_SLIDES.length;
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const activeSlide = SHOWCASE_SLIDES[activeIndex];

  return (
    <div className="bg-[#0F1B33] text-white border border-[#223458] rounded-xl overflow-hidden p-6 sm:p-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B]">
            Interactive 3D Visual Carousel
          </p>
          <h2 className="font-serif text-3xl font-semibold text-white">
            Jodhpur in Three Dimensions
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous showcase slide"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="font-mono text-xs text-white/75 px-2 tabular-nums">
            0{activeIndex + 1} / 0{SHOWCASE_SLIDES.length}
          </span>
          <button
            type="button"
            onClick={next}
            aria-label="Next showcase slide"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 3D Perspective Orbit Stage */}
      <div
        className="relative h-[320px] sm:h-[380px] flex items-center justify-center overflow-hidden"
        style={{ perspective: '1200px' }}
      >
        {SHOWCASE_SLIDES.map((slide, idx) => {
          const offset = getOffset(idx);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const isVisible = abs <= 2;

          return (
            <motion.button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Focus ${slide.title}`}
              aria-pressed={isCenter}
              initial={false}
              animate={{
                x: offset * 240,
                scale: isCenter ? 1 : abs === 1 ? 0.82 : 0.68,
                rotateY: offset * -24,
                opacity: isVisible ? (isCenter ? 1 : abs === 1 ? 0.65 : 0.3) : 0,
                zIndex: 10 - abs,
              }}
              transition={{
                type: 'spring',
                stiffness: 220,
                damping: 26,
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className={`absolute w-[250px] sm:w-[400px] lg:w-[440px] h-[250px] sm:h-[320px] lg:h-[330px] rounded-xl overflow-hidden border text-left focus-visible:outline-none will-change-transform ${
                isCenter
                  ? 'border-[#E8C57B] shadow-2xl cursor-default'
                  : 'border-white/20 cursor-pointer'
              }`}
            >
              <ResilientImage
                src={slide.image}
                alt={slide.title}
                fallbackTitle={slide.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0A1326]/90 via-[#0A1326]/25 to-transparent"
              />
              <div className="absolute bottom-0 left-0 right-0 p-5 space-y-1">
                <p className="font-mono text-[11px] text-[#E8C57B]">{slide.eyebrow}</p>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white">
                    {slide.title}
                  </h3>
                  <span className="font-hindi text-xs text-white/80 shrink-0">{slide.hindi}</span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Active Caption & Quick Jump Dots */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/15">
        <p className="text-sm text-white/85 max-w-2xl">{activeSlide.caption}</p>
        <div className="flex items-center gap-1.5 shrink-0">
          {SHOWCASE_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Select ${s.title}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? 'w-7 bg-[#E8C57B]' : 'w-2 bg-white/30 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

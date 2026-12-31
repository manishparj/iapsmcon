import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  ShoppingBag,
  Train,
  Utensils,
} from 'lucide-react';
import {
  ASSETS,
  DELEGATE_FAQS,
  FAMOUS_JODHPUR_HIGHLIGHTS,
  OFFICIAL_LINKS,
  OFFICIAL_PENDING_NOTICES,
} from '../data/conferenceData';
import {
  ACCOMMODATION_TIERS,
  BEYOND_JODHPUR,
  DELEGATE_ITINERARIES,
  EXTEND_RAJASTHAN,
  FAMOUS_PRODUCTS,
  JODHPUR_HERITAGE_SITES,
  JODHPUR_MARKETS,
  JODHPURI_CUISINE,
  RAJASTHAN_EXPERIENCES,
  VENUE_CONNECTIVITY,
  type CulinaryDish,
  type HeritageSite,
} from '../data/jodhpurData';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { JodhpurInteractiveMap } from './JodhpurInteractiveMap';
import { ResilientImage } from './ResilientImage';
import { SpatialDeckGallery } from './SpatialDeckGallery';
import {
  CinematicTabStage,
  KineticHeadline,
  ScrollReveal3D,
  SelfDrawingHeritageDivider,
  SpatialParallaxBanner,
  SpatialTiltCard,
} from './SpatialMotion';

import type { JodhpurSubTab, TravelFocus } from '../types/navigation';

type JodhpurTab = JodhpurSubTab;

interface ExploreJodhpurViewProps {
  initialTab?: JodhpurSubTab;
  focus?: TravelFocus;
}

const MARU_COMPANION_TIPS: Record<JodhpurTab, { heading: string; tip: string }> = {
  heritage: {
    heading: 'MARU’s Heritage Tip',
    tip: 'Start at Mehrangarh Fort by 09:00 while February skies are crisp, stroll 1 km down to Jaswant Thada, and finish at Toorji Ka Jhalra before sunset.',
  },
  experiences: {
    heading: 'MARU’s Cultural Tip',
    tip: 'Do not miss a live Manganiyar folk performance or the morning Blue City heritage walk—and always respect wildlife and resident privacy in Bishnoi villages.',
  },
  shopping: {
    heading: 'MARU’s Bazaar Tip',
    tip: 'Walk from Ghanta Ghar into Nai Sarak for Bandhej and Mochi Bazaar for Jodhpuri juttis. Compare quality, ask for receipts, and support direct local artisans.',
  },
  cuisine: {
    heading: 'MARU’s Culinary Tip',
    tip: 'Pair crisp morning Pyaaz Kachori or Mirchi Bada with chilled saffron Makhaniya Lassi. International guests can check our dairy, nut, and spice notes on every dish.',
  },
  itineraries: {
    heading: 'MARU’s Planning Tip',
    tip: 'Only have 3 hours between scientific sessions? Pick Option A (Royal Trail) or Option B (Food & Shopping). Staying an extra day? Head to Osian or Bishnoi Village.',
  },
  travel: {
    heading: 'MARU’s Arrival Tip',
    tip: 'Jodhpur Airport and Jodhpur Junction sit 15–25 minutes from central venues. Pack light cottons for sunny afternoons and a shawl for 11°C February evenings.',
  },
};

export function ExploreJodhpurView({
  initialTab = 'heritage',
  focus = 'jodhpur',
}: ExploreJodhpurViewProps) {
  const [activeTab, setActiveTab] = useState<JodhpurTab>(
    focus === 'jodhpur' && initialTab === 'travel' ? 'heritage' : initialTab,
  );
  const [siteFilter, setSiteFilter] = useState<'All' | HeritageSite['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSiteId, setExpandedSiteId] = useState<string>('mehrangarh');
  const [dishFilter, setDishFilter] = useState<'All' | CulinaryDish['category']>('All');
  const [selectedItineraryId, setSelectedItineraryId] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('A');
  const [openFaqId, setOpenFaqId] = useState<string>(DELEGATE_FAQS[0].id);

  useEffect(() => {
    if (focus === 'jodhpur') {
      setActiveTab(initialTab === 'travel' ? 'heritage' : initialTab);
    }
  }, [initialTab, focus]);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JODHPUR_HERITAGE_SITES.filter((site) => {
      if (siteFilter !== 'All' && site.category !== siteFilter) return false;
      if (
        q &&
        !site.name.toLowerCase().includes(q) &&
        !site.history.toLowerCase().includes(q) &&
        !site.suggestedExperience.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [siteFilter, searchQuery]);

  const filteredDishes = useMemo(
    () =>
      dishFilter === 'All'
        ? JODHPURI_CUISINE
        : JODHPURI_CUISINE.filter((d) => d.category === dishFilter),
    [dishFilter],
  );

  const activeItinerary =
    DELEGATE_ITINERARIES.find((item) => item.id === selectedItineraryId) ?? DELEGATE_ITINERARIES[0];
  const maruNote = MARU_COMPANION_TIPS[activeTab];

  const heroEyebrow =
    focus === 'accommodation'
      ? 'Travel & Stay · Accommodation'
      : focus === 'venue'
        ? 'Travel & Stay · How to Reach Venue'
        : 'पधारो म्हारे देश · सूर्यनगरी एवं नीली नगरी जोधपुर';
  const heroTitle =
    focus === 'accommodation'
      ? 'Accommodation'
      : focus === 'venue'
        ? 'How to Reach Venue'
        : 'The Blue City. The Golden Heritage.';
  const heroDesc =
    focus === 'accommodation'
      ? OFFICIAL_PENDING_NOTICES.accommodation
      : focus === 'venue'
        ? OFFICIAL_PENDING_NOTICES.venue
        : 'Founded in 1459 by Rao Jodha as the historic capital of Marwar, Jodhpur invites IAPSMCON 2028 delegates to discover monumental forts, carved stepwells, living folk music, colourful bazaars, and unmistakable Rajasthani hospitality.';

  return (
    <div className="pb-20 space-y-12">
      {/* Focused Travel & Host City Hero Banner */}
      {focus === 'venue' ? (
        <section className="relative overflow-hidden border-b border-[#E0D8C8] bg-[#0D172A]">
          <div className="grid grid-cols-1 sm:grid-cols-3 w-full">
            {[
              {
                src: ASSETS.jodhpurAirport,
                label: 'Jodhpur Airport (JDH)',
                alt: 'Jodhpur Civil Airport sandstone terminal exterior',
              },
              {
                src: ASSETS.jodhpurJunction,
                label: 'Jodhpur Junction (JU)',
                alt: 'Jodhpur Junction Railway Station heritage sandstone facade',
              },
              {
                src: ASSETS.jodhpurBusStand,
                label: 'Central Bus Stand (RSRTC)',
                alt: 'Jodhpur Central Bus Stand terminal with regional buses',
              },
            ].map((panel) => (
              <div
                key={panel.label}
                className="relative aspect-[16/7] sm:aspect-auto sm:h-[340px] lg:h-[380px] w-full overflow-hidden border-b sm:border-b-0 sm:border-r border-white/15 last:border-b-0 last:border-r-0 group"
              >
                <ResilientImage
                  src={panel.src}
                  alt={panel.alt}
                  fallbackTitle={panel.label}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 px-2.5 py-1 rounded bg-[#0B1426]/80 backdrop-blur-sm border border-white/25 text-[11px] font-medium text-white tracking-wide">
                  {panel.label}
                </span>
              </div>
            ))}
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1426]/95 via-[#0B1426]/42 to-transparent"
          />

          <div className="relative sm:absolute sm:inset-x-0 sm:bottom-0 z-10 bg-[#0B1426] sm:bg-transparent">
            <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-2">
              <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium">
                {heroEyebrow}
              </p>
              <KineticHeadline
                as="h1"
                text={heroTitle}
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white max-w-3xl leading-[1.08]"
              />
              <p className="text-xs sm:text-sm md:text-base text-white/90 max-w-2xl leading-relaxed">
                {heroDesc}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <SpatialParallaxBanner
          className={`border-b border-[#E0D8C8] bg-[#0D172A] ${
            focus === 'jodhpur'
              ? 'min-h-[380px]'
              : focus === 'accommodation'
                ? 'min-h-[290px] sm:min-h-[330px]'
                : 'min-h-[260px]'
          } flex items-end`}
          background={
            <>
              <ResilientImage
                src={focus === 'accommodation' ? ASSETS.accommodationBanner : ASSETS.umaidBhawan}
                alt={
                  focus === 'accommodation'
                    ? 'Heritage hotel courtyard illuminated at twilight in Jodhpur, Rajasthan'
                    : 'Umaid Bhawan Palace in Jodhpur bathed in golden hour Rajasthan sunlight'
                }
                fallbackTitle={heroTitle}
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className={
                  focus === 'accommodation'
                    ? 'absolute inset-0 bg-gradient-to-t from-[#081022]/94 via-[#081022]/45 to-[#081022]/15'
                    : 'absolute inset-0 bg-gradient-to-t from-[#0B1426]/95 via-[#0B1426]/55 to-[#0B1426]/20'
                }
              />
              {focus === 'jodhpur' && (
                <div className="absolute inset-0 z-[4] opacity-75">
                  <AmbientDesertCanvas />
                </div>
              )}
            </>
          }
        >
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-3">
            <p
              className={`tracking-widest text-[#E8C57B] font-medium ${
                focus === 'jodhpur' ? 'font-hindi text-sm' : 'font-mono text-xs uppercase'
              }`}
            >
              {heroEyebrow}
            </p>
            <KineticHeadline
              as="h1"
              text={heroTitle}
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white max-w-3xl leading-[1.08]"
            />
            <p className="text-sm sm:text-base text-white/90 max-w-2xl leading-relaxed">
              {heroDesc}
            </p>
          </div>
        </SpatialParallaxBanner>
      )}

      {/* Section Sub-Navigation (ONLY for Explore Host City) */}
      {focus === 'jodhpur' && (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div
          role="tablist"
          aria-label="Explore Jodhpur sections"
          className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] rounded-lg w-full sm:w-fit"
        >
          {[
            { id: 'heritage' as const, label: 'Heritage & Map (10)' },
            { id: 'experiences' as const, label: 'Experience Rajasthan' },
            { id: 'shopping' as const, label: 'Shopping & Crafts' },
            { id: 'cuisine' as const, label: 'Taste of Jodhpur' },
            { id: 'itineraries' as const, label: 'Itineraries & Beyond' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-[#183D7A] font-semibold shadow-sm'
                  : 'text-[#525866] hover:text-[#171A21]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Text-only travel tip banner */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white border border-[#E0D8C8] rounded-lg px-5 py-4 space-y-1"
        >
          <p className="text-xs font-semibold text-[#183D7A]">
            Visitor Tip · {maruNote.heading}
          </p>
          <p className="text-sm text-[#3E434E] leading-relaxed">{maruNote.tip}</p>
        </motion.div>
      </div>
      )}

      <CinematicTabStage sceneKey={`${focus}-${activeTab}`}>
      {/* TAB 1: Discover Jodhpur, Interactive Map & All 10 Heritage Landmarks */}
      {focus === 'jodhpur' && activeTab === 'heritage' && (
        <section id="jodhpur" className="scroll-mt-32 max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Famous Jodhpur Signatures Strip */}
          <ScrollReveal3D>
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                    World-Famous Icons of Marwar
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] mt-0.5">
                    Why Jodhpur Captivates Every Visitor
                  </h2>
                </div>
                <span className="text-xs text-[#525866]">
                  Blue City · Mehrangarh · Umaid Bhawan · Bazaars · Cuisine
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {FAMOUS_JODHPUR_HIGHLIGHTS.map((item) => (
                  <SpatialTiltCard key={item.id} intensity={4}>
                    <div className="bg-white border border-[#E0D8C8] rounded-lg overflow-hidden h-full flex flex-col">
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFEAE0]">
                        <ResilientImage
                          src={item.image}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-medium text-[#0E6B6B]">{item.badge}</span>
                            <span className="font-mono text-[#B07C25] tabular-nums">
                              {item.stat}
                            </span>
                          </div>
                          <h3 className="font-serif text-lg font-semibold text-[#171A21] mt-1">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#3E434E] leading-relaxed mt-1">
                            {item.description}
                          </p>
                        </div>
                        <p className="font-hindi text-xs text-[#183D7A] pt-2 border-t border-[#EFEAE0]">
                          {item.hindiTitle}
                        </p>
                      </div>
                    </div>
                  </SpatialTiltCard>
                ))}
              </div>
            </div>
          </ScrollReveal3D>

          {/* Interactive 3D Coverflow Visual Orbit */}
          <ScrollReveal3D>
            <SpatialDeckGallery />
          </ScrollReveal3D>

          {/* Interactive Map for Spatial Exploration */}
          <ScrollReveal3D>
            <JodhpurInteractiveMap />
          </ScrollReveal3D>

          <SelfDrawingHeritageDivider />

          {/* Search & Category Controls */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E0D8C8] pb-5">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#B07C25] font-medium">
                The Royal Heritage of Marwar
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                Ten Essential Landmarks of Jodhpur
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search forts, stepwells, lakes..."
                  aria-label="Search Jodhpur heritage sites"
                  className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-white border border-[#D8CFBE] rounded-md text-[#171A21] focus:border-[#183D7A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Fort & Palace', 'Heritage Walk', 'Nature & Museum'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSiteFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        siteFilter === cat
                          ? 'bg-[#183D7A] text-white border-[#183D7A]'
                          : 'bg-white text-[#3E434E] border-[#D8CFBE] hover:border-[#183D7A]'
                      }`}
                    >
                      {cat}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>

          {/* 3D Tilt Heritage Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredSites.map((site) => {
              const isExpanded = expandedSiteId === site.id;
              return (
                <ScrollReveal3D key={site.id}>
                  <SpatialTiltCard intensity={5}>
                    <article className="bg-white border border-[#E0D8C8] rounded-lg overflow-hidden h-full flex flex-col justify-between">
                      <div>
                        {site.image ? (
                          <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0]">
                            <ResilientImage
                              src={site.image}
                              alt={`${site.name}, Jodhpur, Rajasthan`}
                              fallbackTitle={site.name}
                              fallbackSubtitle={site.era}
                              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                          </div>
                        ) : (
                          <div className="aspect-[16/7] w-full bg-[#F4EFE5] border-b border-[#E0D8C8] px-6 py-5 flex items-end justify-between relative overflow-hidden">
                            <svg
                              viewBox="0 0 180 120"
                              fill="none"
                              aria-hidden="true"
                              className="w-36 h-24 absolute right-4 top-2 opacity-20"
                              style={{ color: site.accentTone }}
                            >
                              <path
                                d="M25 110V52C25 28 52 14 90 8C128 14 155 28 155 52V110"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                              <path
                                d="M48 110V60C48 42 66 30 90 25C114 30 132 42 132 60V110"
                                stroke="currentColor"
                                strokeWidth="1.5"
                              />
                              <line
                                x1="10"
                                y1="110"
                                x2="170"
                                y2="110"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                            </svg>
                            <div className="relative z-10">
                              <span className="font-mono text-xs text-[#B07C25] tabular-nums">
                                {site.order}. {site.category}
                              </span>
                              <p className="font-hindi text-lg font-medium text-[#183D7A] mt-1">
                                {site.hindiName}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="p-6 space-y-3">
                          <div className="text-xs text-[#525866] flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[#B07C25] tabular-nums">
                              {site.order}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#0E6B6B]">{site.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{site.era}</span>
                          </div>

                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-serif text-2xl font-semibold text-[#171A21]">
                              {site.name}
                            </h3>
                            {site.image && (
                              <span className="font-hindi text-sm text-[#B07C25] shrink-0">
                                {site.hindiName}
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-[#3E434E] leading-relaxed">{site.history}</p>

                          <p className="text-xs text-[#171A21]">
                            <span className="font-semibold">Suggested Experience: </span>
                            {site.suggestedExperience}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#525866]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#183D7A]" aria-hidden="true" />
                              {site.distanceFromVenue}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#B07C25]" aria-hidden="true" />
                              {site.idealTime}
                            </span>
                          </div>

                          {isExpanded && (
                            <div className="pt-4 mt-3 border-t border-[#EFEAE0] space-y-3">
                              <ul className="space-y-1 text-xs text-[#3E434E] list-disc pl-4">
                                {site.highlights.map((h) => (
                                  <li key={h}>{h}</li>
                                ))}
                              </ul>
                              <p className="text-xs text-[#3E434E] bg-[#FAF8F4] border border-[#E0D8C8] p-3 rounded">
                                <span className="font-semibold text-[#183D7A]">MARU’s Tip: </span>
                                {site.maruTip}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-6 py-3.5 border-t border-[#EFEAE0] bg-[#FCFBF8] flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setExpandedSiteId(isExpanded ? '' : site.id)}
                          className="text-xs font-semibold text-[#183D7A] hover:underline"
                        >
                          {isExpanded ? 'Hide Curatorial Notes' : 'Read Highlights & MARU Tip'}
                        </button>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${site.mapsQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#525866] hover:text-[#183D7A]"
                        >
                          Directions
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  </SpatialTiltCard>
                </ScrollReveal3D>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Experience Rajasthan — Living Culture, Folk Arts & Responsible Tourism */}
      {focus === 'jodhpur' && activeTab === 'experiences' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="border-b border-[#E0D8C8] pb-5 space-y-2 max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#A84426] font-medium">
              Living Traditions of Marwar
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#171A21]">
              Experience Rajasthan Beyond the Monuments
            </h2>
            <p className="text-sm text-[#3E434E] leading-relaxed">
              From morning Blue City heritage walks and Langa–Manganiyar folk music to desert
              ecology at Arna Jharna and community conservation in Bishnoi villages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {RAJASTHAN_EXPERIENCES.map((exp, idx) => (
              <ScrollReveal3D key={exp.title} delay={idx * 0.04}>
                <SpatialTiltCard intensity={5}>
                  <article className="bg-white border border-[#E0D8C8] rounded-lg p-6 h-full flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium text-[#0E6B6B]">{exp.category}</p>
                      <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                        {exp.title}
                      </h3>
                      <p className="text-sm font-medium text-[#183D7A] leading-snug">
                        {exp.summary}
                      </p>
                      <p className="text-sm text-[#3E434E] leading-relaxed">{exp.detail}</p>
                    </div>
                    {exp.responsibleNote && (
                      <div className="pt-3 border-t border-[#EFEAE0] text-xs text-[#0A4F4F] bg-[#EDF5F5] p-3 rounded">
                        {exp.responsibleNote}
                      </div>
                    )}
                  </article>
                </SpatialTiltCard>
              </ScrollReveal3D>
            ))}
          </div>

          {/* Responsible Tourism Commitment */}
          <ScrollReveal3D>
            <div className="bg-[#F4F0E7] border border-[#E0D8C8] rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start">
              <ShieldCheck className="w-6 h-6 text-[#0E6B6B] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                  Responsible Tourism & Visitor Verification Notice
                </h3>
                <p className="text-sm text-[#3E434E] leading-relaxed max-w-3xl">
                  IAPSMCON 2028 encourages respectful engagement with local communities, heritage
                  monuments, and fragile Thar Desert wildlife. Do not disturb animals, litter, or
                  photograph village residents without informed consent. Monument entry fees,
                  opening hours, and operator permissions for February 2028 will be verified and
                  updated via the conference CMS prior to the event.
                </p>
              </div>
            </div>
          </ScrollReveal3D>
        </section>
      )}

      {/* TAB 3: Shopping — Take a Piece of Rajasthan Home */}
      {focus === 'jodhpur' && activeTab === 'shopping' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5">
              <SpatialTiltCard intensity={5}>
                <div className="bg-white border border-[#E0D8C8] rounded-lg overflow-hidden h-full flex flex-col">
                  <div className="aspect-[4/3] bg-[#EFEAE0]">
                    <ResilientImage
                      src={ASSETS.sardarMarket}
                      alt="Ghanta Ghar Clock Tower and bustling Sardar Market stalls in Jodhpur"
                      fallbackTitle="Sardar Market & Old City Bazaars"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <p className="text-xs text-[#A84426] font-medium">
                        Take a Piece of Rajasthan Home
                      </p>
                      <h2 className="font-serif text-2xl font-semibold text-[#171A21]">
                        Seven Famous Jodhpur Markets
                      </h2>
                      <p className="text-sm text-[#3E434E] leading-relaxed">
                        Jodhpur is recognised across India for hand-tied Bandhej textiles, carved
                        wooden handicrafts, wrought iron art, Jodhpuri juttis, and heirloom silver.
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#EFEAE0] text-xs text-[#525866]">
                      <span className="font-semibold text-[#171A21]">Visitor Advisory: </span>
                      Compare prices, request formal receipts for high-value purchases, confirm
                      craft authenticity, and buy directly from artisans where possible. Individual
                      commercial sellers are not endorsed without verification.
                    </div>
                  </div>
                </div>
              </SpatialTiltCard>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E0D8C8] rounded-lg divide-y divide-[#EFEAE0]">
              {JODHPUR_MARKETS.map((item) => (
                <div key={item.market} className="p-5 sm:p-6 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                      {item.market}
                    </h3>
                    <span className="font-mono text-xs text-[#525866] tabular-nums">
                      {item.timings}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#183D7A]">{item.specialty}</p>
                  <p className="text-sm text-[#3E434E]">{item.whatToBuy}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Famous Jodhpur Craft Products */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-[#E0D8C8] pb-4">
              <ShoppingBag className="w-5 h-5 text-[#B07C25]" aria-hidden="true" />
              <h3 className="font-serif text-2xl font-semibold text-[#171A21]">
                Eight Signature Jodhpur & Rajasthan Crafts
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FAMOUS_PRODUCTS.map((prod) => (
                <ScrollReveal3D key={prod.name}>
                  <div className="bg-white border border-[#E0D8C8] rounded-lg p-5 h-full flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <p className="font-hindi text-xs text-[#B07C25]">{prod.hindiName}</p>
                      <h4 className="font-serif text-lg font-semibold text-[#171A21]">
                        {prod.name}
                      </h4>
                      <p className="text-xs text-[#3E434E] leading-relaxed">{prod.description}</p>
                    </div>
                    <p className="text-[11px] text-[#525866] pt-2 border-t border-[#EFEAE0]">
                      <span className="font-semibold text-[#183D7A]">Found at: </span>
                      {prod.whereFound}
                    </p>
                  </div>
                </ScrollReveal3D>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Taste of Jodhpur — All 8 Iconic Dishes + Allergen Notes */}
      {focus === 'jodhpur' && activeTab === 'cuisine' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <ScrollReveal3D>
            <div className="bg-white border border-[#E0D8C8] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#EFEAE0]">
                <ResilientImage
                  src={ASSETS.culinaryThali}
                  alt="Authentic Jodhpuri cuisine spread: Mirchi Bada, Pyaaz Kachori, Dal Baati Churma, Makhaniya Lassi, and Mawa Kachori"
                  fallbackTitle="Taste of Jodhpur"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-8 flex flex-col justify-center space-y-4">
                <p className="text-xs tracking-widest uppercase text-[#A84426] font-medium">
                  Digital Food Trail · Marwar Flavours
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21]">
                  A Taste of Jodhpur — Eight Iconic Delicacies
                </h2>
                <p className="text-sm sm:text-[15px] text-[#3E434E] leading-relaxed">
                  From crisp Mirchi Bada and Pyaaz Kachori to velvety Makhaniya Lassi, Mawa
                  Kachori, and drought-resilient desert Ker Sangri, every dish reflects Marwar’s
                  culinary heritage. Explicit dietary and allergen notes are included below for
                  visiting international delegates.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(
                    [
                      'All',
                      'Street Snack & Breakfast',
                      'Traditional Sweet & Beverage',
                      'Marwari Thali & Meal',
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setDishFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        dishFilter === cat
                          ? 'bg-[#A84426] text-white border-[#A84426]'
                          : 'bg-[#FAF8F4] text-[#3E434E] border-[#D8CFBE] hover:border-[#A84426]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal3D>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredDishes.map((dish) => (
              <ScrollReveal3D key={dish.number}>
                <SpatialTiltCard intensity={4}>
                  <article className="bg-white border border-[#E0D8C8] rounded-lg p-5 h-full flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="text-xs text-[#525866] flex items-center justify-between">
                        <span className="font-mono text-[#B07C25] tabular-nums">
                          {dish.number}
                        </span>
                        <span className="font-hindi text-[#A84426]">{dish.hindiName}</span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                        {dish.name}
                      </h3>
                      <p className="text-xs text-[#3E434E] leading-relaxed">{dish.description}</p>
                    </div>

                    <div className="pt-3 border-t border-[#EFEAE0] space-y-1.5 text-[11px]">
                      <p className="font-semibold text-[#0E6B6B] inline-flex items-center gap-1">
                        <Utensils className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {dish.dietaryTags}
                      </p>
                      <p className="text-[#525866] leading-snug">
                        <span className="font-semibold text-[#171A21]">Allergen Note: </span>
                        {dish.allergenNote}
                      </p>
                    </div>
                  </article>
                </SpatialTiltCard>
              </ScrollReveal3D>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: All 5 Delegate Itineraries (Options A–E) + Beyond Jodhpur & Extend Rajasthan */}
      {focus === 'jodhpur' && activeTab === 'itineraries' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
          {/* 5 Delegate Itineraries */}
          <div className="space-y-6">
            <div className="border-b border-[#E0D8C8] pb-5 space-y-2">
              <p className="text-xs tracking-widest uppercase text-[#183D7A] font-medium">
                Plan Your Free Time Around IAPSMCON 2028
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#171A21]">
                Five Suggested Delegate Itineraries
              </h2>
              <p className="text-xs text-[#525866]">
                These are suggested self-guided or operator-assisted itineraries—not fixed
                conference tours. Verify monument hours and travel timings closer to February 2028.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Option Selector List */}
              <div className="lg:col-span-5 bg-white border border-[#E0D8C8] rounded-lg divide-y divide-[#EFEAE0]">
                {DELEGATE_ITINERARIES.map((opt) => {
                  const selected = opt.id === activeItinerary.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedItineraryId(opt.id)}
                      className={`w-full text-left p-5 transition-colors ${
                        selected ? 'bg-[#183D7A] text-white' : 'hover:bg-[#FCFBF8] text-[#171A21]'
                      }`}
                    >
                      <div
                        className={`text-xs flex items-center justify-between ${
                          selected ? 'text-[#E8C57B]' : 'text-[#0E6B6B]'
                        }`}
                      >
                        <span className="font-mono font-semibold">{opt.code}</span>
                        <span>{opt.duration}</span>
                      </div>
                      <p className="font-serif text-lg font-semibold mt-1">{opt.title}</p>
                      <p
                        className={`text-xs mt-1 ${
                          selected ? 'text-white/80' : 'text-[#525866]'
                        }`}
                      >
                        {opt.idealFor}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active Itinerary Detail Sheet */}
              <motion.div
                key={activeItinerary.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="lg:col-span-7 bg-white border border-[#E0D8C8] rounded-lg p-6 sm:p-8 space-y-6"
              >
                <div className="border-b border-[#EFEAE0] pb-4 space-y-1">
                  <p className="text-xs font-medium text-[#0E6B6B] inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    {activeItinerary.code} · {activeItinerary.duration}
                  </p>
                  <h3 className="font-serif text-3xl font-semibold text-[#171A21]">
                    {activeItinerary.title}
                  </h3>
                  <p className="text-sm text-[#525866]">{activeItinerary.idealFor}</p>
                </div>

                <ol className="divide-y divide-[#EFEAE0]">
                  {activeItinerary.stops.map((stop, idx) => (
                    <li key={stop} className="py-3.5 flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#B07C25] tabular-nums">
                        Stop 0{idx + 1}
                      </span>
                      <span className="font-serif text-lg font-medium text-[#171A21]">{stop}</span>
                    </li>
                  ))}
                </ol>

                <p className="text-xs text-[#3E434E] bg-[#FAF8F4] border border-[#E0D8C8] p-4 rounded leading-relaxed">
                  {activeItinerary.notes}
                </p>
              </motion.div>
            </div>
          </div>

          <SelfDrawingHeritageDivider />

          {/* Beyond Jodhpur (Nearby) vs Extend Your Rajasthan Journey (Distant) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <div>
                <p className="text-xs tracking-widest uppercase text-[#B07C25] font-medium">
                  Nearby Excursions
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#171A21] mt-0.5">
                  Beyond Jodhpur
                </h3>
              </div>
              <div className="space-y-4">
                {BEYOND_JODHPUR.map((place) => (
                  <div
                    key={place.name}
                    className="bg-white border border-[#E0D8C8] rounded-lg p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-serif text-lg font-semibold text-[#171A21]">
                        {place.name}
                      </h4>
                      <span className="font-mono text-xs text-[#183D7A] tabular-nums">
                        {place.distance}
                      </span>
                    </div>
                    <p className="text-sm text-[#3E434E] leading-relaxed">{place.description}</p>
                    <p className="text-xs text-[#0E6B6B] font-medium">{place.highlight}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs tracking-widest uppercase text-[#0E6B6B] font-medium">
                  Multi-Day Post-Conference Circuits
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#171A21] mt-0.5">
                  Extend Your Rajasthan Journey
                </h3>
              </div>
              <div className="space-y-4">
                {EXTEND_RAJASTHAN.map((place) => (
                  <div
                    key={place.name}
                    className="bg-[#F4F0E7] border border-[#E0D8C8] rounded-lg p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-serif text-lg font-semibold text-[#171A21]">
                        {place.name}
                      </h4>
                      <span className="font-mono text-xs text-[#525866] tabular-nums">
                        {place.distance}
                      </span>
                    </div>
                    <p className="text-sm text-[#3E434E] leading-relaxed">{place.description}</p>
                    <p className="text-xs text-[#183D7A] font-medium">{place.highlight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HOW TO REACH VENUE ONLY (#venue) */}
      {focus === 'venue' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div id="venue" className="scroll-mt-32 space-y-6">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#B07C25] font-medium">
                How to Reach Venue · Jodhpur, Rajasthan
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                How to Reach Venue
              </h2>
              <p className="text-sm font-medium text-[#183D7A] mt-1">
                {OFFICIAL_PENDING_NOTICES.venue}
              </p>
              <p className="text-xs text-[#525866] mt-1">
                Host Institutions: ICMR–NIHR Jodhpur (New Pali Road, Jodhpur – 342005) &amp;
                Department of Community Medicine, Dr. SNMC, Jodhpur.
              </p>
            </div>

            {/* Distances from Airport, Jodhpur Junction, Bhagat Ki Kothi & Central Bus Stand */}
            <div className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm">
              <div className="p-5 sm:p-6 border-b border-[#EFEAE0] bg-[#FAF8F4]">
                <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                  Road Distances to Venue
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#171A21] mt-1">
                  Distance from Airport, Railway Stations &amp; Bus Stand
                </h3>
                <p className="text-xs sm:text-sm text-[#525866] mt-1">
                  Approximate driving distance and travel time to ICMR–NIHR, New Pali Road, Jodhpur.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-[#EFEAE0]">
                {[
                  {
                    mode: 'Airport',
                    hub: 'Jodhpur Civil Airport (JDH)',
                    sub: 'Ratanada, Jodhpur',
                    distance: '4.8 km',
                    time: '~12 min drive',
                    mapsUrl:
                      'https://www.google.com/maps/dir/?api=1&origin=Jodhpur+Airport+JDH&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
                  },
                  {
                    mode: 'Railway Station (Main)',
                    hub: 'Jodhpur Junction (JU)',
                    sub: 'Station Road, Jodhpur',
                    distance: '5.4 km',
                    time: '~14 min drive',
                    mapsUrl:
                      'https://www.google.com/maps/dir/?api=1&origin=Jodhpur+Junction+Railway+Station&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
                  },
                  {
                    mode: 'Railway Station',
                    hub: 'Bhagat Ki Kothi (BGKT)',
                    sub: 'Secondary Mainline Station',
                    distance: '4.0 km',
                    time: '~10 min drive',
                    mapsUrl:
                      'https://www.google.com/maps/dir/?api=1&origin=Bhagat+Ki+Kothi+Railway+Station+Jodhpur&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
                  },
                  {
                    mode: 'Bus Stand',
                    hub: 'Central Bus Stand (RSRTC)',
                    sub: 'Paota / Raika Bagh, Jodhpur',
                    distance: '7.0 km',
                    time: '~18 min drive',
                    mapsUrl:
                      'https://www.google.com/maps/dir/?api=1&origin=RSRTC+Bus+Stand+Paota+Jodhpur&destination=ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
                  },
                ].map((hub) => (
                  <div
                    key={hub.hub}
                    className="bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 hover:bg-[#FCFBF8] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0E6B6B] inline-flex items-center gap-1.5">
                          {hub.mode === 'Airport' ? (
                            <Plane className="w-3.5 h-3.5 text-[#B07C25]" aria-hidden="true" />
                          ) : hub.mode.startsWith('Railway') ? (
                            <Train className="w-3.5 h-3.5 text-[#B07C25]" aria-hidden="true" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-[#B07C25]" aria-hidden="true" />
                          )}
                          {hub.mode}
                        </span>
                        <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#171A21]">
                          {hub.hub}
                        </h4>
                        <p className="text-xs text-[#525866]">{hub.sub}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-lg font-bold text-[#183D7A] tabular-nums">
                          {hub.distance}
                        </p>
                        <p className="text-xs text-[#525866] tabular-nums">{hub.time}</p>
                      </div>
                    </div>

                    <div>
                      <a
                        href={hub.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#183D7A] border border-[#D8CFBE] hover:border-[#183D7A] hover:bg-[#FAF8F4] rounded-md transition-colors"
                      >
                        Get Directions on Google Maps
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Embedded Google Map for Venue */}
            <div className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm">
              <div className="p-4 sm:px-6 sm:py-4 border-b border-[#EFEAE0] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                    Google Map — ICMR–NIHR, Jodhpur
                  </h3>
                  <p className="text-xs text-[#525866]">
                    New Pali Road, Jodhpur, Rajasthan – 342005
                  </p>
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=ICMR+NIIRNCD+New+Pali+Road+Jodhpur+342005"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <div className="w-full h-[360px] sm:h-[440px] bg-[#EFEAE0]">
                <iframe
                  title="Google Map of ICMR–NIHR Jodhpur Conference Venue"
                  src="https://maps.google.com/maps?q=ICMR+NIIRNCD+New+Pali+Road+Jodhpur+Rajasthan+342005&t=&z=13&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="w-full h-full border-0 block"
                />
              </div>
            </div>

          </div>
        </section>
      )}

      {/* ACCOMMODATION ONLY (#accommodation) */}
      {focus === 'accommodation' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div id="accommodation" className="scroll-mt-32 space-y-6">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#0E6B6B] font-semibold">
                Delegate Hospitality · Jodhpur
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                Accommodation
              </h2>
              <p className="text-sm font-medium text-[#183D7A] mt-1">
                {OFFICIAL_PENDING_NOTICES.accommodation}
              </p>
              <p className="text-xs text-[#525866] mt-1">
                Approximate road distances and estimated drive times from ICMR–NIHR, New Pali Road,
                Jodhpur.
              </p>
            </div>

            <div className="space-y-6">
              {ACCOMMODATION_TIERS.map((category) => (
                <div
                  key={category.tier}
                  className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm"
                >
                  <div className="px-5 py-4 bg-[#FAF8F4] border-b border-[#E0D8C8] flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                      {category.tier}
                    </h3>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#0E6B6B] font-semibold">
                      {category.hotels.length} Properties
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EFEAE0] bg-[#FCFBF8] text-xs font-semibold text-[#525866]">
                          <th className="py-3 px-5">Hotel / Property</th>
                          <th className="py-3 px-5 hidden sm:table-cell">Area</th>
                          <th className="py-3 px-5 text-right whitespace-nowrap">
                            Distance &amp; Est. Time
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEAE0] text-sm">
                        {category.hotels.map((hotel) => (
                          <tr
                            key={hotel.name}
                            className="hover:bg-[#FAF8F4] transition-colors"
                          >
                            <td className="py-3.5 px-5">
                              <span className="font-semibold text-[#171A21] block">
                                {hotel.name}
                              </span>
                              <span className="text-xs text-[#525866] sm:hidden">
                                {hotel.area}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-xs text-[#525866] hidden sm:table-cell">
                              {hotel.area}
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap tabular-nums">
                              <span className="font-mono text-xs sm:text-sm font-bold text-[#183D7A] block">
                                {hotel.distanceKm}
                              </span>
                              <span className="text-[11px] text-[#525866]">
                                {hotel.estTime}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <SelfDrawingHeritageDivider />

          {/* Before You Travel — Delegate FAQs */}
          <div id="delegate-faq" className="scroll-mt-32 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E0D8C8] pb-4">
              <div>
                <p className="text-xs tracking-widest uppercase text-[#0E6B6B] font-medium">
                  Before You Travel
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                  Delegate <span className="italic text-[#183D7A]">FAQs</span>
                </h2>
              </div>
              <a
                href={OFFICIAL_LINKS.jodhpurTravelGuide}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183D7A] hover:underline"
              >
                Incredible India Jodhpur Guide
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="bg-white border border-[#E0D8C8] rounded-xl divide-y divide-[#EFEAE0]">
              {DELEGATE_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FCFBF8] transition-colors"
                    >
                      <span className="font-serif text-lg font-semibold text-[#171A21]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#183D7A] shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 space-y-2.5">
                        <p className="text-sm text-[#3E434E] leading-relaxed">{faq.answer}</p>
                        {faq.linkUrl && faq.linkLabel && (
                          <a
                            href={faq.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#183D7A] hover:underline"
                          >
                            {faq.linkLabel}
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
      </CinematicTabStage>
    </div>
  );
}

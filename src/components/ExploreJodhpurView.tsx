import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Building2,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  Landmark,
  LayoutGrid,
  MapPin,
  Phone,
  Plane,
  Route,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Train,
  Trees,
  Utensils,
} from 'lucide-react';
import {
  ASSETS,
  DELEGATE_FAQS,
  OFFICIAL_LINKS,
  OFFICIAL_PENDING_NOTICES,
} from '../data/conferenceData';
import {
  ACCOMMODATION_TIERS,
  BEYOND_JODHPUR,
  BISHNOI_SAFARI_DATA,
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

type ExploreCategoryTab =
  | 'all'
  | 'heritage'
  | 'temples'
  | 'resorts'
  | 'food'
  | 'markets'
  | 'nature'
  | 'experiences'
  | 'itineraries';

function mapInitialTab(tab: JodhpurSubTab): ExploreCategoryTab {
  switch (tab) {
    case 'experiences':
      return 'experiences';
    case 'shopping':
      return 'markets';
    case 'cuisine':
      return 'food';
    case 'itineraries':
      return 'itineraries';
    case 'heritage':
    case 'travel':
    default:
      return 'all';
  }
}

const EXPLORE_CATEGORY_TABS: {
  id: ExploreCategoryTab;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'all', label: 'All', icon: LayoutGrid },
  { id: 'heritage', label: 'Heritage', icon: Landmark },
  { id: 'temples', label: 'Temples', icon: Sparkles },
  { id: 'resorts', label: 'Resorts', icon: Building2 },
  { id: 'food', label: 'Food', icon: Utensils },
  { id: 'markets', label: 'Markets', icon: ShoppingBag },
  { id: 'nature', label: 'Nature & Safari', icon: Trees },
  { id: 'experiences', label: 'Experiences', icon: Compass },
  { id: 'itineraries', label: 'Itineraries', icon: Route },
];

const MARU_COMPANION_TIPS: Record<ExploreCategoryTab, { heading: string; tip: string }> = {
  all: {
    heading: 'MARU’s Host City Tip',
    tip: 'Use the category tabs above to jump straight to Temples, Heritage Forts, Resorts, Famous Food spots, Markets, or the Bishnoi Village Safari.',
  },
  heritage: {
    heading: 'MARU’s Heritage Tip',
    tip: 'Start at Mehrangarh Fort by 09:00 while February skies are crisp, stroll 1 km down to Jaswant Thada, and finish at Toorji Ka Jhalra before sunset.',
  },
  temples: {
    heading: 'MARU’s Sacred Sites Tip',
    tip: 'Visit BAPS Akshardham Mandir (Kaliberi, Soorsagar) by 18:15 to see the hand-carved sandstone courtyard before the 19:00 Sandhya Aarti and night illumination.',
  },
  resorts: {
    heading: 'MARU’s Stay Tip',
    tip: 'Jodhpur offers royal heritage palaces, garden resorts, and boutique havelis within 10–28 minutes of ICMR–NIHR. Tap Map on any property for exact route guidance.',
  },
  food: {
    heading: 'MARU’s Culinary Tip',
    tip: 'Pair crisp morning Pyaaz Kachori or Mirchi Bada with chilled saffron Makhaniya Lassi. Each dish card below includes a famous local spot, full address, and Maps link.',
  },
  markets: {
    heading: 'MARU’s Bazaar Tip',
    tip: 'Walk from Ghanta Ghar into Nai Sarak for Bandhej and Mochi Bazaar for Jodhpuri juttis. Compare quality, ask for receipts, and support direct local artisans.',
  },
  nature: {
    heading: 'MARU’s Nature & Safari Tip',
    tip: 'Explore Rao Jodha Desert Rock Park in the morning, unwind at Kaylana Lake at sunset, and plan a half-day Bishnoi Village Safari to meet artisans and spot blackbucks.',
  },
  experiences: {
    heading: 'MARU’s Cultural Tip',
    tip: 'Do not miss a live Manganiyar folk performance or the morning Blue City heritage walk—and always respect wildlife and resident privacy in Bishnoi villages.',
  },
  itineraries: {
    heading: 'MARU’s Planning Tip',
    tip: 'Only have 3 hours between scientific sessions? Pick Option A (Royal Trail) or Option B (Food & Shopping). Staying an extra day? Head to Osian or Bishnoi Village.',
  },
};

export function ExploreJodhpurView({
  initialTab = 'heritage',
  focus = 'jodhpur',
}: ExploreJodhpurViewProps) {
  const [activeTab, setActiveTab] = useState<ExploreCategoryTab>(mapInitialTab(initialTab));
  const [searchQuery, setSearchQuery] = useState('');
  const [dishFilter, setDishFilter] = useState<'All' | CulinaryDish['category']>('All');
  const [resortFilter, setResortFilter] = useState<'All' | 'luxury' | 'boutique'>('All');
  const [selectedItineraryId, setSelectedItineraryId] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('A');
  const [openFaqId, setOpenFaqId] = useState<string>(DELEGATE_FAQS[0].id);

  useEffect(() => {
    if (focus === 'jodhpur') {
      setActiveTab(mapInitialTab(initialTab));
    }
  }, [initialTab, focus]);

  const showLandmarkSection =
    focus === 'jodhpur' &&
    (activeTab === 'all' ||
      activeTab === 'heritage' ||
      activeTab === 'temples' ||
      activeTab === 'nature');

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JODHPUR_HERITAGE_SITES.filter((site) => {
      if (activeTab === 'heritage') {
        if (site.category !== 'Fort & Palace' && site.category !== 'Heritage Walk') return false;
      } else if (activeTab === 'temples') {
        if (site.category !== 'Sacred & Spiritual') return false;
      } else if (activeTab === 'nature') {
        if (site.category !== 'Nature & Museum') return false;
      }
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
  }, [activeTab, searchQuery]);

  const resortGroups = useMemo(() => {
    const luxuryGroup = ACCOMMODATION_TIERS.find((t) =>
      t.tier.toLowerCase().includes('heritage & luxury'),
    );
    const boutiqueGroup = ACCOMMODATION_TIERS.find((t) =>
      t.tier.toLowerCase().includes('mid-range comfort'),
    );
    const groups = [
      { id: 'luxury' as const, data: luxuryGroup },
      { id: 'boutique' as const, data: boutiqueGroup },
    ].filter((g) => Boolean(g.data));
    if (resortFilter === 'All') return groups;
    return groups.filter((g) => g.id === resortFilter);
  }, [resortFilter]);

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

      {/* Section Category Filter Tabs (ONLY for Explore Host City) */}
      {focus === 'jodhpur' && (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
        <div
          role="tablist"
          aria-label="Explore Host City categories"
          className="flex flex-nowrap overflow-x-auto lg:flex-wrap items-center gap-1.5 p-1.5 bg-[#EFEAE0] border border-[#E0D8C8] rounded-xl w-full"
        >
          {EXPLORE_CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery('');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#183D7A] text-white font-semibold shadow-sm'
                    : 'text-[#3E434E] hover:bg-white/80 hover:text-[#171A21]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#E8C57B]' : 'text-[#7A6F58]'}`}
                  aria-hidden="true"
                />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Text-only travel tip banner */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-white border border-[#E0D8C8] rounded-lg px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3"
        >
          <span className="text-xs font-semibold text-[#183D7A] whitespace-nowrap shrink-0">
            {maruNote.heading}:
          </span>
          <p className="text-xs sm:text-sm text-[#3E434E] leading-relaxed">{maruNote.tip}</p>
        </motion.div>
      </div>
      )}

      <CinematicTabStage sceneKey={`${focus}-${activeTab}`}>
      {/* CATEGORY VIEWS: All / Heritage / Temples / Nature & Safari */}
      {showLandmarkSection && (
        <section id="jodhpur" className="scroll-mt-32 max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Unified Section Header & Search */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0D8C8] pb-5">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#B07C25] font-semibold">
                {activeTab === 'heritage'
                  ? 'Forts, Palaces & Historic Walks'
                  : activeTab === 'temples'
                    ? 'Sacred & Spiritual Landmarks'
                    : activeTab === 'nature'
                      ? 'Ecology, Lakes, Museums & Wildlife'
                      : 'World-Famous Icons & Royal Heritage of Marwar'}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] mt-1">
                {activeTab === 'heritage'
                  ? 'Heritage Forts, Palaces & Old City Walks'
                  : activeTab === 'temples'
                    ? 'Temples & Sacred Places Around Jodhpur'
                    : activeTab === 'nature'
                      ? 'Nature Parks, Desert Museums & Bishnoi Safari'
                      : 'Twelve Must-Visit Landmarks of Jodhpur'}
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
                  placeholder="Search this category..."
                  aria-label="Search Jodhpur places"
                  className="w-full sm:w-60 pl-9 pr-3 py-2 text-xs bg-white border border-[#D8CFBE] rounded-md text-[#171A21] focus:border-[#183D7A] focus:outline-none"
                />
              </div>
              <span className="text-xs font-mono text-[#525866] whitespace-nowrap self-center">
                {filteredSites.length} {filteredSites.length === 1 ? 'Place' : 'Places'}
              </span>
            </div>
          </div>

          {filteredSites.length === 0 ? (
            <div className="bg-white border border-[#E0D8C8] rounded-xl p-8 text-center space-y-2">
              <p className="font-serif text-lg font-semibold text-[#171A21]">
                No matching places found
              </p>
              <p className="text-xs text-[#525866]">
                Try clearing your search term or switching to another category tab.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 px-4 py-1.5 text-xs font-semibold text-[#183D7A] border border-[#183D7A] rounded-md hover:bg-[#183D7A] hover:text-white transition-colors"
              >
                Clear Search
              </button>
            </div>
          ) : null}

          {/* Merged Unique Landmarks Grid (Every Card Illustrated, No Repeats, No Highlights/MARU Tip) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {filteredSites.map((site) => {
              if (site.galleryImages && site.galleryImages.length >= 3) {
                return (
                  <ScrollReveal3D key={site.id} className="md:col-span-2">
                    <article
                      id={site.id}
                      className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                        <div className="lg:col-span-7 grid grid-cols-2 gap-1.5 p-1.5 sm:p-2 bg-[#F4F0E7]">
                          <div className="col-span-2 aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#E5DEC9] relative group">
                            <ResilientImage
                              src={site.galleryImages[0].src}
                              alt={site.galleryImages[0].alt}
                              fallbackTitle={site.name}
                              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-[#0B1426]/80 backdrop-blur-sm text-[11px] font-medium text-white">
                              {site.galleryImages[0].label}
                            </span>
                          </div>
                          {site.galleryImages.slice(1, 3).map((img) => (
                            <div
                              key={img.src}
                              className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#E5DEC9] relative group"
                            >
                              <ResilientImage
                                src={img.src}
                                alt={img.alt}
                                fallbackTitle={img.label}
                                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                              />
                              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#0B1426]/75 backdrop-blur-sm text-[10px] sm:text-[11px] font-medium text-white">
                                {img.label}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="lg:col-span-5 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4">
                          <div className="space-y-3">
                            <div className="text-xs text-[#525866] flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[#B07C25] tabular-nums">{site.order}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#0E6B6B]">{site.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{site.era}</span>
                            </div>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21] leading-tight">
                                {site.name}
                              </h3>
                              <span className="font-hindi text-sm text-[#B07C25] shrink-0">
                                {site.hindiName}
                              </span>
                            </div>
                            <p className="text-sm text-[#3E434E] leading-relaxed">{site.history}</p>
                            <p className="text-xs text-[#171A21]">
                              <span className="font-semibold">Suggested Experience: </span>
                              {site.suggestedExperience}
                            </p>
                            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#525866]">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#183D7A] shrink-0" aria-hidden="true" />
                                {site.distanceFromVenue}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#B07C25] shrink-0" aria-hidden="true" />
                                {site.idealTime}
                              </span>
                            </div>
                          </div>

                          <div className="pt-3.5 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[11px] text-[#525866]">
                              Photos: © BAPS Swaminarayan Sect
                            </span>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${site.mapsQuery}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] transition-colors"
                            >
                              Directions
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal3D>
                );
              }

              return (
                <ScrollReveal3D key={site.id}>
                  <SpatialTiltCard intensity={5}>
                    <article className="bg-white border border-[#E0D8C8] rounded-lg overflow-hidden h-full flex flex-col justify-between">
                      <div>
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0]">
                          <ResilientImage
                            src={site.image ?? ASSETS.heroMehrangarh}
                            alt={`${site.name}, Jodhpur, Rajasthan`}
                            fallbackTitle={site.name}
                            fallbackSubtitle={site.era}
                            className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                          />
                        </div>

                        <div className="p-5 sm:p-6 space-y-3">
                          <div className="text-xs text-[#525866] flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[#B07C25] tabular-nums">
                              {site.order}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#0E6B6B]">{site.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{site.era}</span>
                          </div>

                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                              {site.name}
                            </h3>
                            <span className="font-hindi text-sm text-[#B07C25] shrink-0">
                              {site.hindiName}
                            </span>
                          </div>

                          <p className="text-sm text-[#3E434E] leading-relaxed">{site.history}</p>

                          <p className="text-xs text-[#171A21]">
                            <span className="font-semibold">Suggested Experience: </span>
                            {site.suggestedExperience}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#525866]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#183D7A] shrink-0" aria-hidden="true" />
                              {site.distanceFromVenue}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#B07C25] shrink-0" aria-hidden="true" />
                              {site.idealTime}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 py-3.5 border-t border-[#EFEAE0] bg-[#FCFBF8] flex items-center justify-end">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${site.mapsQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183D7A] hover:underline"
                        >
                          Directions
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  </SpatialTiltCard>
                </ScrollReveal3D>
              );
            })}
          </div>

          {/* Featured Rural Eco-Heritage Spotlight: Bishnoi Village Safari (All & Nature tabs) */}
          {(activeTab === 'all' || activeTab === 'nature') && (
            <>
              <SelfDrawingHeritageDivider />
              <ScrollReveal3D>
                <article
                  id={BISHNOI_SAFARI_DATA.id}
                  className="scroll-mt-32 bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm"
                >
                  {/* Header & Overview */}
                  <div className="p-5 sm:p-7 lg:p-8 border-b border-[#EFEAE0] bg-[#FCFBF8] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                    <div className="space-y-2 max-w-3xl">
                      <p className="font-mono text-xs tracking-widest uppercase text-[#0E6B6B] font-semibold">
                        {BISHNOI_SAFARI_DATA.eyebrow}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#171A21] leading-tight">
                          {BISHNOI_SAFARI_DATA.title}
                        </h2>
                        <span className="font-hindi text-sm sm:text-base text-[#B07C25] font-medium">
                          {BISHNOI_SAFARI_DATA.hindiTitle}
                        </span>
                      </div>
                      <p className="text-sm sm:text-[15px] font-medium text-[#183D7A]">
                        {BISHNOI_SAFARI_DATA.tagline}
                      </p>
                      <p className="text-sm text-[#3E434E] leading-relaxed">
                        {BISHNOI_SAFARI_DATA.overview}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 text-xs text-[#525866]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#183D7A] shrink-0" aria-hidden="true" />
                        {BISHNOI_SAFARI_DATA.distanceFromVenue}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#B07C25] shrink-0" aria-hidden="true" />
                        {BISHNOI_SAFARI_DATA.durationOptions}
                      </span>
                    </div>
                  </div>

                  {/* Responsive 5-Photo Gallery Mosaic */}
                  <div className="p-2.5 sm:p-4 bg-[#F4F0E7] grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3">
                    <div className="lg:col-span-7 aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#E5DEC9] relative group">
                      <ResilientImage
                        src={BISHNOI_SAFARI_DATA.photos[0].src}
                        alt={BISHNOI_SAFARI_DATA.photos[0].alt}
                        fallbackTitle={BISHNOI_SAFARI_DATA.photos[0].label}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded bg-[#0B1426]/80 backdrop-blur-sm text-[11px] font-medium text-white">
                        {BISHNOI_SAFARI_DATA.photos[0].label}
                      </span>
                    </div>

                    <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3">
                      {BISHNOI_SAFARI_DATA.photos.slice(1).map((photo) => (
                        <div
                          key={photo.src}
                          className="aspect-[4/3] lg:aspect-auto w-full h-full overflow-hidden rounded-lg bg-[#E5DEC9] relative group min-h-[120px]"
                        >
                          <ResilientImage
                            src={photo.src}
                            alt={photo.alt}
                            fallbackTitle={photo.label}
                            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#0B1426]/75 backdrop-blur-sm text-[10px] sm:text-[11px] font-medium text-white">
                            {photo.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Heritage Story + Wildlife List */}
                  <div className="p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 border-b border-[#EFEAE0]">
                    <div className="lg:col-span-7 space-y-2.5">
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                        {BISHNOI_SAFARI_DATA.originTitle}
                      </h3>
                      <p className="text-sm text-[#3E434E] leading-relaxed">
                        {BISHNOI_SAFARI_DATA.originText}
                      </p>
                    </div>

                    <div className="lg:col-span-5 bg-[#EDF5F5] border border-[#CFE3E3] rounded-lg p-4 sm:p-5 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0A4F4F]">
                        Wildlife &amp; Sacred Ecology
                      </p>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                        {BISHNOI_SAFARI_DATA.wildlifeHighlights.map((item) => (
                          <div key={item} className="text-xs text-[#171A21] flex items-center gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#0E6B6B] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 6 Key Safari Stops */}
                  <div className="p-5 sm:p-7 lg:p-8 space-y-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                        Six Signature Safari Stops
                      </h3>
                      <span className="text-xs text-[#525866]">
                        Half-day &amp; full-day guided village circuit
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                      {BISHNOI_SAFARI_DATA.stops.map((stop) => (
                        <div
                          key={stop.order}
                          className="bg-[#FAF8F4] border border-[#E6DFD1] rounded-lg p-4 space-y-1.5"
                        >
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono text-[#B07C25] font-semibold tabular-nums">
                              {stop.order}
                            </span>
                            <span aria-hidden="true" className="text-[#C8BFA9]">·</span>
                            <span className="font-medium text-[#0E6B6B]">{stop.subtitle}</span>
                          </div>
                          <h4 className="font-serif text-lg font-semibold text-[#171A21] leading-snug">
                            {stop.title}
                          </h4>
                          <p className="text-xs sm:text-[13px] text-[#3E434E] leading-relaxed">
                            {stop.description}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Responsible Tourism Note */}
                    <div className="bg-[#F4F0E7] border border-[#E0D8C8] rounded-lg px-4 py-3 flex items-start gap-2.5 text-xs text-[#3E434E]">
                      <ShieldCheck className="w-4 h-4 text-[#0E6B6B] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{BISHNOI_SAFARI_DATA.responsibleNote}</span>
                    </div>
                  </div>

                  {/* Footer: Organizer Details, Source Credit & Links */}
                  <div className="px-5 sm:px-7 lg:px-8 py-4 border-t border-[#EFEAE0] bg-[#FCFBF8] flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs text-[#525866]">
                      <p className="font-semibold text-[#171A21]">
                        {BISHNOI_SAFARI_DATA.organizerName}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{BISHNOI_SAFARI_DATA.address}</span>
                        <a
                          href={`tel:${BISHNOI_SAFARI_DATA.phone.replace(/[^+\d]/g, '')}`}
                          className="inline-flex items-center gap-1 font-medium text-[#183D7A] hover:underline"
                        >
                          <Phone className="w-3 h-3" aria-hidden="true" />
                          {BISHNOI_SAFARI_DATA.phone}
                        </a>
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        Content &amp; photos adapted from{' '}
                        <a
                          href={BISHNOI_SAFARI_DATA.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#183D7A] hover:underline"
                        >
                          bishnoivillagesafari.co.in
                        </a>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={BISHNOI_SAFARI_DATA.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold text-[#183D7A] bg-white border border-[#D8CFBE] hover:border-[#183D7A] transition-colors"
                      >
                        Visit Official Site
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${BISHNOI_SAFARI_DATA.mapsQuery}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] transition-colors"
                      >
                        Directions
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </ScrollReveal3D>
            </>
          )}

          {/* Temples Nearby Excursion Card (Osian) */}
          {activeTab === 'temples' && (
            <div className="bg-[#FAF8F4] border border-[#E0D8C8] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                  Nearby Ancient Temple Excursion · 65 km North
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                  Osian — Sachiya Mata &amp; Mahavira Sandstone Temples
                </h3>
                <p className="text-sm text-[#3E434E] leading-relaxed">
                  Renowned 8th–12th century Gurjara-Pratihara carved sandstone oasis temples paired
                  with golden Thar desert sunset views, ~1 hr 20 min drive from Jodhpur.
                </p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Sachiya+Mata+Temple+Osian+Jodhpur+Rajasthan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
              >
                Directions
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {/* Interactive 3D Coverflow & Map (All & Heritage tabs) */}
          {(activeTab === 'all' || activeTab === 'heritage') && (
            <>
              <SelfDrawingHeritageDivider />
              <ScrollReveal3D>
                <SpatialDeckGallery />
              </ScrollReveal3D>
              <ScrollReveal3D>
                <JodhpurInteractiveMap />
              </ScrollReveal3D>
            </>
          )}
        </section>
      )}

      {/* TAB: Resorts & Heritage Stays */}
      {focus === 'jodhpur' && activeTab === 'resorts' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0D8C8] pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="font-mono text-xs tracking-widest uppercase text-[#0E6B6B] font-semibold">
                Royal Palaces, Garden Resorts &amp; Boutique Havelis
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21]">
                Resorts &amp; Heritage Stays in Jodhpur
              </h2>
              <p className="text-xs sm:text-sm text-[#525866]">
                Curated Jodhpur resorts, palaces, and boutique havelis with road distance from
                ICMR–NIHR, New Pali Road.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'All', label: 'All Stays' },
                  { id: 'luxury', label: 'Palaces & Luxury' },
                  { id: 'boutique', label: 'Resorts & Havelis' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setResortFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    resortFilter === opt.id
                      ? 'bg-[#183D7A] text-white border-[#183D7A]'
                      : 'bg-white text-[#3E434E] border-[#D8CFBE] hover:border-[#183D7A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-10">
            {resortGroups.map((group) =>
              group.data ? (
                <div key={group.id} className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#EFEAE0]">
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                      {group.data.tier}
                    </h3>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#0E6B6B] font-semibold">
                      {group.data.hotels.length} Properties
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {group.data.hotels.map((hotel) => (
                      <article
                        key={hotel.name}
                        className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
                      >
                        <div>
                          <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE0] relative">
                            <ResilientImage
                              src={hotel.image}
                              alt={`${hotel.name}, ${hotel.area}, Jodhpur`}
                              fallbackTitle={hotel.name}
                              fallbackSubtitle={hotel.area}
                              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded bg-[#0B1426]/82 backdrop-blur-sm text-[11px] font-mono font-semibold text-white tabular-nums">
                              {hotel.distanceKm} · {hotel.estTime}
                            </span>
                          </div>

                          <div className="p-4 sm:p-5 space-y-1.5">
                            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#171A21] leading-snug">
                              {hotel.name}
                            </h4>
                            <p className="text-xs text-[#525866] inline-flex items-start gap-1.5 leading-relaxed">
                              <MapPin
                                className="w-3.5 h-3.5 text-[#183D7A] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{hotel.area}</span>
                            </p>
                          </div>
                        </div>

                        <div className="px-4 sm:px-5 py-3 border-t border-[#EFEAE0] bg-[#FCFBF8] flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#525866]">
                            <span className="font-semibold text-[#183D7A] tabular-nums">
                              {hotel.distanceKm}
                            </span>{' '}
                            from venue
                          </span>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${hotel.mapsQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#183D7A] hover:underline shrink-0"
                          >
                            Map
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null,
            )}
          </div>
        </section>
      )}

      {/* TAB: Experience Rajasthan — Living Culture, Folk Arts & Responsible Tourism */}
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

      {/* TAB: Markets & Crafts — Take a Piece of Rajasthan Home */}
      {focus === 'jodhpur' && activeTab === 'markets' && (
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

      {/* TAB: Food — Taste of Jodhpur with Real Dish Photos & Famous Locations */}
      {focus === 'jodhpur' && activeTab === 'food' && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <ScrollReveal3D>
            <div className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
              <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-[#EFEAE0]">
                <ResilientImage
                  src={ASSETS.culinaryThali}
                  alt="Authentic Jodhpuri cuisine spread: Mirchi Bada, Pyaaz Kachori, Dal Baati Churma, Makhaniya Lassi, and Mawa Kachori"
                  fallbackTitle="Taste of Jodhpur"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
                <p className="font-mono text-xs tracking-widest uppercase text-[#A84426] font-semibold">
                  Digital Food Trail · Iconic Spots &amp; Verified Addresses
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21]">
                  Famous Food of Jodhpur — Eight Must-Try Dishes
                </h2>
                <p className="text-sm text-[#3E434E] leading-relaxed">
                  Explore authentic Marwari flavours with real photos, the most famous local eatery
                  for each dish, street addresses, typical timings, dietary notes, and one-tap
                  Google Maps directions.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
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
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

          {/* Balanced 2-Column Food Cards with Large Photos & Full Verified Location Address */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDishes.map((dish) => (
              <ScrollReveal3D key={dish.number}>
                <article className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col sm:flex-row group">
                  <div className="sm:w-52 md:w-56 lg:w-52 shrink-0 aspect-[16/10] sm:aspect-auto bg-[#EFEAE0] relative overflow-hidden">
                    <ResilientImage
                      src={dish.image}
                      alt={`${dish.name} — famous Jodhpur dish served at ${dish.famousPlace}`}
                      fallbackTitle={dish.name}
                      fallbackSubtitle={dish.famousPlace}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#0B1426]/80 backdrop-blur-sm font-mono text-[11px] font-semibold text-[#E8C57B] tabular-nums">
                      {dish.number}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold text-[#171A21] leading-tight">
                          {dish.name}
                        </h3>
                        <span className="font-hindi text-xs text-[#A84426] shrink-0">
                          {dish.hindiName}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-[#3E434E] leading-relaxed">
                        {dish.description}
                      </p>

                      {/* Famous Spot & Full Verified Address Box */}
                      <div className="bg-[#FAF8F4] border border-[#E6DFD1] rounded-lg p-3 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183D7A]">
                            <MapPin className="w-3.5 h-3.5 text-[#A84426] shrink-0" aria-hidden="true" />
                            Famous at: {dish.famousPlace}
                          </span>
                          {dish.timings && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#525866] tabular-nums">
                              <Clock className="w-3 h-3 text-[#B07C25] shrink-0" aria-hidden="true" />
                              {dish.timings}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] sm:text-xs text-[#3E434E] leading-snug">
                          {dish.address}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#EFEAE0] flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-1 text-[11px] max-w-[70%]">
                        <p className="font-semibold text-[#0E6B6B] inline-flex items-center gap-1">
                          <Utensils className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {dish.dietaryTags}
                        </p>
                        <p className="text-[#525866] leading-snug">
                          <span className="font-semibold text-[#171A21]">Allergen: </span>
                          {dish.allergenNote}
                        </p>
                      </div>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${dish.mapsQuery}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] transition-colors whitespace-nowrap shrink-0"
                      >
                        Directions
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </ScrollReveal3D>
            ))}
          </div>

          <p className="text-[11px] text-[#525866] text-center">
            Note: Eatery timings are indicative—please confirm current hours via Google Maps before
            visiting. Individual commercial establishments are listed purely as heritage culinary
            references.
          </p>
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

            <div className="space-y-10">
              {ACCOMMODATION_TIERS.map((category) => (
                <div key={category.tier} className="space-y-4">
                  <div className="px-1 pb-3 border-b border-[#E0D8C8] flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#171A21]">
                      {category.tier}
                    </h3>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#0E6B6B] font-semibold">
                      {category.hotels.length} Properties
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {category.hotels.map((hotel) => (
                      <article
                        key={hotel.name}
                        className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
                      >
                        <div>
                          <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE0] relative">
                            <ResilientImage
                              src={hotel.image}
                              alt={`${hotel.name}, ${hotel.area}, Jodhpur`}
                              fallbackTitle={hotel.name}
                              fallbackSubtitle={hotel.area}
                              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded bg-[#0B1426]/82 backdrop-blur-sm text-[11px] font-mono font-semibold text-white tabular-nums">
                              {hotel.distanceKm} · {hotel.estTime}
                            </span>
                          </div>

                          <div className="p-4 sm:p-5 space-y-1.5">
                            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#171A21] leading-snug">
                              {hotel.name}
                            </h4>
                            <p className="text-xs text-[#525866] inline-flex items-start gap-1.5 leading-relaxed">
                              <MapPin
                                className="w-3.5 h-3.5 text-[#183D7A] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{hotel.area}</span>
                            </p>
                          </div>
                        </div>

                        <div className="px-4 sm:px-5 py-3 border-t border-[#EFEAE0] bg-[#FCFBF8] flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#525866]">
                            <span className="font-semibold text-[#183D7A] tabular-nums">
                              {hotel.distanceKm}
                            </span>{' '}
                            from venue
                          </span>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${hotel.mapsQuery}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#183D7A] hover:underline shrink-0"
                          >
                            Map
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </article>
                    ))}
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

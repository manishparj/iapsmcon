import { ASSETS, OFFICIAL_PENDING_NOTICES } from '../data/conferenceData';
import type { NavSection, PortalSubTab, ProgrammeFocus } from '../types/navigation';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { ComingSoonPanel } from './ComingSoonPanel';
import { ResilientImage } from './ResilientImage';
import { KineticHeadline, ScrollReveal3D, SpatialParallaxBanner } from './SpatialMotion';

const PROGRAMME_HERO_META: Record<
  ProgrammeFocus,
  { eyebrow: string; title: string; subtitle: string; comingSoonDesc: string; sectionId: string }
> = {
  all: {
    eyebrow: 'Scientific & Abstracts · Scientific Program',
    title: 'Scientific Program',
    subtitle: OFFICIAL_PENDING_NOTICES.programme,
    comingSoonDesc:
      'The complete day-wise scientific schedule, keynote sessions, and plenary tracks will be announced here shortly.',
    sectionId: 'programme',
  },
  workshops: {
    eyebrow: 'Scientific & Abstracts · Pre-Conference Workshops',
    title: 'Pre-Conference Workshops',
    subtitle: OFFICIAL_PENDING_NOTICES.workshops,
    comingSoonDesc:
      'Details on pre-conference skill workshops, faculty, venues, and seat availability will be updated here shortly.',
    sectionId: 'workshops',
  },
  awards: {
    eyebrow: 'Scientific & Abstracts · Award Categories',
    title: 'Award Categories',
    subtitle: OFFICIAL_PENDING_NOTICES.awards,
    comingSoonDesc:
      'Award categories, eligibility criteria, and submission guidelines for national competitions will be published here shortly.',
    sectionId: 'awards',
  },
  quiz: {
    eyebrow: 'Scientific & Abstracts · Public Health Quiz',
    title: 'Public Health Quiz',
    subtitle: OFFICIAL_PENDING_NOTICES.quiz,
    comingSoonDesc:
      'Rules, team registration guidelines, and schedule details for the National Public Health Quiz will be available here shortly.',
    sectionId: 'quiz',
  },
};

interface ProgrammeViewProps {
  onNavigate: (section: NavSection, portalTab?: PortalSubTab) => void;
  initialFocus?: ProgrammeFocus;
}

export function ProgrammeView({ initialFocus }: ProgrammeViewProps) {
  const activeFocus: ProgrammeFocus = initialFocus ?? 'all';
  const heroMeta = PROGRAMME_HERO_META[activeFocus];
  const progBannerSrc =
    activeFocus === 'workshops'
      ? ASSETS.workshopsBanner
      : activeFocus === 'awards'
        ? ASSETS.awardsBanner
        : activeFocus === 'quiz'
          ? ASSETS.quizBanner
          : ASSETS.conferenceAuditorium;
  const progBannerAlt =
    activeFocus === 'workshops'
      ? 'Pre-conference hands-on public health workshop session'
      : activeFocus === 'awards'
        ? 'Gold academic excellence trophy on royal blue stage'
        : activeFocus === 'quiz'
          ? 'National Public Health Quiz stage podiums'
          : 'IAPSMCON 2028 plenary auditorium inspired by Rajasthani sandstone arches';

  return (
    <div className="pb-20 space-y-12">
      {/* Focused Submenu-Specific Scientific Header */}
      <SpatialParallaxBanner
        className="border-b border-[#E0D8C8] bg-[#0D172A] min-h-[260px] sm:min-h-[300px] flex items-end"
        background={
          <>
            <ResilientImage
              src={progBannerSrc}
              alt={progBannerAlt}
              fallbackTitle={heroMeta.title}
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className={
                activeFocus === 'all'
                  ? 'absolute inset-0 bg-gradient-to-t from-[#0A1326]/95 via-[#0A1326]/65 to-[#0A1326]/30'
                  : 'absolute inset-0 bg-gradient-to-r from-[#0A1326]/92 via-[#0A1326]/55 to-[#0A1326]/15'
              }
            />
            {activeFocus === 'all' && (
              <div className="absolute inset-0 z-[4] opacity-75">
                <AmbientDesertCanvas />
              </div>
            )}
          </>
        }
      >
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium">
                {heroMeta.eyebrow}
              </p>
              <KineticHeadline
                as="h1"
                text={heroMeta.title}
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white"
              />
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                {heroMeta.subtitle}
              </p>
            </div>
          </div>
        </div>
      </SpatialParallaxBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <ScrollReveal3D>
          <ComingSoonPanel
            id={heroMeta.sectionId}
            eyebrow={heroMeta.eyebrow}
            title="Coming Soon..."
            description={heroMeta.comingSoonDesc}
          />
        </ScrollReveal3D>
      </div>
    </div>
  );
}

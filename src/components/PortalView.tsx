import { ASSETS } from '../data/conferenceData';
import type { PortalFocus, PortalSubTab } from '../types/navigation';
import { ComingSoonPanel } from './ComingSoonPanel';
import { FeeStructurePanel } from './FeeStructurePanel';
import { RegistrationStatusCheck } from './RegistrationStatusCheck';
import { RegistrationWizard } from './RegistrationWizard';
import { ResilientImage } from './ResilientImage';
import {
  CinematicTabStage,
  KineticHeadline,
  ScrollReveal3D,
  SpatialParallaxBanner,
} from './SpatialMotion';

interface PortalViewProps {
  initialTab: PortalSubTab;
  focus?: PortalFocus;
}

const PORTAL_HERO_META: Record<
  PortalFocus,
  { eyebrow: string; title: string; subtitle: string }
> = {
  fees: {
    eyebrow: 'Registration · Guidelines & Fee Structure',
    title: 'Guidelines & Fee Structure',
    subtitle:
      'Review registration slabs, category-wise fees including 18% GST, and delegate guidelines.',
  },
  registration: {
    eyebrow: 'Registration · Online Registration',
    title: 'Register For The 55th IAPSMCON 2028',
    subtitle:
      'Complete your delegate category selection, personal, contact, affiliation, membership, and medical registration details in one single form.',
  },
  status: {
    eyebrow: 'Registration · Status & Payment',
    title: 'Check Registration / Payment Status',
    subtitle:
      'Verify your registration details, check payment confirmation, and proceed to payment if pending.',
  },
  abstracts: {
    eyebrow: 'Scientific & Abstracts · Abstract Submission',
    title: 'Abstract Submission',
    subtitle:
      'Structured abstract guidelines, topic tracks, blind-review requirements, and submission preview.',
  },
  brochure: {
    eyebrow: 'Downloads & Media · Brochure',
    title: 'Brochure & Downloads',
    subtitle: 'Official conference brochure outline, circulars, and planned releases.',
  },
  gallery: {
    eyebrow: 'Downloads & Media · Gallery',
    title: 'Gallery',
    subtitle: 'Official event photography archive for IAPSMCON 2028, Jodhpur.',
  },
};

export function PortalView({ initialTab, focus }: PortalViewProps) {
  const effectiveFocus: PortalFocus =
    focus ??
    (initialTab === 'abstracts'
      ? 'abstracts'
      : initialTab === 'downloads'
        ? 'brochure'
        : 'registration');
  const heroMeta = PORTAL_HERO_META[effectiveFocus];

  const portalBannerSrc =
    effectiveFocus === 'registration' || effectiveFocus === 'fees' || effectiveFocus === 'status'
      ? ASSETS.registrationBanner
      : effectiveFocus === 'abstracts'
        ? ASSETS.abstractsBanner
        : effectiveFocus === 'brochure'
          ? ASSETS.brochureBanner
          : ASSETS.galleryBanner;
  const portalBannerAlt =
    effectiveFocus === 'registration' || effectiveFocus === 'fees' || effectiveFocus === 'status'
      ? 'Online registration laptop and contactless payment card for IAPSMCON 2028'
      : effectiveFocus === 'abstracts'
        ? 'Scientific manuscript charts and digital tablet for abstract submission'
        : effectiveFocus === 'brochure'
          ? 'Conference brochure folder and fountain pen on slate desk'
          : 'Professional camera lens in conference auditorium for official photo gallery';

  const isRegistrationPage = effectiveFocus === 'registration';

  return (
    <div className={`pb-20 space-y-10 ${isRegistrationPage ? 'font-readable' : ''}`}>
      {/* Focused Submenu-Specific Portal Header */}
      <SpatialParallaxBanner
        className="border-b border-[#E0D8C8] bg-[#0D172A] min-h-[280px] sm:min-h-[320px] flex items-end"
        background={
          <>
            <ResilientImage
              src={portalBannerSrc}
              alt={portalBannerAlt}
              fallbackTitle={heroMeta.title}
              className="w-full h-full object-cover object-right sm:object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#091224]/92 via-[#091224]/56 to-[#091224]/15"
            />
          </>
        }
      >
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-2.5">
          <p
            className={
              isRegistrationPage
                ? 'text-sm font-semibold text-[#E8C57B] tracking-normal'
                : 'font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium'
            }
          >
            {heroMeta.eyebrow}
          </p>
          <KineticHeadline
            as="h1"
            text={heroMeta.title}
            className={
              isRegistrationPage
                ? 'text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-tight tracking-normal'
                : 'font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white'
            }
          />
          <p
            className={
              isRegistrationPage
                ? 'text-[15px] sm:text-base text-white/95 leading-relaxed max-w-2xl'
                : 'text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl'
            }
          >
            {heroMeta.subtitle}
          </p>
        </div>
      </SpatialParallaxBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      <CinematicTabStage sceneKey={effectiveFocus}>
      {/* FEES ONLY (#fees) */}
      {effectiveFocus === 'fees' && (
        <section className="space-y-8">
          <ScrollReveal3D>
            <FeeStructurePanel />
          </ScrollReveal3D>
        </section>
      )}

      {/* ONLINE REGISTRATION ONLY (#registration) */}
      {effectiveFocus === 'registration' && (
        <section>
          <RegistrationWizard />
        </section>
      )}

      {/* CHECK REGISTRATION / PAYMENT STATUS (#status) */}
      {effectiveFocus === 'status' && <RegistrationStatusCheck />}

      {/* ABSTRACT SUBMISSION ONLY (#abstracts) */}
      {effectiveFocus === 'abstracts' && (
        <ScrollReveal3D>
          <ComingSoonPanel
            id="abstracts"
            eyebrow="Scientific & Abstracts · Abstract Submission"
            title="Coming Soon..."
            description="Online abstract submission guidelines, scientific tracks, and the submission portal will open here shortly."
          />
        </ScrollReveal3D>
      )}

      {/* BROCHURE & DOWNLOADS ONLY (#brochure) */}
      {effectiveFocus === 'brochure' && (
        <ScrollReveal3D>
          <ComingSoonPanel
            id="brochure"
            eyebrow="Downloads & Media · Brochure"
            title="Coming Soon..."
            description="The official conference brochure, circulars, and downloadable publications will be made available here shortly."
          />
        </ScrollReveal3D>
      )}

      {/* GALLERY ONLY (#gallery) */}
      {effectiveFocus === 'gallery' && (
        <ScrollReveal3D>
          <ComingSoonPanel
            id="gallery"
            eyebrow="Downloads & Media · Gallery"
            title="Coming Soon..."
            description="Official photography and media highlights from the 55th IAPSMCON 2028 in Jodhpur will be archived here."
          />
        </ScrollReveal3D>
      )}
      </CinematicTabStage>
      </div>
    </div>
  );
}

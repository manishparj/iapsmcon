import { ASSETS } from '../data/conferenceData';
import type { PortalFocus, PortalSubTab } from '../types/navigation';
import { ComingSoonPanel } from './ComingSoonPanel';
import { RegistrationStatusCheck } from './RegistrationStatusCheck';
import {
  REFERENCE_FEE_CATEGORIES,
  REFERENCE_FEE_SLABS,
  RegistrationWizard,
} from './RegistrationWizard';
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
          <div id="fees" className="scroll-mt-32 space-y-5">
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                Registration
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#171A21]">
                Guidelines &amp; Fee Structure
              </h2>
              <p className="text-xs text-[#525866] sm:hidden">
                Scroll across to see all fee slabs.
              </p>
            </div>

            <div
              role="region"
              aria-label="Registration fee schedule"
              tabIndex={0}
              className="bg-white border border-[#E0D8C8] rounded-xl overflow-x-auto"
            >
              <table
                aria-label="IAPSMCON 2028 registration fees"
                className="w-full text-left border-collapse min-w-[760px]"
              >
                <thead>
                  <tr className="border-b border-[#E0D8C8] bg-[#FAF8F4] text-xs font-semibold text-[#525866]">
                    <th scope="col" className="py-3.5 px-5">Category</th>
                    <th scope="col" className="py-3.5 px-5">Sub-Category</th>
                    {REFERENCE_FEE_SLABS.map((slab) => (
                      <th key={slab.index} scope="col" className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="block text-[#171A21]">{slab.short}</span>
                        {slab.index < 2 && (
                          <span className="block font-mono font-normal text-[11px] text-[#525866] mt-0.5 tabular-nums">
                            {slab.dates}
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                {(
                  [
                    'National Delegates',
                    'Post Graduate Students',
                    'Others',
                    'International',
                  ] as const
                ).map((groupName) => {
                  const rows = REFERENCE_FEE_CATEGORIES.filter((c) => c.group === groupName);
                  return (
                    <tbody key={groupName} className="divide-y divide-[#EFEAE0] border-t border-[#E0D8C8] text-sm">
                      {rows.map((row, idx) => (
                        <tr key={row.id} className="hover:bg-[#FCFBF8] transition-colors">
                          {idx === 0 && (
                            <th
                              scope="rowgroup"
                              rowSpan={rows.length}
                              className="py-4 px-5 font-semibold text-[#171A21] align-top bg-[#FCFBF8] border-r border-[#EFEAE0] whitespace-nowrap"
                            >
                              {groupName}
                            </th>
                          )}
                          <th scope="row" className="py-4 px-5 font-medium text-[#2F3440]">
                            {row.label}
                          </th>
                          {row.fees.map((fee, slabIdx) => {
                            const isUsd = row.currency === 'USD';
                            const formattedTotal = isUsd
                              ? `$ ${fee.total.toLocaleString('en-US')}`
                              : `₹ ${fee.total.toLocaleString('en-IN')}`;
                            const accent =
                              slabIdx === 0
                                ? 'text-[#0E6B6B]'
                                : slabIdx === 1
                                  ? 'text-[#183D7A]'
                                  : 'text-[#A84426]';
                            return (
                              <td
                                key={slabIdx}
                                className="py-4 px-4 text-right whitespace-nowrap tabular-nums"
                              >
                                <strong className={`block font-mono text-sm font-semibold ${accent}`}>
                                  {formattedTotal}
                                </strong>
                                {!isUsd && (
                                  <small className="block font-mono text-[11px] text-[#525866]">
                                    ({fee.base.toLocaleString('en-IN')} + GST)
                                  </small>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  );
                })}
              </table>
            </div>

            {/* Registration Notes & Guidelines (Reference-Exact) */}
            <section className="bg-[#F4F0E7] border border-[#E0D8C8] rounded-xl p-5 sm:p-6 space-y-2.5">
              <h3 className="font-serif text-lg font-semibold text-[#171A21]">
                Registration Notes &amp; Guidelines
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#3E434E] list-disc pl-5 leading-relaxed">
                <li>
                  <strong className="text-[#171A21]">Post Graduate Students</strong> must submit an
                  Authentication Certificate from their HoD during registration.
                </li>
                <li>
                  <strong className="text-[#171A21]">Taxes</strong> are included in the registration
                  fees at 18% GST.
                </li>
                <li>
                  <strong className="text-[#171A21]">Spot Registration</strong> delegate kits are
                  subject to availability.
                </li>
                <li>
                  <strong className="text-[#171A21]">Accompanying Persons</strong> do not receive a
                  delegate kit.
                </li>
              </ul>
            </section>
          </div>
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

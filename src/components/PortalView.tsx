import { useEffect, useState, type FormEvent } from 'react';
import { Check, Download, FileText, Images, Send } from 'lucide-react';
import {
  ABSTRACT_TRACKS,
  ANNOUNCEMENTS,
  ASSETS,
  CONFERENCE_META,
  DOWNLOAD_RESOURCES,
  HOMEPAGE_PHOTO_CREDITS,
  OFFICIAL_LINKS,
  OFFICIAL_PENDING_NOTICES,
} from '../data/conferenceData';
import type { PortalFocus, PortalSubTab } from '../types/navigation';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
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
  SelfDrawingHeritageDivider,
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

interface SubmittedAbstract {
  trackingId: string;
  title: string;
  track: string;
  preference: 'Oral Presentation' | 'E-Poster' | 'Either';
  presentingAuthor: string;
  affiliation: string;
  wordCount: number;
  submittedAt: string;
  stage: 'Received & Screening' | 'Under Blind Review';
}

const ABS_STORAGE_KEY = 'iapsmcon2028_submitted_abstracts';

export function PortalView({ initialTab, focus }: PortalViewProps) {
  const effectiveFocus: PortalFocus =
    focus ??
    (initialTab === 'abstracts'
      ? 'abstracts'
      : initialTab === 'downloads'
        ? 'brochure'
        : 'registration');
  const heroMeta = PORTAL_HERO_META[effectiveFocus];

  // --- Abstract State ---
  const [absTitle, setAbsTitle] = useState('');
  const [absTrack, setAbsTrack] = useState<string>(ABSTRACT_TRACKS[0]);
  const [absPref, setAbsPref] = useState<'Oral Presentation' | 'E-Poster' | 'Either'>(
    'Oral Presentation',
  );
  const [absAuthor, setAbsAuthor] = useState('');
  const [absAffiliation, setAbsAffiliation] = useState('');
  const [absBody, setAbsBody] = useState('');
  const [absBlindedConfirm, setAbsBlindedConfirm] = useState(false);
  const [absError, setAbsError] = useState('');
  const [abstracts, setAbstracts] = useState<SubmittedAbstract[]>(() => {
    try {
      const raw = window.localStorage.getItem(ABS_STORAGE_KEY);
      return raw
        ? (JSON.parse(raw) as SubmittedAbstract[])
        : [
            {
              trackingId: 'ABS-2028-1042',
              title:
                'Community Heat-Stress Adaptation & Primary Care Readiness Across Western Rajasthan Districts',
              track: 'Climate Change, Desert & Environmental Health',
              preference: 'Oral Presentation',
              presentingAuthor: 'Sample Entry (Illustrative)',
              affiliation: 'Department of Community Medicine, Jodhpur',
              wordCount: 248,
              submittedAt: 'Demo Record',
              stage: 'Under Blind Review',
            },
          ];
    } catch {
      return [];
    }
  });

  // --- Downloads state ---
  const [previewDocId, setPreviewDocId] = useState<string>(DOWNLOAD_RESOURCES[0].id);

  const wordCount = absBody.trim() ? absBody.trim().split(/\s+/).length : 0;

  const handleAbstractSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!absTitle.trim() || !absAuthor.trim() || !absAffiliation.trim() || !absBody.trim()) {
      setAbsError('Please fill in the abstract title, author details, affiliation, and text.');
      return;
    }
    if (wordCount > 300) {
      setAbsError(`Abstract exceeds the 300-word limit (currently ${wordCount} words).`);
      return;
    }
    if (!absBlindedConfirm) {
      setAbsError('Please confirm that no identifying institution names appear in the abstract body.');
      return;
    }
    setAbsError('');

    const code = Math.floor(2000 + Math.random() * 7999);
    const newEntry: SubmittedAbstract = {
      trackingId: `ABS-2028-${code}`,
      title: absTitle.trim(),
      track: absTrack,
      preference: absPref,
      presentingAuthor: absAuthor.trim(),
      affiliation: absAffiliation.trim(),
      wordCount,
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      stage: 'Received & Screening',
    };

    const next = [newEntry, ...abstracts];
    setAbstracts(next);
    try {
      window.localStorage.setItem(ABS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    setAbsTitle('');
    setAbsBody('');
    setAbsBlindedConfirm(false);
  };

  const handleDownloadBrief = (docId: string) => {
    const doc = DOWNLOAD_RESOURCES.find((d) => d.id === docId);
    if (!doc) return;
    const content = [
      `${CONFERENCE_META.shortName} — ${CONFERENCE_META.theme}`,
      `${CONFERENCE_META.tagline}`,
      `Proposed Host: ${CONFERENCE_META.hostInstitution}`,
      `Proposed Dates: ${CONFERENCE_META.proposedDates}`,
      '',
      `DOCUMENT: ${doc.title}`,
      `CATEGORY: ${doc.category}`,
      '------------------------------------------------------------',
      doc.summary,
      '',
      'INCLUDED SECTIONS:',
      ...doc.contents.map((line, i) => `  ${i + 1}. ${line}`),
      '',
      `NOTE: ${CONFERENCE_META.governanceNote}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IAPSMCON-2028-${doc.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeDoc =
    DOWNLOAD_RESOURCES.find((d) => d.id === previewDocId) ?? DOWNLOAD_RESOURCES[0];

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

  return (
    <div className="pb-20 space-y-10">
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
          <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium">
            {heroMeta.eyebrow}
          </p>
          <KineticHeadline
            as="h1"
            text={heroMeta.title}
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white"
          />
          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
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
        <section id="abstracts" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAbstractSubmit}
            className="lg:col-span-7 bg-white border border-[#E0D8C8] rounded-lg p-6 sm:p-8 space-y-5"
          >
            <div className="border-b border-[#EFEAE0] pb-4 space-y-1.5">
              <h2 className="font-serif text-2xl font-semibold text-[#171A21]">
                Abstract Submission
              </h2>
              <p className="text-xs font-medium text-[#183D7A]">
                {OFFICIAL_PENDING_NOTICES.abstracts}
              </p>
              <p className="text-xs text-[#525866]">
                Structured abstracts (Background, Methods, Results, Conclusion) up to 300 words
                routed for double-blind scientific peer review (interactive preview below).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Scientific Track</span>
                <select
                  value={absTrack}
                  onChange={(e) => setAbsTrack(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md focus:border-[#183D7A] focus:bg-white focus:outline-none"
                >
                  {ABSTRACT_TRACKS.map((track) => (
                    <option key={track} value={track}>
                      {track}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Presentation Preference</span>
                <select
                  value={absPref}
                  onChange={(e) =>
                    setAbsPref(e.target.value as 'Oral Presentation' | 'E-Poster' | 'Either')
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md focus:border-[#183D7A] focus:bg-white focus:outline-none"
                >
                  <option value="Oral Presentation">Oral Presentation</option>
                  <option value="E-Poster">Digital E-Poster</option>
                  <option value="Either">Either (Scientific Committee Decision)</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#171A21]">Abstract Title</span>
              <input
                type="text"
                required
                value={absTitle}
                onChange={(e) => setAbsTitle(e.target.value)}
                placeholder="Enter concise, descriptive research title"
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md focus:border-[#183D7A] focus:bg-white focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">Presenting Author</span>
                <input
                  type="text"
                  required
                  value={absAuthor}
                  onChange={(e) => setAbsAuthor(e.target.value)}
                  placeholder="Dr. / Mr. / Ms. Full Name"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md focus:border-[#183D7A] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#171A21]">
                  Institution (Hidden During Blind Review)
                </span>
                <input
                  type="text"
                  required
                  value={absAffiliation}
                  onChange={(e) => setAbsAffiliation(e.target.value)}
                  placeholder="Department & Medical College / Institute"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md focus:border-[#183D7A] focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#171A21]">
                  Structured Abstract Body (Background, Methods, Results, Conclusion)
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    wordCount > 300 ? 'text-[#A84426] font-semibold' : 'text-[#525866]'
                  }`}
                >
                  {wordCount} / 300 words
                </span>
              </div>
              <textarea
                rows={6}
                required
                value={absBody}
                onChange={(e) => setAbsBody(e.target.value)}
                placeholder="Background: ...&#10;Methods: ...&#10;Results: ...&#10;Conclusion: ..."
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D8CFBE] rounded-md focus:border-[#183D7A] focus:bg-white focus:outline-none leading-relaxed"
              />
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={absBlindedConfirm}
                onChange={(e) => setAbsBlindedConfirm(e.target.checked)}
                className="mt-0.5 rounded border-[#D8CFBE] text-[#183D7A]"
              />
              <span className="text-xs text-[#3E434E] leading-relaxed">
                I confirm this abstract text is anonymised for double-blind peer review and contains
                original scientific work.
              </span>
            </label>

            {absError && (
              <p role="alert" className="text-xs text-[#A84426] font-medium">
                {absError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0E6B6B] hover:bg-[#0A5454] rounded-md transition-colors whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              Submit Abstract for Tracking
            </button>
          </form>

          {/* Submitted Abstracts Tracker */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E0D8C8] rounded-lg p-6 space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#EFEAE0] pb-3">
                <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                  Abstract Status Tracker
                </h3>
                <span className="font-mono text-xs text-[#525866] tabular-nums">
                  {abstracts.length} Records
                </span>
              </div>

              <div className="divide-y divide-[#EFEAE0]">
                {abstracts.map((item) => (
                  <article key={item.trackingId} className="py-4 first:pt-1 last:pb-0 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#183D7A] tabular-nums">
                        {item.trackingId}
                      </span>
                      <span className="text-[#0E6B6B] font-medium inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        {item.stage}
                      </span>
                    </div>
                    <h4 className="font-serif text-base font-semibold text-[#171A21] leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#525866]">
                      {item.track} · {item.preference} ·{' '}
                      <span className="tabular-nums">{item.wordCount} words</span>
                    </p>
                    <p className="text-xs text-[#3E434E]">
                      {item.presentingAuthor} — {item.affiliation}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BROCHURE & DOWNLOADS ONLY (#brochure) */}
      {effectiveFocus === 'brochure' && (
        <div className="space-y-12">
          <section id="brochure" className="scroll-mt-32 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E0D8C8] pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                  01. Official Publications & Circulars
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                  Brochure & Downloads
                </h2>
                <p className="text-xs font-medium text-[#183D7A] mt-1">
                  {OFFICIAL_PENDING_NOTICES.brochure}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 bg-white border border-[#E0D8C8] rounded-lg divide-y divide-[#EFEAE0]">
                {DOWNLOAD_RESOURCES.map((doc) => {
                  const selected = doc.id === activeDoc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setPreviewDocId(doc.id)}
                      className={`w-full text-left p-5 transition-colors flex items-start justify-between gap-4 ${
                        selected ? 'bg-[#F4F0E7]' : 'hover:bg-[#FCFBF8]'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-[#0E6B6B] font-medium">{doc.category}</p>
                        <p className="font-serif text-lg font-semibold text-[#171A21]">
                          {doc.title}
                        </p>
                        <p className="text-xs text-[#525866]">{doc.format}</p>
                      </div>
                      <FileText
                        className={`w-5 h-5 shrink-0 mt-1 ${
                          selected ? 'text-[#183D7A]' : 'text-[#8C919E]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Interactive Brochure / Circular Reader */}
              <div className="lg:col-span-7">
                <CinematicTabStage sceneKey={activeDoc.id}>
                  <div className="bg-white border border-[#E0D8C8] rounded-lg p-6 sm:p-8 space-y-6 shadow-sm">
                    <div className="border-b border-[#EFEAE0] pb-5 flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1.5 max-w-lg">
                        <p className="text-xs text-[#B07C25] font-medium uppercase tracking-wider">
                          {activeDoc.category} · {activeDoc.format}
                        </p>
                        <h3 className="font-serif text-3xl font-semibold text-[#171A21]">
                          {activeDoc.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDownloadBrief(activeDoc.id)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        Download Brief
                      </button>
                    </div>

                    <p className="text-sm sm:text-[15px] text-[#3E434E] leading-relaxed">
                      {activeDoc.summary}
                    </p>

                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#525866]">
                        Included Sections & Structure
                      </h4>
                      <ol className="divide-y divide-[#EFEAE0] border-y border-[#EFEAE0]">
                        {activeDoc.contents.map((item, idx) => (
                          <li
                            key={item}
                            className="py-3 flex items-baseline gap-3 text-sm text-[#171A21]"
                          >
                            <span className="font-mono text-xs text-[#B07C25] tabular-nums">
                              0{idx + 1}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <p className="text-xs text-[#525866]">
                      Final graphic print PDFs will be uploaded upon Organising Committee sign-off
                      on official dates, tariffs, and institutional logos.
                    </p>
                  </div>
                </CinematicTabStage>
              </div>
            </div>
          </section>

          <SelfDrawingHeritageDivider />

          {/* Planned Releases & Conference Dispatch */}
          <ScrollReveal3D>
            <section className="space-y-5">
              <div className="border-b border-[#E0D8C8] pb-4">
                <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                  02. Conference Dispatch
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                  Planned Releases & Official Circulars
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {ANNOUNCEMENTS.map((ann) => (
                  <article
                    key={ann.id}
                    className="premium-card bg-white border border-[#E0D8C8] rounded-xl p-5 space-y-2"
                  >
                    <div className="text-xs text-[#525866] flex items-center gap-2">
                      <span className="font-semibold text-[#0E6B6B]">{ann.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{ann.date}</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#171A21]">{ann.title}</h3>
                    <p className="text-xs sm:text-sm text-[#3E434E] leading-relaxed">
                      {ann.detail}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </ScrollReveal3D>
        </div>
      )}

      {/* GALLERY ONLY (#gallery) — no duplicated Jodhpur photos */}
      {effectiveFocus === 'gallery' && (
        <ScrollReveal3D>
          <section id="gallery" className="scroll-mt-32 space-y-6">
              <div className="border-b border-[#E0D8C8] pb-4">
                <p className="font-mono text-xs uppercase tracking-widest text-[#0E6B6B] font-semibold inline-flex items-center gap-1.5">
                  <Images className="w-3.5 h-3.5" aria-hidden="true" />
                  03. Conference Event Archive
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">Gallery</h2>
              </div>

              <div className="bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                    Official Conference Photography Coming Soon
                  </h3>
                  <p className="text-sm text-[#3E434E] leading-relaxed">
                    {OFFICIAL_PENDING_NOTICES.gallery} Pre-conference sessions, plenary talks,
                    scientific posters, and cultural evening photographs will be archived here.
                  </p>
                  <p className="text-xs text-[#525866]">
                    Looking for Jodhpur sightseeing and heritage photography? Visit{' '}
                    <span className="font-semibold text-[#171A21]">
                      Travel &amp; Stay → Explore Host City
                    </span>{' '}
                    to avoid repeating the same images across pages.
                  </p>
                </div>

                <a
                  href="#jodhpur"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Host City →
                </a>
              </div>

              {/* Photo Credits & Rajasthan Tourism Visitor Guide */}
              <details className="bg-white border border-[#E0D8C8] rounded-lg p-5">
                <summary className="cursor-pointer text-sm font-semibold text-[#183D7A]">
                  Photo credits &amp; visitor guide
                </summary>
                <div className="pt-4 mt-3 border-t border-[#EFEAE0] space-y-4">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 text-xs text-[#525866]">
                    {HOMEPAGE_PHOTO_CREDITS.map((credit) => (
                      <li key={credit}>· {credit}</li>
                    ))}
                  </ul>
                  <p className="text-xs">
                    <a
                      href={OFFICIAL_LINKS.rajasthanTourism}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#183D7A] hover:underline"
                    >
                      Rajasthan Tourism visitor guide ↗
                    </a>
                  </p>
                </div>
              </details>
            </section>
        </ScrollReveal3D>
      )}
      </CinematicTabStage>
      </div>
    </div>
  );
}

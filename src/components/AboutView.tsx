import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  ASSETS,
  CONFERENCE_DAYS,
  CONFERENCE_META,
  IMPORTANT_DATES,
  INVITATION_LETTER,
  OFFICIAL_LINKS,
  OFFICIAL_PENDING_NOTICES,
  ORGANISING_COMMITTEES,
  THEME_OFFICIAL_COPY,
} from '../data/conferenceData';
import type { AboutFocus, NavSection, PortalSubTab } from '../types/navigation';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { ResilientImage } from './ResilientImage';
import {
  CinematicTabStage,
  KineticHeadline,
  ScrollReveal3D,
  SpatialParallaxBanner,
  SpatialTiltCard,
} from './SpatialMotion';

interface AboutViewProps {
  onNavigate: (section: NavSection, portalTab?: PortalSubTab) => void;
  focus?: AboutFocus;
}

const ABOUT_HERO_META: Record<
  AboutFocus,
  { eyebrow: string; title: string; subtitle: string }
> = {
  host: {
    eyebrow: 'About Us · Host Institution',
    title: 'Host Institution',
    subtitle:
      'Learn about ICMR–National Institute of Health Research, Jodhpur — host institution for the 55th IAPSMCON 2028.',
  },
  about: {
    eyebrow: 'About Us · About the Conference',
    title: 'About the Conference',
    subtitle:
      'Read the official invitation, four-day academic architecture, leadership messages, and key milestones.',
  },
  committees: {
    eyebrow: 'About Us · Governance',
    title: 'Committees & Organizing Team',
    subtitle: 'Structure of the organizing and scientific committees guiding IAPSMCON 2028.',
  },
  mascot: {
    eyebrow: 'About Us · Official Mascot',
    title: 'Our Mascot — MARU',
    subtitle: 'The Spirit of Marwar and the Ambassador of Healthy Communities.',
  },
  theme: {
    eyebrow: 'About Us · Cultural Theme',
    title: 'Our Cultural Theme',
    subtitle:
      'Tradition Meets Tomorrow — connecting Rajasthan’s living heritage with the future of public health.',
  },
};

const HOST_RESEARCH_PILLARS = [
  {
    code: '01',
    title: 'Non-Communicable Diseases & Metabolic Cohorts',
    detail:
      'Longitudinal epidemiology of hypertension, diabetes, cardiovascular risk, and nutrition transitions across urban and rural arid districts of western India.',
  },
  {
    code: '02',
    title: 'Desert, Climate & Environmental Health',
    detail:
      'Pioneering public health research on extreme heat waves, occupational heat stress, desert vector ecology, and climate-resilient primary healthcare.',
  },
  {
    code: '03',
    title: 'Implementation Science & Health Systems',
    detail:
      'Translating national health missions into community-level impact through pragmatic trials, district surveillance, and last-mile digital health tools.',
  },
  {
    code: '04',
    title: 'One Health, Tribal Health & Capacity Building',
    detail:
      'Integrated zoonotic surveillance, tribal maternal-child health equity, and national training fellowships for postgraduate scholars and medical faculty.',
  },
];

const CULTURAL_THEME_MOTIFS = [
  {
    title: 'Indigo Blue City Palette',
    hindi: 'नीली नगरी · स्थापत्य शीतलता',
    swatch: '#183D7A',
    story:
      'Centuries-old lime-and-indigo washed havelis below Mehrangarh Fort represent indigenous passive cooling and community cohesion—echoing preventive medicine’s focus on upstream environment and well-being.',
  },
  {
    title: 'Golden Chittar Sandstone',
    hindi: 'स्वर्णिम बलुआ पत्थर · स्थायित्व',
    swatch: '#B07C25',
    story:
      'Hand-carved jharokhas and interlocking sandstone arches embody endurance across harsh desert climates—symbolising India’s resilient public health infrastructure built for 2047 and beyond.',
  },
  {
    title: 'Living Marwar Music & Hospitality',
    hindi: 'पधारो म्हारे देश · आतिथ्य परंपरा',
    swatch: '#0E6B6B',
    story:
      'From Langa–Manganiyar sarangi melodies at the Cultural Evening to warm Rajasthani fellowship, IAPSMCON 2028 celebrates the human connection at the heart of social medicine.',
  },
];

const ABOUT_JUMP_LINKS = [
  { id: 'host', label: 'Host Institution' },
  { id: 'about', label: 'About the Conference' },
  { id: 'committees', label: 'Committees & Team' },
  { id: 'mascot', label: 'Our Mascot (MARU)' },
  { id: 'theme', label: 'Our Cultural Theme' },
];

const LEADERSHIP_MESSAGES = [
  {
    id: 'chairperson',
    label: 'Organising Chairperson',
    role: 'Organising Chairperson (Proposed)',
    salutation: 'Warm Greetings from the Blue City of Jodhpur',
    institution: 'ICMR–National Institute of Health Research (NIHR), Jodhpur',
    body: 'It is our privilege to host the 55th IAPSMCON 2028 in historic Jodhpur. Under the guiding theme “Tradition Meets Tomorrow”, our vision is to create an academically rigorous, digitally seamless, and deeply welcoming national gathering where public health leaders and postgraduate scholars exchange evidence-based solutions for India’s evolving health landscape.',
  },
  {
    id: 'president',
    label: 'National President, IAPSM',
    role: 'National President, IAPSM (Draft Placeholder)',
    salutation: 'Advancing Preventive & Social Medicine Nationwide',
    institution: 'Indian Association of Preventive and Social Medicine (IAPSM)',
    body: 'IAPSMCON stands as the premier academic forum uniting community medicine departments, research institutes, and public health practitioners. Convening the 2028 national edition in Rajasthan’s desert heartland highlights climate resilience, non-communicable disease prevention, One Health, and digital public health innovation.',
  },
  {
    id: 'secretary',
    label: 'Organising Secretary',
    role: 'Organising Secretary (Proposed)',
    salutation: 'Science, Hospitality & Seamless Delegate Experience',
    institution: 'IAPSMCON 2028 Secretariat · Jodhpur',
    body: 'From hands-on pre-conference workshops and double-blind peer-reviewed abstract sessions to QR-enabled delegate passes and curated Marwar heritage evenings guided by MARU, every element of IAPSMCON 2028 is planned with transparency, warmth, and academic precision.',
  },
];

export function AboutView({ onNavigate, focus = 'host' }: AboutViewProps) {
  const [activeLeaderId, setActiveLeaderId] = useState<string>(LEADERSHIP_MESSAGES[0].id);
  const [committeeFilter, setCommitteeFilter] = useState<string>('All');

  const activeLeader =
    LEADERSHIP_MESSAGES.find((l) => l.id === activeLeaderId) ?? LEADERSHIP_MESSAGES[0];

  const visibleCommittees =
    committeeFilter === 'All'
      ? ORGANISING_COMMITTEES
      : ORGANISING_COMMITTEES.filter((c) => c.name === committeeFilter);

  const heroMeta = ABOUT_HERO_META[focus];

  const aboutBannerSrc =
    focus === 'host'
      ? ASSETS.hostInstituteCampus
      : focus === 'about'
        ? ASSETS.conferenceAuditorium
        : focus === 'committees'
          ? ASSETS.committeesBanner
          : focus === 'mascot'
            ? ASSETS.mascotBanner
            : ASSETS.jaswantThada;
  const aboutBannerAlt =
    focus === 'host'
      ? 'ICMR–National Institute of Health Research campus architecture in Jodhpur, Rajasthan'
      : focus === 'about'
        ? 'IAPSMCON 2028 plenary conference hall'
        : focus === 'committees'
          ? 'Academic leadership boardroom for conference committees'
          : focus === 'mascot'
            ? 'Golden Thar Desert dunes at sunset near Jodhpur'
            : 'Jaswant Thada marble cenotaph and Mehrangarh hills in Jodhpur';

  return (
    <div className="pb-20 space-y-12">
      {/* Focused Submenu-Specific Header Banner */}
      <SpatialParallaxBanner
        className="border-b border-[#E0D8C8] bg-[#0D172A] min-h-[260px] sm:min-h-[300px] flex items-end"
        background={
          <>
            <ResilientImage
              src={aboutBannerSrc}
              alt={aboutBannerAlt}
              fallbackTitle={heroMeta.title}
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className={
                focus === 'committees' || focus === 'mascot'
                  ? 'absolute inset-0 bg-gradient-to-r from-[#0A1326]/92 via-[#0A1326]/58 to-[#0A1326]/18'
                  : 'absolute inset-0 bg-gradient-to-t from-[#0A1326]/95 via-[#0A1326]/60 to-[#0A1326]/20'
              }
            />
            {focus === 'theme' && (
              <div className="absolute inset-0 z-[4] opacity-75">
                <AmbientDesertCanvas />
              </div>
            )}
          </>
        }
      >
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-3">
          <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium">
            {heroMeta.eyebrow}
          </p>
          <KineticHeadline
            as="h1"
            text={heroMeta.title}
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-[1.08]"
          />
          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
            {heroMeta.subtitle}
          </p>
        </div>
      </SpatialParallaxBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* 1. HOST INSTITUTION (#host) */}
        {focus === 'host' && (
        <ScrollReveal3D>
          <section id="host" className="scroll-mt-32 space-y-8">
            <div className="bg-white border border-[#E0D8C8] rounded-xl overflow-hidden shadow-sm">
              <figure className="relative aspect-[16/7] sm:aspect-[21/8] w-full bg-[#EFEAE0] overflow-hidden border-b border-[#E0D8C8]">
                <ResilientImage
                  src={ASSETS.hostInstituteCampus}
                  alt="ICMR–National Institute of Health Research, Jodhpur campus on New Pali Road"
                  fallbackTitle="ICMR–NIHR Jodhpur Campus"
                  className="w-full h-full object-cover object-center"
                />
                <figcaption className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 px-3 py-1.5 rounded-md bg-[#0B1426]/82 backdrop-blur-sm border border-white/20 text-[11px] sm:text-xs font-medium text-white">
                  ICMR–National Institute of Health Research (NIHR), Jodhpur · New Pali Road Campus
                </figcaption>
              </figure>

              <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3 max-w-4xl">
                <p className="font-mono text-xs uppercase tracking-widest text-[#0E6B6B] font-semibold">
                  01. Host Institution
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171A21] leading-tight">
                  ICMR–National Institute of Health Research, Jodhpur
                </h2>
                <p className="text-sm sm:text-[15px] font-medium text-[#171A21] leading-relaxed">
                  {OFFICIAL_PENDING_NOTICES.host}
                </p>
                <p className="text-sm text-[#3E434E] leading-relaxed">
                  Located on New Pali Road in Jodhpur, ICMR–National Institute of Health Research
                  (NIHR), Jodhpur is a premier permanent research institute under the Indian Council
                  of Medical Research (ICMR), Department of Health Research, Ministry of Health
                  &amp; Family Welfare, Government of India.
                </p>
                <p className="text-sm text-[#3E434E] leading-relaxed">
                  Building on decades of pioneering field epidemiology across Rajasthan’s Thar
                  Desert, the institute leads national initiatives in non-communicable disease
                  implementation research, climate-health adaptation, rural community cohorts, and
                  postgraduate public health training—making it an ideal academic steward for the
                  55th IAPSMCON.
                </p>
              </div>

              <div className="pt-4 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#525866] space-y-0.5">
                  <p className="font-semibold text-[#171A21]">
                    Campus Address: New Pali Road, Jodhpur – 342005, Rajasthan
                  </p>
                  <p>Under Indian Council of Medical Research (ICMR), Govt. of India</p>
                </div>

                <a
                  href={OFFICIAL_LINKS.hostInstitute}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Official NIHR Website
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOST_RESEARCH_PILLARS.map((pillar) => (
                <div
                  key={pillar.code}
                  className="bg-white border border-[#E0D8C8] rounded-lg p-5 space-y-2"
                >
                  <p className="font-mono text-xs text-[#B07C25] tabular-nums">{pillar.code}</p>
                  <h3 className="font-serif text-lg font-semibold text-[#171A21] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#3E434E] leading-relaxed">{pillar.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal3D>
        )}

        {/* 2. ABOUT THE CONFERENCE (#about) */}
        {focus === 'about' && (
        <ScrollReveal3D>
          <section id="about" className="scroll-mt-32 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                    02. About the Conference
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171A21] mt-1">
                    {INVITATION_LETTER.heading}
                  </h2>
                </div>

                <div className="bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 space-y-4">
                  {INVITATION_LETTER.paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className={`text-[15px] text-[#2F3440] leading-[1.8] ${
                        idx === 0
                          ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:text-[#183D7A] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none'
                          : ''
                      }`}
                    >
                      {para}
                    </p>
                  ))}
                  <div className="pt-4 border-t border-[#EFEAE0] space-y-1 text-sm text-[#171A21]">
                    <p>{INVITATION_LETTER.signOff}</p>
                    <p className="font-semibold text-[#183D7A]">{INVITATION_LETTER.committee}</p>
                    <p className="text-xs text-[#525866]">{INVITATION_LETTER.hosts}</p>
                  </div>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {CONFERENCE_META.aboutEventHighlights.map((item) => (
                    <li
                      key={item}
                      className="bg-white border border-[#E0D8C8] rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-[#2F3440] leading-relaxed"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#0E6B6B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('programme')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Scientific Programme
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <a
                    href={OFFICIAL_LINKS.iapsm}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B6B] hover:underline"
                  >
                    About IAPSM National (iapsm.org)
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#E0D8C8] rounded-xl p-6 space-y-4">
                <div className="border-b border-[#EFEAE0] pb-3">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#0E6B6B]">
                    Four-Day Academic Architecture
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#171A21] mt-0.5">
                    10 – 13 February 2028
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-lg bg-[#F4F0E7] border border-[#E0D8C8] space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#B07C25] tabular-nums">
                        10 FEB · Thu
                      </span>
                      <span className="font-semibold text-[#183D7A]">Pre-Conference</span>
                    </div>
                    <p className="text-xs text-[#3E434E]">
                      Hands-on Skill Workshops: Implementation Science, AI & Spatial Epidemiology,
                      Mixed-Methods Research & PG Biostatistics.
                    </p>
                  </div>

                  {CONFERENCE_DAYS.map((day) => (
                    <div
                      key={day.dayNumber}
                      className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E0D8C8] space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-[#183D7A] tabular-nums">
                          {day.dateShort} · {day.weekday}
                        </span>
                        <span className="font-semibold text-[#0E6B6B]">{day.label}</span>
                      </div>
                      <p className="text-xs text-[#3E434E]">{day.focus}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Leadership Welcome Messages & Important Dates Roadmap */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-6">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-2xl font-semibold text-[#171A21]">
                    Welcome Messages · Leadership Desk
                  </h3>
                  <div
                    role="tablist"
                    aria-label="Conference leadership messages"
                    className="inline-flex flex-wrap gap-1 p-1 bg-[#EFEAE0] rounded-lg"
                  >
                    {LEADERSHIP_MESSAGES.map((leader) => (
                      <button
                        key={leader.id}
                        type="button"
                        role="tab"
                        aria-selected={leader.id === activeLeader.id}
                        onClick={() => setActiveLeaderId(leader.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          leader.id === activeLeader.id
                            ? 'bg-white text-[#183D7A] font-semibold shadow-sm'
                            : 'text-[#525866] hover:text-[#171A21]'
                        }`}
                      >
                        {leader.label}
                      </button>
                    ))}
                  </div>
                </div>

                <CinematicTabStage sceneKey={activeLeader.id}>
                  <div className="bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-7 space-y-4">
                    <div className="border-b border-[#EFEAE0] pb-3">
                      <p className="text-xs font-medium text-[#0E6B6B]">{activeLeader.role}</p>
                      <h4 className="font-serif text-2xl font-semibold text-[#171A21] mt-1">
                        {activeLeader.salutation}
                      </h4>
                    </div>
                    <p className="text-sm sm:text-[15px] leading-[1.8] text-[#2F3440]">
                      {activeLeader.body}
                    </p>
                    <p className="text-xs text-[#525866] pt-2 border-t border-[#EFEAE0]">
                      {activeLeader.institution}
                    </p>
                  </div>
                </CinematicTabStage>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#E0D8C8] rounded-xl p-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E0D8C8]">
                  <div>
                    <p className="text-xs text-[#525866]">Indicative Roadmap</p>
                    <h3 className="font-serif text-2xl font-semibold text-[#171A21] mt-0.5">
                      Important Dates
                    </h3>
                  </div>
                  <Calendar className="w-5 h-5 text-[#183D7A]" aria-hidden="true" />
                </div>

                <ol className="divide-y divide-[#EFEAE0] mt-2">
                  {IMPORTANT_DATES.map((item) => (
                    <li key={item.phase} className="py-3 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-[#B07C25] pt-0.5 tabular-nums">
                          {item.phase}
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-medium text-[#171A21]">
                            {item.milestone}
                          </p>
                          <p className="text-[11px] text-[#525866]">{item.statusNote}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#183D7A] font-medium text-right whitespace-nowrap tabular-nums">
                        {item.proposedWindow}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        </ScrollReveal3D>
        )}

        {/* 3. COMMITTEES & ORGANIZING TEAM (#committees) */}
        {focus === 'committees' && (
        <ScrollReveal3D>
          <section id="committees" className="scroll-mt-32 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0D8C8] pb-5">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
                  03. Governance & Academic Stewardship
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                  Committees & Organizing Team
                </h2>
                <p className="text-sm text-[#525866] mt-1.5 max-w-2xl">
                  {OFFICIAL_PENDING_NOTICES.committees}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs text-[#525866] shrink-0">
                <Users className="w-4 h-4 text-[#183D7A]" aria-hidden="true" />
                <span>6 Functional Pillars</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', ...ORGANISING_COMMITTEES.map((c) => c.name)].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setCommitteeFilter(name)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    committeeFilter === name
                      ? 'bg-[#183D7A] text-white border-[#183D7A]'
                      : 'bg-white text-[#3E434E] border-[#D8CFBE] hover:border-[#183D7A]'
                  }`}
                >
                  {name === 'All' ? 'All Committees (6)' : name}
                </button>
              ))}
            </div>

            <CinematicTabStage sceneKey={committeeFilter}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleCommittees.map((group) => (
                  <SpatialTiltCard key={group.name} intensity={4}>
                    <div className="bg-white border border-[#E0D8C8] rounded-lg p-6 h-full flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                            {group.name}
                          </h3>
                          <ShieldCheck
                            className="w-4 h-4 text-[#0E6B6B] shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-xs text-[#525866] leading-relaxed">{group.scope}</p>
                      </div>
                      <ul className="pt-3 border-t border-[#EFEAE0] space-y-1.5 text-xs text-[#2F3440]">
                        {group.designationSlots.map((slot) => (
                          <li key={slot} className="leading-snug">
                            · {slot}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </SpatialTiltCard>
                ))}
              </div>
            </CinematicTabStage>
          </section>
        </ScrollReveal3D>
        )}

        {/* 4. OUR MASCOT (#mascot) — Matched to https://iapsmcon-2028.radiantpath128.chatgpt.site/#mascot */}
        {focus === 'mascot' && (
        <ScrollReveal3D>
          <section id="mascot" aria-labelledby="mascot-title" className="scroll-mt-32 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              {/* Left: Official Intro Copy */}
              <div className="lg:col-span-6 space-y-5">
                <p className="font-mono text-xs tracking-widest uppercase text-[#A67443] font-semibold">
                  Official mascot · IAPSMCON 2028
                </p>
                <h2
                  id="mascot-title"
                  className="font-sans text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#14233C] leading-[0.94]"
                >
                  Meet <span className="text-[#183D7A]">MARU</span>
                </h2>
                <h3 className="font-sans text-xl sm:text-3xl font-semibold tracking-tight text-[#183D7A] leading-tight">
                  The Spirit of Marwar
                  <br />
                  The Ambassador of Healthy Communities
                </h3>
                <p className="text-base sm:text-[17px] text-[#525866] leading-relaxed max-w-xl">
                  Meet <strong className="text-[#14233C] font-semibold">MARU</strong>, a friendly
                  and vibrant camel inspired by the rich heritage, royal traditions and golden sand
                  dunes of Rajasthan. Representing the resilience, warmth and hospitality of the Thar
                  Desert, MARU embodies the spirit of Marwar and the enduring connection between
                  people and their communities.
                </p>
              </div>

              {/* Right: Arched Character Stage with maru-namaskar.webp */}
              <figure className="lg:col-span-6 relative isolate grid place-items-center overflow-hidden m-0 min-h-[320px] sm:min-h-[480px] p-4 sm:p-5 pb-20 sm:pb-6 rounded-3xl border border-[#D4DFEB] bg-gradient-to-br from-[#EDF4FF] via-[#DEE9F9] to-[#EFE0CB]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -z-10 inset-x-[14%] sm:inset-x-[18%] inset-y-[9%] rounded-t-[48%] rounded-b-xl border border-[#A67443]/45 bg-gradient-to-b from-[#FFFCF3]/75 to-[#E9CBA3]/45 shadow-[0_0_0_6px_rgba(252,249,241,0.3),0_0_0_7px_rgba(166,116,67,0.2)]"
                />
                <img
                  src={ASSETS.maruNamaskar}
                  alt="MARU in a Rajasthani turban and white coat, with palms joined in namaskar"
                  loading="lazy"
                  decoding="async"
                  className="block w-full max-w-[340px] h-[250px] sm:h-[380px] lg:h-[420px] object-contain drop-shadow-[0_12px_18px_rgba(25,49,76,0.18)]"
                />
                <figcaption className="absolute bottom-3.5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-3.5 grid gap-0.5 text-center px-3.5 py-1.5 rounded-xl bg-[#FFFBF1] text-[#183D7A] border border-[#D8C0A2] whitespace-nowrap">
                  <strong className="font-hindi text-base sm:text-lg leading-tight font-bold">
                    पधारो म्हारे देश
                  </strong>
                  <span className="text-[11px] font-semibold">Padharo Mhare Desh</span>
                </figcaption>
              </figure>
            </div>

            {/* Two-Column Story */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-12 pt-8 border-t border-[#E0D8C8] text-[15px] sm:text-base text-[#525866] leading-relaxed">
              <p>
                Adorned with traditional Rajasthani attire, colourful Bandhani patterns and the
                charm of local craftsmanship, MARU brings together Rajasthan&apos;s cultural legacy
                and the vision of modern public health.
              </p>
              <p>
                As the official mascot of IAPSMCON 2028, MARU will spread the message of preventive
                healthcare, community participation, health awareness and well-being for all.
              </p>
            </div>

            {/* Royal Blue Signoff Banner */}
            <footer className="rounded-2xl bg-[#183D7A] px-6 py-5 sm:px-8 sm:py-6 space-y-1">
              <p className="text-sm sm:text-base font-bold text-[#FFF412]">
                MARU – Carrying the Heritage of Rajasthan, Spreading the Message of Health.
              </p>
              <p className="text-sm italic text-[#FFE4BB]">Tradition Meets Tomorrow.</p>
            </footer>
          </section>
        </ScrollReveal3D>
        )}

        {/* 5. OUR CULTURAL THEME (#theme) */}
        {focus === 'theme' && (
        <ScrollReveal3D>
          <section id="theme" className="scroll-mt-32 space-y-8">
            <div className="bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 space-y-4">
              <p className="font-mono text-xs uppercase tracking-widest text-[#A84426] font-semibold">
                05. Our Cultural Theme
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171A21] leading-tight">
                {THEME_OFFICIAL_COPY.heading}
              </h2>
              <p className="font-hindi text-base text-[#B07C25]">
                {CONFERENCE_META.hindiSubline}
              </p>
              <p className="text-sm sm:text-[15px] font-medium text-[#171A21] leading-relaxed max-w-3xl">
                {THEME_OFFICIAL_COPY.statement}
              </p>
              <p className="text-sm text-[#3E434E] leading-relaxed max-w-3xl">
                Jodhpur has thrived on the edge of the Thar Desert for more than five centuries
                through architectural ingenuity, water harvesting stepwells (jhalras), biodiversity
                stewardship, and community solidarity. Our conference cultural theme weaves this
                timeless wisdom with 21st-century precision public health, digital surveillance, and
                climate-ready primary care.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('jodhpur')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0E6B6B] hover:bg-[#0A5454] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  Explore Jodhpur Heritage &amp; Culture
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CULTURAL_THEME_MOTIFS.map((motif) => (
                <SpatialTiltCard key={motif.title} intensity={4}>
                  <div className="bg-white border border-[#E0D8C8] rounded-lg p-6 h-full space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-hindi text-xs text-[#B07C25]">{motif.hindi}</span>
                      <span
                        aria-hidden="true"
                        className="w-5 h-5 rounded border border-black/10 shrink-0"
                        style={{ backgroundColor: motif.swatch }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-[#183D7A] shrink-0" aria-hidden="true" />
                      <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                        {motif.title}
                      </h3>
                    </div>
                    <p className="text-sm text-[#3E434E] leading-relaxed">{motif.story}</p>
                  </div>
                </SpatialTiltCard>
              ))}
            </div>
          </section>
        </ScrollReveal3D>
        )}
      </div>
    </div>
  );
}

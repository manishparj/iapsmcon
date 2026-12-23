import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Printer,
  RotateCcw,
  Search,
  Trophy,
} from 'lucide-react';
import {
  ASSETS,
  AWARDS_LIST,
  CONFERENCE_META,
  NATIONAL_RESEARCH_AWARDS_2028,
  OFFICIAL_PENDING_NOTICES,
  SCIENTIFIC_PROGRAMME,
  type SessionItem,
} from '../data/conferenceData';
import type { NavSection, PortalSubTab, ProgrammeFocus } from '../types/navigation';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { ResilientImage } from './ResilientImage';
import {
  CinematicTabStage,
  KineticHeadline,
  ScrollReveal3D,
  SelfDrawingHeritageDivider,
  SpatialParallaxBanner,
  SpatialTiltCard,
} from './SpatialMotion';

interface ProgrammeViewProps {
  onNavigate: (section: NavSection, portalTab?: PortalSubTab) => void;
  initialFocus?: ProgrammeFocus;
}

const DAYS: Array<'All' | SessionItem['day']> = ['All', 'Pre-Conf', 'Day 1', 'Day 2', 'Day 3'];
const CATEGORIES: Array<'All' | SessionItem['category']> = [
  'All',
  'Keynote',
  'Plenary',
  'Workshop',
  'Symposium',
  'Panel',
  'Oral & Poster',
  'Young Researchers',
];

const PRE_CONFERENCE_WORKSHOPS = [
  {
    code: 'WS-01',
    slot: '11 February 2028 · 09:00 AM IST',
    seats: 'Track Preview',
    hall: 'ICMR–NIHR / Dr. SNMC Venue TBA',
    title: 'Implementation Research in Public Health',
    faculty: 'Faculty & timings to be announced',
    outcomes:
      'Hands-on protocol design for real-world health systems evaluation, pragmatic trials, and community primary care scale-up.',
    prerequisite: '₹1,770 per workshop (₹1,500 + 18% GST) · Preview pricing.',
  },
  {
    code: 'WS-02',
    slot: '11 February 2028 · 09:00 AM IST',
    seats: 'Track Preview',
    hall: 'ICMR–NIHR / Dr. SNMC Venue TBA',
    title: 'Systematic Review & Meta-Analysis',
    faculty: 'Faculty & timings to be announced',
    outcomes:
      'Search strategy design, PRISMA screening workflows, risk-of-bias appraisal, and forest-plot evidence synthesis.',
    prerequisite: '₹1,770 per workshop (₹1,500 + 18% GST) · Preview pricing.',
  },
  {
    code: 'WS-03',
    slot: '11 February 2028 · 09:00 AM IST',
    seats: 'Track Preview',
    hall: 'ICMR–NIHR / Dr. SNMC Venue TBA',
    title: 'Applied Biostatistics & R / Jamovi',
    faculty: 'Faculty & timings to be announced',
    outcomes:
      'Practical regression modelling, reproducible analysis workflows, and data visualisation using open-source R and Jamovi.',
    prerequisite: '₹1,770 per workshop (₹1,500 + 18% GST) · Preview pricing.',
  },
  {
    code: 'WS-04',
    slot: '11 February 2028 · 09:00 AM IST',
    seats: 'Track Preview',
    hall: 'ICMR–NIHR / Dr. SNMC Venue TBA',
    title: 'Grant Writing & Scientific Publishing',
    faculty: 'Faculty & timings to be announced',
    outcomes:
      'Structuring competitive extramural grants, peer-review response strategy, and ethical manuscript preparation.',
    prerequisite: '₹1,770 per workshop (₹1,500 + 18% GST) · Preview pricing.',
  },
];

interface SampleQuizQuestion {
  id: string;
  domain: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const SAMPLE_QUIZ_QUESTIONS: SampleQuizQuestion[] = [
  {
    id: 'q1',
    domain: 'Epidemiology & Screening',
    question:
      'When a disease has a low prevalence in a community screening campaign, which metric is most strongly affected and declines sharply?',
    options: [
      'Sensitivity of the screening test',
      'Positive Predictive Value (PPV)',
      'Specificity of the screening test',
      'Negative Predictive Value (NPV)',
    ],
    correctIndex: 1,
    explanation:
      'Positive Predictive Value (PPV) depends heavily on disease prevalence; even a highly specific test yields more false positives when community prevalence is low.',
  },
  {
    id: 'q2',
    domain: 'Environmental & Desert Health',
    question:
      'Which physiological index combines dry-bulb temperature, humidity, wind speed, and solar radiation to assess occupational heat stress in arid regions?',
    options: [
      'Air Quality Index (AQI)',
      'Wet-Bulb Globe Temperature (WBGT)',
      'Relative Humidity Ratio',
      'Dew Point Differential',
    ],
    correctIndex: 1,
    explanation:
      'Wet-Bulb Globe Temperature (WBGT) is the international gold-standard composite metric for assessing environmental and occupational heat stress.',
  },
  {
    id: 'q3',
    domain: 'Indian Public Health Systems',
    question:
      'Under India’s Ayushman Bharat Digital Mission (ABDM), what is the 14-digit unique health identifier issued to citizens for longitudinal interoperable records?',
    options: [
      'HMIS District Token',
      'ABHA (Ayushman Bharat Health Account) Number',
      'IDSP Surveillance Code',
      'RCH Beneficiary Pin',
    ],
    correctIndex: 1,
    explanation:
      'The 14-digit ABHA (Ayushman Bharat Health Account) number enables consented, interoperable digital health record sharing across public and private facilities.',
  },
];

const STORAGE_KEY = 'iapsmcon2028_saved_sessions';

export function ProgrammeView({ onNavigate, initialFocus }: ProgrammeViewProps) {
  const [selectedDay, setSelectedDay] = useState<'All' | SessionItem['day']>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SessionItem['category']>('All');
  const [selectedHall, setSelectedHall] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['d1-01', 'ws-01'];
    } catch {
      return ['d1-01', 'ws-01'];
    }
  });

  // Sample Public Health Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (initialFocus === 'workshops') {
      setSelectedDay('Pre-Conf');
      setSelectedCategory('Workshop');
    } else if (initialFocus === 'all') {
      setSelectedDay('All');
      setSelectedCategory('All');
    }
  }, [initialFocus]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedIds]);

  const halls = useMemo(() => {
    const unique = Array.from(new Set(SCIENTIFIC_PROGRAMME.map((s) => s.hall)));
    return ['All', ...unique];
  }, []);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SCIENTIFIC_PROGRAMME.filter((item) => {
      if (showSavedOnly && !savedIds.includes(item.id)) return false;
      if (selectedDay !== 'All' && item.day !== selectedDay) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedHall !== 'All' && item.hall !== selectedHall) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.summary.toLowerCase().includes(q) &&
        !item.lead.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedDay, selectedCategory, selectedHall, searchQuery, showSavedOnly, savedIds]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = SAMPLE_QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] === q.correctIndex,
  ).length;

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-20 space-y-12">
      {/* Full-Bleed Architectural Auditorium Parallax Header */}
      <SpatialParallaxBanner
        className="border-b border-[#E0D8C8] bg-[#0D172A] min-h-[360px] flex items-end"
        background={
          <>
            <ResilientImage
              src={ASSETS.conferenceAuditorium}
              alt="IAPSMCON 2028 plenary auditorium inspired by Rajasthani sandstone arches"
              fallbackTitle="Scientific Programme — Plenary Auditorium"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0A1326]/95 via-[#0A1326]/65 to-[#0A1326]/30"
            />
            <div className="absolute inset-0 z-[4] opacity-75">
              <AmbientDesertCanvas />
            </div>
          </>
        }
      >
        <div className="max-w-6xl mx-auto w-full px-6 py-12 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-xs tracking-widest uppercase text-[#E8C57B] font-medium">
                {CONFERENCE_META.proposedDates} · Scientific Programme, Workshops, Awards & Quiz
              </p>
              <KineticHeadline
                as="h1"
                text="Scientific Programme & Academic Tracks"
                className="font-serif text-4xl sm:text-5xl font-semibold text-white"
              />
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                {OFFICIAL_PENDING_NOTICES.programme}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  showSavedOnly
                    ? 'bg-white text-[#183D7A] border-white'
                    : 'bg-white/10 text-white border-white/30 hover:bg-white/20 backdrop-blur-sm'
                }`}
              >
                <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                My Schedule ({savedIds.length})
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-white/10 border border-white/30 hover:bg-white/20 backdrop-blur-sm rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Print
              </button>
            </div>
          </div>

          {/* Quick Jump Strip for Scientific Submenu Targets */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/15 backdrop-blur-sm rounded-lg w-fit">
            {[
              { id: 'programme', label: 'Scientific Program' },
              { id: 'workshops', label: 'Pre-Conference Workshops' },
              { id: 'awards', label: 'Award Categories' },
              { id: 'quiz', label: 'Public Health Quiz' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className="px-3.5 py-2 text-xs font-medium text-white/90 hover:bg-white hover:text-[#183D7A] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigate('portal', 'abstracts')}
              className="px-3.5 py-2 text-xs font-semibold text-[#171A21] bg-[#E8C57B] hover:bg-[#DFB660] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Abstract Submission →
            </button>
          </div>
        </div>
      </SpatialParallaxBanner>

      <div className="max-w-6xl mx-auto px-6 space-y-20">
        {/* 1. SCIENTIFIC PROGRAM PLANNER (#programme) */}
        <section id="programme" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Day Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] rounded-lg">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedDay === day
                      ? 'bg-white text-[#183D7A] shadow-sm font-semibold'
                      : 'text-[#525866] hover:text-[#171A21]'
                  }`}
                >
                  {day === 'All' ? 'All Days' : day}
                </button>
              ))}
            </div>

            {/* Search & Hall Select */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#525866] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search topics, tracks, speakers..."
                  aria-label="Search scientific sessions"
                  className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-[#D8CFBE] rounded-md text-[#171A21] placeholder:text-[#7A808E] focus:border-[#183D7A] focus:outline-none"
                />
              </div>

              <select
                value={selectedHall}
                onChange={(e) => setSelectedHall(e.target.value)}
                aria-label="Filter by conference hall"
                className="px-3 py-2 text-sm bg-white border border-[#D8CFBE] rounded-md text-[#171A21] focus:border-[#183D7A] focus:outline-none"
              >
                {halls.map((hall) => (
                  <option key={hall} value={hall}>
                    {hall === 'All' ? 'All Conference Halls' : hall}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Session Category Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0E6B6B] text-white border-[#0E6B6B]'
                      : 'bg-white text-[#3E434E] border-[#E0D8C8] hover:border-[#0E6B6B]'
                  }`}
                >
                  {cat === 'All' ? 'All Formats' : cat}
                </button>
              );
            })}
          </div>

          {/* Programme Ledger */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#525866]">
              <span className="tabular-nums">
                Showing {filteredSessions.length} of {SCIENTIFIC_PROGRAMME.length} indicative
                sessions
              </span>
              {(selectedDay !== 'All' ||
                selectedCategory !== 'All' ||
                selectedHall !== 'All' ||
                searchQuery ||
                showSavedOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay('All');
                    setSelectedCategory('All');
                    setSelectedHall('All');
                    setSearchQuery('');
                    setShowSavedOnly(false);
                  }}
                  className="text-[#183D7A] font-medium hover:underline"
                >
                  Reset all filters
                </button>
              )}
            </div>

            <CinematicTabStage
              sceneKey={`${selectedDay}-${selectedCategory}-${selectedHall}-${showSavedOnly}`}
            >
              {filteredSessions.length === 0 ? (
                <div className="bg-white border border-[#E0D8C8] rounded-lg p-12 text-center space-y-3">
                  <p className="font-serif text-xl text-[#171A21]">
                    No matching sessions in this view
                  </p>
                  <p className="text-sm text-[#525866]">
                    Adjust your day, hall, or category filter—or clear your search to view all
                    proposed scientific sessions.
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-[#E0D8C8] rounded-lg divide-y divide-[#EFEAE0] shadow-sm">
                  {filteredSessions.map((session) => {
                    const isSaved = savedIds.includes(session.id);
                    return (
                      <article
                        key={session.id}
                        className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start hover:bg-[#FCFBF8] transition-all duration-300"
                      >
                        <div className="lg:col-span-3 space-y-1">
                          <p className="font-mono text-sm font-semibold text-[#183D7A] tabular-nums">
                            {session.time}
                          </p>
                          <p className="text-xs text-[#525866]">
                            {session.day} · {session.dateLabel}
                          </p>
                          <p className="text-xs font-medium text-[#171A21] pt-1">{session.hall}</p>
                        </div>

                        <div className="lg:col-span-7 space-y-2">
                          <div className="text-xs text-[#0E6B6B] font-medium">
                            {session.category}
                          </div>
                          <h2 className="font-serif text-xl font-semibold text-[#171A21] leading-snug">
                            {session.title}
                          </h2>
                          <p className="text-sm text-[#3E434E] leading-relaxed">
                            {session.summary}
                          </p>
                          <p className="text-xs text-[#525866] pt-1">
                            <span className="font-medium text-[#171A21]">Lead Faculty / Track: </span>
                            {session.lead}
                          </p>
                        </div>

                        <div className="lg:col-span-2 flex lg:justify-end">
                          <button
                            type="button"
                            onClick={() => toggleSave(session.id)}
                            aria-pressed={isSaved}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                              isSaved
                                ? 'bg-[#183D7A] text-white border-[#183D7A]'
                                : 'bg-white text-[#171A21] border-[#D8CFBE] hover:border-[#183D7A]'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                Saved
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                                Save
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </CinematicTabStage>
          </div>
        </section>

        <SelfDrawingHeritageDivider />

        {/* 2. PRE-CONFERENCE WORKSHOPS (#workshops) */}
        <ScrollReveal3D>
          <section id="workshops" className="scroll-mt-32 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E0D8C8] pb-5">
              <div>
                <p className="font-mono text-xs tracking-widest uppercase text-[#0E6B6B] font-semibold">
                  10 February 2028 · ICMR–NIHR Jodhpur Labs
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                  Pre-Conference Skill Workshops
                </h2>
                <p className="text-sm text-[#525866] mt-1.5 max-w-2xl">
                  {OFFICIAL_PENDING_NOTICES.workshops}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('portal', 'registration')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0E6B6B] hover:bg-[#0A5454] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <FlaskConical className="w-4 h-4" aria-hidden="true" />
                Add Workshop in Registration
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PRE_CONFERENCE_WORKSHOPS.map((ws) => (
                <SpatialTiltCard key={ws.code} intensity={4}>
                  <article className="bg-white border border-[#E0D8C8] rounded-lg p-6 h-full flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#183D7A] tabular-nums">
                          {ws.code} · {ws.slot}
                        </span>
                        <span className="font-mono text-[#B07C25] tabular-nums">{ws.seats}</span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#171A21] leading-snug">
                        {ws.title}
                      </h3>
                      <p className="text-xs font-medium text-[#0E6B6B]">
                        {ws.hall} · {ws.faculty}
                      </p>
                      <p className="text-sm text-[#3E434E] leading-relaxed">{ws.outcomes}</p>
                    </div>

                    <p className="text-xs text-[#525866] pt-3 border-t border-[#EFEAE0]">
                      <span className="font-semibold text-[#171A21]">Preparation: </span>
                      {ws.prerequisite}
                    </p>
                  </article>
                </SpatialTiltCard>
              ))}
            </div>
          </section>
        </ScrollReveal3D>

        <SelfDrawingHeritageDivider />

        {/* 3. AWARD CATEGORIES (#awards) */}
        <section id="awards" className="scroll-mt-32 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-[#B07C25] font-semibold">
                Recognition & Academic Excellence
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#171A21] mt-1">
                Award Categories & National Competitions
              </h2>
              <p className="text-sm text-[#525866] mt-1.5 max-w-2xl">
                {OFFICIAL_PENDING_NOTICES.awards}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('portal', 'abstracts')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              Submit Research for Awards
            </button>
          </div>

          {/* IAPSM National Research Awards 2028 Callout */}
          <ScrollReveal3D>
            <div className="bg-[#0D172A] text-white border border-[#24324E] rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-2.5">
                <p className="font-mono text-xs uppercase tracking-widest text-[#E8C57B]">
                  {NATIONAL_RESEARCH_AWARDS_2028.eyebrow}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                  {NATIONAL_RESEARCH_AWARDS_2028.title}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  {NATIONAL_RESEARCH_AWARDS_2028.subtitle}
                </p>
              </div>
              <div className="lg:col-span-4 space-y-2 text-xs text-white/85 lg:border-l lg:border-white/15 lg:pl-6">
                {NATIONAL_RESEARCH_AWARDS_2028.highlights.map((h) => (
                  <p key={h} className="leading-relaxed">
                    · {h}
                  </p>
                ))}
              </div>
            </div>
          </ScrollReveal3D>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {AWARDS_LIST.map((award) => (
              <ScrollReveal3D key={award.number}>
                <SpatialTiltCard intensity={5}>
                  <div className="bg-white border border-[#E0D8C8] rounded-lg p-6 h-full space-y-3">
                    <div className="font-mono text-xs text-[#B07C25] tabular-nums">
                      Award {award.number}
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#171A21]">
                      {award.title}
                    </h3>
                    <p className="text-sm text-[#3E434E] leading-relaxed">{award.focus}</p>
                    <p className="text-xs text-[#525866] pt-3 border-t border-[#EFEAE0]">
                      <span className="font-semibold text-[#171A21]">Eligibility: </span>
                      {award.eligibility}
                    </p>
                  </div>
                </SpatialTiltCard>
              </ScrollReveal3D>
            ))}
          </div>
        </section>

        <SelfDrawingHeritageDivider />

        {/* 4. NATIONAL PUBLIC HEALTH QUIZ (#quiz) */}
        <ScrollReveal3D>
          <section id="quiz" className="scroll-mt-32 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Competition Format & Eligibility */}
              <div className="lg:col-span-5 bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 space-y-5">
                <div className="space-y-2 border-b border-[#EFEAE0] pb-4">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#A84426] font-semibold">
                      12 February 2028 · Grand Finale
                    </p>
                    <Trophy className="w-5 h-5 text-[#B07C25]" aria-hidden="true" />
                  </div>
                  <h2 className="font-serif text-3xl font-semibold text-[#171A21]">
                    National Public Health Quiz
                  </h2>
                  <p className="text-sm text-[#3E434E] leading-relaxed">
                    {OFFICIAL_PENDING_NOTICES.quiz}
                  </p>
                </div>

                <ol className="space-y-3 text-xs text-[#2F3440]">
                  <li className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E0D8C8] space-y-1">
                    <p className="font-mono font-semibold text-[#183D7A]">
                      Stage 01 · Preliminary Screening (11 Feb 2028)
                    </p>
                    <p className="text-[#525866]">
                      Timed 40-question objective written screening open to registered 2-member PG
                      teams (MD / DNB Community Medicine & MPH).
                    </p>
                  </li>
                  <li className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E0D8C8] space-y-1">
                    <p className="font-mono font-semibold text-[#183D7A]">
                      Stage 02 · Zonal & Semi-Final Rounds (12 Feb Morning)
                    </p>
                    <p className="text-[#525866]">
                      Top 8 teams compete in outbreak-investigation vignettes, data interpretation,
                      and visual spotters.
                    </p>
                  </li>
                  <li className="p-3.5 rounded-lg bg-[#F4F0E7] border border-[#E0D8C8] space-y-1">
                    <p className="font-mono font-semibold text-[#0E6B6B]">
                      Stage 03 · Live Grand Finale (12 Feb · 16:15 IST)
                    </p>
                    <p className="text-[#3E434E]">
                      Top 4 teams battle live at Mehrangarh Main Auditorium for the IAPSMCON 2028
                      Rolling Trophy, medals, and national citations.
                    </p>
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={() => onNavigate('portal', 'registration')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#183D7A] hover:bg-[#102B59] rounded-md transition-colors"
                >
                  Register as Postgraduate Delegate
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Right: Interactive 3-Question Sample Rapid-Fire Quiz */}
              <div className="lg:col-span-7 bg-white border border-[#E0D8C8] rounded-xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE0] pb-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#0E6B6B] font-semibold inline-flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Interactive Warm-Up · 3 Sample Questions
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#171A21] mt-0.5">
                      Test Your Public Health Readiness
                    </h3>
                  </div>

                  {answeredCount > 0 && (
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-mono font-semibold text-[#183D7A] tabular-nums">
                        Score: {correctCount} / {SAMPLE_QUIZ_QUESTIONS.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers({})}
                        className="inline-flex items-center gap-1 text-[#525866] hover:text-[#183D7A]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        Reset
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {SAMPLE_QUIZ_QUESTIONS.map((q, qIdx) => {
                    const chosen = quizAnswers[q.id];
                    const isAnswered = chosen !== undefined;
                    return (
                      <div
                        key={q.id}
                        className="space-y-3 pb-5 last:pb-0 border-b last:border-b-0 border-[#EFEAE0]"
                      >
                        <div className="flex items-center justify-between text-xs text-[#525866]">
                          <span className="font-mono text-[#B07C25] font-semibold">
                            Q0{qIdx + 1} · {q.domain}
                          </span>
                          {isAnswered && (
                            <span
                              className={`font-semibold ${
                                chosen === q.correctIndex ? 'text-[#0E6B6B]' : 'text-[#A84426]'
                              }`}
                            >
                              {chosen === q.correctIndex ? 'Correct' : 'Review Answer'}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-[#171A21] leading-relaxed">
                          {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isPicked = chosen === optIdx;
                            const isCorrect = optIdx === q.correctIndex;
                            let style =
                              'bg-[#FAF8F4] text-[#2F3440] border-[#D8CFBE] hover:border-[#183D7A]';
                            if (isAnswered) {
                              if (isCorrect) {
                                style = 'bg-[#EDF5F5] text-[#0A4F4F] border-[#0E6B6B] font-semibold';
                              } else if (isPicked && !isCorrect) {
                                style = 'bg-[#FBEFEB] text-[#A84426] border-[#A84426]';
                              } else {
                                style = 'bg-[#FAF8F4] text-[#7A808E] border-[#EFEAE0]';
                              }
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`text-left px-3.5 py-2.5 text-xs rounded-md border transition-colors flex items-start gap-2 ${style}`}
                              >
                                <span className="font-mono font-semibold shrink-0">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                        {isAnswered && (
                          <p className="text-xs text-[#3E434E] bg-[#FAF8F4] border border-[#E0D8C8] rounded-md p-3 flex items-start gap-2 leading-relaxed">
                            <CheckCircle2
                              className="w-4 h-4 text-[#0E6B6B] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{q.explanation}</span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal3D>
      </div>
    </div>
  );
}

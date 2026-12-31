import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Calendar, CalendarCheck, Sparkles } from 'lucide-react';
import { ASSETS, CONFERENCE_META } from '../data/conferenceData';
import type { NavSection, PortalSubTab } from '../types/navigation';
import { AmbientDesertCanvas } from './AmbientDesertCanvas';
import { ResilientImage } from './ResilientImage';
import {
  KineticHeadline,
  MagneticButton,
  ScrollReveal3D,
  SpatialParallaxBanner,
  SpatialTiltCard,
} from './SpatialMotion';

export type { NavSection, PortalSubTab };

interface OverviewViewProps {
  onNavigate: (section: NavSection, portalTab?: PortalSubTab) => void;
}

// Official Incredible India Jodhpur photographs (none duplicate the Hero cover photo)
const HOST_CITY_PHOTOS = [
  { src: ASSETS.incredibleMehrangarh, label: 'Mehrangarh Fort by Moonlight' },
  { src: ASSETS.umaidBhawan, label: 'Umaid Bhawan Palace' },
  { src: ASSETS.jaswantThada, label: 'Jaswant Thada' },
  { src: ASSETS.incredibleToorji, label: 'Toorji Ka Jhalra Stepwell' },
  { src: ASSETS.incredibleMandore, label: 'Mandore Gardens' },
  { src: ASSETS.incredibleChokhelao, label: 'Chokhelao Bagh' },
];

function useConferenceCountdown(targetIso: string) {
  const compute = () => {
    const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { diff, days, hours, minutes, seconds };
  };

  const [timeLeft, setTimeLeft] = useState(compute);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft(compute()), 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  return timeLeft;
}

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const countdown = useConferenceCountdown(CONFERENCE_META.targetIsoDate);

  return (
    <div className="space-y-14 sm:space-y-16 pb-20">
      {/* 1. Primary Hero Cover Photo merged with Countdown (#home & #countdown) */}
      <section
        id="countdown"
        className="relative overflow-hidden border-b border-[#E0D8C8] bg-[#0D172A] scroll-mt-32"
      >
        <SpatialParallaxBanner
          className="min-h-[540px] lg:min-h-[600px] flex items-end"
          background={
            <>
              <ResilientImage
                src={ASSETS.heroMehrangarh}
                alt="Mehrangarh Fort overlooking Jodhpur's Blue City at golden hour"
                fallbackTitle="IAPSMCON 2028"
                fallbackSubtitle="Jodhpur, Rajasthan"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#091224]/95 via-[#091224]/68 to-[#091224]/30"
              />
              <div className="absolute inset-0 z-[4] opacity-75">
                <AmbientDesertCanvas />
              </div>
            </>
          }
        >
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
              {/* Left: Primary Hero Copy */}
              <div className="lg:col-span-7 space-y-5">
                <p className="font-mono text-xs sm:text-sm tracking-widest uppercase text-[#E8C57B] font-medium">
                  National Conference · Jodhpur, Rajasthan
                </p>

                <KineticHeadline
                  as="h1"
                  text="IAPSMCON 2028"
                  className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-white leading-[1.02]"
                />

                <p className="text-base sm:text-lg text-white/95 font-medium max-w-xl leading-snug">
                  Indian Association of Preventive and Social Medicine
                </p>

                <div className="pt-1 space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#E8C57B]">
                    Conference theme
                  </p>
                  <p className="font-serif text-xl sm:text-2xl md:text-3xl italic text-white leading-snug">
                    {CONFERENCE_META.theme}
                  </p>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
                    {CONFERENCE_META.tagline}
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/20 max-w-xl">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/70">Dates</dt>
                    <dd className="text-sm sm:text-base font-semibold text-white tabular-nums mt-0.5 space-y-0.5">
                      <span className="block">Main Conference: 11–13 February 2028</span>
                      <span className="block text-xs font-normal text-white/80">
                        Pre-Conference Workshops: 10 February 2028
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/70">Venue</dt>
                    <dd className="text-sm sm:text-base font-semibold text-white mt-0.5">
                      Jodhpur, Rajasthan
                      <span className="block text-xs font-normal text-white/75">
                        Venue to be announced
                      </span>
                    </dd>
                  </div>
                </dl>

                <p className="text-sm text-white/85">
                  Hosted by <strong className="text-white font-semibold">ICMR–NIHR, Jodhpur</strong>{' '}
                  &amp; Dept. of Community Medicine, Dr. SNMC, Jodhpur
                </p>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <MagneticButton
                    onClick={() => onNavigate('portal', 'registration')}
                    className="premium-sheen group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#171A21] bg-[#E8C57B] hover:bg-[#DFB660] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Registration
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </MagneticButton>

                  <MagneticButton
                    onClick={() => onNavigate('jodhpur')}
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-white/12 hover:bg-white/22 border border-white/35 backdrop-blur-sm rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Jodhpur
                    <ArrowUpRight className="w-4 h-4 text-[#E8C57B]" aria-hidden="true" />
                  </MagneticButton>
                </div>
              </div>

              {/* Right: Merged Countdown to the Conference — Jodhpur awaits you */}
              <div className="lg:col-span-5">
                <div className="bg-[#0B1324]/82 border border-white/20 rounded-2xl p-4 sm:p-6 md:p-7 backdrop-blur-md shadow-2xl space-y-4 sm:space-y-5">
                  <div className="space-y-1.5">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-[#E8C57B]">
                      Countdown to the conference
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                      Jodhpur awaits you
                    </h2>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                      Main conference begins{' '}
                      <time
                        dateTime={CONFERENCE_META.targetIsoDate}
                        className="text-white font-medium"
                      >
                        11th February 2028, 9:00 AM IST
                      </time>
                      . Pre-conference workshops: 10th February 2028.
                    </p>
                  </div>

                  {countdown.diff === 0 ? (
                    <p className="font-serif text-xl text-[#E8C57B]">
                      The 55th IAPSMCON 2028 has begun.
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
                      {[
                        { label: 'Days', val: countdown.days },
                        { label: 'Hours', val: countdown.hours },
                        { label: 'Minutes', val: countdown.minutes },
                        { label: 'Seconds', val: countdown.seconds },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="bg-white/8 border border-white/15 rounded-xl py-2.5 px-1 sm:py-3 sm:px-2 text-center"
                        >
                          <div className="font-mono text-lg sm:text-2xl lg:text-3xl font-semibold text-[#E8C57B] tabular-nums">
                            {String(unit.val).padStart(2, '0')}
                          </div>
                          <div className="text-[10px] sm:text-[11px] text-white/75 mt-1">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </SpatialParallaxBanner>

        {/* Conference Info Strip — Flush Below Banner & Above Quick Actions */}
        <div
          aria-label="Conference highlights"
          className="bg-gradient-to-r from-[#0C1428] via-[#101C36] to-[#0C1428] border-t border-white/10 text-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.9fr)_auto_auto_auto] items-center gap-4 sm:gap-5 lg:gap-0">
              {/* 1. Conference Theme */}
              <div className="flex items-start sm:items-center gap-3 min-w-0 sm:col-span-2 lg:col-span-1 lg:pr-6">
                <Sparkles className="w-5 h-5 text-[#4AC4D9] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3.5 min-w-0">
                  <span className="text-xs font-bold leading-tight text-[#F0BE62] shrink-0">
                    Conference
                    <br className="hidden sm:inline" />{' '}Theme
                  </span>
                  <div className="text-xs sm:text-sm text-white/95 leading-snug break-words min-w-0">
                    <p className="font-semibold text-white">{CONFERENCE_META.theme}</p>
                    <p className="text-xs text-white/80 mt-0.5">{CONFERENCE_META.tagline}</p>
                  </div>
                </div>
              </div>

              {/* 2. Pre-Conference Workshops */}
              <div className="min-w-0 lg:px-6 lg:border-l lg:border-[#4AC4D9]/35 pt-3 border-t border-white/10 sm:pt-0 sm:border-t-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F0BE62]">
                  <Calendar className="w-3.5 h-3.5 text-[#4AC4D9] shrink-0" aria-hidden="true" />
                  Pre-Conference Workshops
                </p>
                <p className="text-sm text-white/95 tabular-nums mt-0.5">
                  10<sup>th</sup> February 2028
                </p>
              </div>

              {/* 3. Main Conference */}
              <div className="min-w-0 lg:px-6 lg:border-l lg:border-[#4AC4D9]/35 pt-3 border-t border-white/10 sm:pt-0 sm:border-t-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <CalendarCheck className="w-3.5 h-3.5 text-[#4AC4D9] shrink-0" aria-hidden="true" />
                  Main Conference
                </p>
                <p className="text-sm text-white/95 tabular-nums mt-0.5">
                  11<sup>th</sup> – 13<sup>th</sup> February 2028
                </p>
              </div>

              {/* 4. Download Brochure CTA */}
              <div className="sm:col-span-2 lg:col-span-1 lg:pl-6 flex sm:justify-start lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('portal', 'downloads')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#0B7364] to-[#1D5499] hover:from-[#0E8574] hover:to-[#2463B3] ring-2 ring-white/90 shadow-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Download Brochure
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Actions */}
      <ScrollReveal3D>
        <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <h2 className="font-serif text-3xl font-semibold text-[#171A21]">Quick actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                index: '01',
                title: 'Register',
                desc: 'Delegate registration',
                action: () => onNavigate('portal', 'registration'),
              },
              {
                index: '02',
                title: 'Abstract',
                desc: 'Submission information',
                action: () => onNavigate('portal', 'abstracts'),
              },
              {
                index: '03',
                title: 'Accommodation',
                desc: 'Plan your stay in Jodhpur',
                action: () => onNavigate('jodhpur'),
              },
            ].map((item) => (
              <SpatialTiltCard key={item.title} intensity={5}>
                <button
                  type="button"
                  onClick={item.action}
                  className="group premium-card w-full h-full bg-white border border-[#E0D8C8] rounded-xl p-6 text-left flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] text-[#B07C25]">{item.index}</span>
                    <h3 className="font-serif text-2xl font-semibold text-[#171A21] group-hover:text-[#183D7A] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#525866]">{item.desc}</p>
                  </div>
                  <ArrowRight
                    className="w-5 h-5 text-[#183D7A] shrink-0 transition-transform group-hover:translate-x-1.5"
                    aria-hidden="true"
                  />
                </button>
              </SpatialTiltCard>
            ))}
          </div>
        </section>
      </ScrollReveal3D>

      {/* 3. Host City Showcase — Jodhpur in photographs (with left & right space, zero duplicates) */}
      <section
        id="jodhpur-mosaic"
        aria-label="Jodhpur in photographs"
        className="scroll-mt-32 max-w-6xl mx-auto px-4 sm:px-6 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#B07C25] font-semibold">
              Host City Showcase
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#171A21]">
              Jodhpur in photographs
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('jodhpur')}
            className="text-xs font-semibold text-[#183D7A] hover:underline whitespace-nowrap"
          >
            Explore Host City →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {HOST_CITY_PHOTOS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate('jodhpur')}
              className="group relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E0D8C8] bg-[#EFEAE0] text-left shadow-sm"
            >
              <ResilientImage
                src={item.src}
                alt={`${item.label}, Jodhpur — Incredible India`}
                fallbackTitle={item.label}
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/10 to-transparent"
              />
              <span className="absolute bottom-3 left-3.5 text-sm font-medium text-white">
                {item.label}
              </span>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[#525866] text-right">
          Photography courtesy of{' '}
          <a
            href="https://www.incredibleindia.gov.in/en/rajasthan/jodhpur"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#183D7A] font-medium hover:underline"
          >
            Incredible India · Ministry of Tourism, Govt. of India
          </a>
        </p>
      </section>
    </div>
  );
}

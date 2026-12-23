import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, ChevronDown, ExternalLink, Menu, X } from 'lucide-react';
import { CONFERENCE_META, OFFICIAL_LINKS } from './data/conferenceData';
import type {
  JodhpurSubTab,
  NavSection,
  NavigateTarget,
  PortalSubTab,
  ProgrammeFocus,
} from './types/navigation';
import { AboutView } from './components/AboutView';
import { ExploreJodhpurView } from './components/ExploreJodhpurView';
import { OverviewView } from './components/OverviewView';
import { PartnersView } from './components/PartnersView';
import { PortalView } from './components/PortalView';
import { ProgrammeView } from './components/ProgrammeView';
import { ScrollProgressRibbon } from './components/SpatialMotion';

interface SubMenuItem {
  id: string;
  label: string;
  href: string;
  target: NavigateTarget;
}

interface NavGroup {
  id: string;
  label: string;
  items: SubMenuItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'about-us',
    label: 'About Us',
    items: [
      {
        id: 'host',
        label: 'Host Institution',
        href: '#host',
        target: { section: 'about', anchorId: 'host' },
      },
      {
        id: 'about',
        label: 'About the Conference',
        href: '#about',
        target: { section: 'about', anchorId: 'about' },
      },
      {
        id: 'committees',
        label: 'Committees & Organizing Team',
        href: '#committees',
        target: { section: 'about', anchorId: 'committees' },
      },
      {
        id: 'mascot',
        label: 'Our Mascot',
        href: '#mascot',
        target: { section: 'about', anchorId: 'mascot' },
      },
      {
        id: 'theme',
        label: 'Our Cultural Theme',
        href: '#theme',
        target: { section: 'about', anchorId: 'theme' },
      },
    ],
  },
  {
    id: 'registration-group',
    label: 'Registration',
    items: [
      {
        id: 'fees',
        label: 'Guidelines & Fee Structure',
        href: '#fees',
        target: { section: 'portal', portalTab: 'registration', anchorId: 'fees' },
      },
      {
        id: 'registration',
        label: 'Online Registration',
        href: '#registration',
        target: { section: 'portal', portalTab: 'registration', anchorId: 'registration' },
      },
    ],
  },
  {
    id: 'scientific-group',
    label: 'Scientific & Abstracts',
    items: [
      {
        id: 'abstracts',
        label: 'Abstract Submission',
        href: '#abstracts',
        target: { section: 'portal', portalTab: 'abstracts', anchorId: 'abstracts' },
      },
      {
        id: 'awards',
        label: 'Award Categories',
        href: '#awards',
        target: { section: 'programme', programmeFocus: 'awards', anchorId: 'awards' },
      },
      {
        id: 'workshops',
        label: 'Pre-Conference Workshops',
        href: '#workshops',
        target: { section: 'programme', programmeFocus: 'workshops', anchorId: 'workshops' },
      },
      {
        id: 'programme',
        label: 'Scientific Program',
        href: '#programme',
        target: { section: 'programme', programmeFocus: 'all', anchorId: 'programme' },
      },
      {
        id: 'quiz',
        label: 'Public Health Quiz',
        href: '#quiz',
        target: { section: 'programme', programmeFocus: 'quiz', anchorId: 'quiz' },
      },
    ],
  },
  {
    id: 'travel-group',
    label: 'Travel & Stay',
    items: [
      {
        id: 'accommodation',
        label: 'Accommodation',
        href: '#accommodation',
        target: { section: 'jodhpur', jodhpurTab: 'travel', anchorId: 'accommodation' },
      },
      {
        id: 'venue',
        label: 'How to Reach Venue',
        href: '#venue',
        target: { section: 'jodhpur', jodhpurTab: 'travel', anchorId: 'venue' },
      },
      {
        id: 'jodhpur',
        label: 'Explore Host City',
        href: '#jodhpur',
        target: { section: 'jodhpur', jodhpurTab: 'heritage', anchorId: 'jodhpur' },
      },
    ],
  },
  {
    id: 'downloads-group',
    label: 'Downloads & Media',
    items: [
      {
        id: 'brochure',
        label: 'Brochure',
        href: '#brochure',
        target: { section: 'portal', portalTab: 'downloads', anchorId: 'brochure' },
      },
      {
        id: 'gallery',
        label: 'Gallery',
        href: '#gallery',
        target: { section: 'portal', portalTab: 'downloads', anchorId: 'gallery' },
      },
    ],
  },
];

const HASH_TO_TARGET: Record<string, NavigateTarget> = {
  home: { section: 'overview' },
  contact: { section: 'partners' },
  ...Object.fromEntries(
    NAV_GROUPS.flatMap((group) => group.items.map((item) => [item.id, item.target])),
  ),
};

const ROUTE_ORDER: Record<string, number> = {
  overview: 0,
  about: 1,
  registration: 2,
  programme: 3,
  abstracts: 4,
  jodhpur: 5,
  downloads: 6,
  partners: 7,
};

function getRouteKey(section: NavSection, portalTab: PortalSubTab): string {
  if (section === 'portal') return portalTab;
  return section;
}

function InstitutionalPartnerMarks() {
  return (
    <div className="hidden md:flex items-center gap-4 shrink-0">
      {/* ICMR–NIHR Jodhpur Official Crest Lockup */}
      <a
        href={OFFICIAL_LINKS.hostInstitute}
        target="_blank"
        rel="noopener noreferrer"
        title="ICMR–National Institute of Health Research, Jodhpur"
        className="group inline-flex items-center gap-2.5 pl-3 pr-3.5 py-1.5 rounded-md border border-[#E0D8C8] bg-white hover:border-[#183D7A] transition-colors"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="w-7 h-7 shrink-0 text-[#183D7A]"
        >
          <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="18" cy="18" r="12" stroke="#B07C25" strokeWidth="1" strokeDasharray="2 2" />
          <path
            d="M18 8V28M12 14C14.5 11.5 21.5 11.5 24 14M13 21C15.5 23.5 20.5 23.5 23 21"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2.6" fill="#0E6B6B" />
        </svg>
        <span className="leading-tight text-left">
          <span className="block font-mono text-[10px] font-bold tracking-wider text-[#183D7A] group-hover:text-[#102B59]">
            ICMR–NIHR
          </span>
          <span className="block text-[10px] text-[#525866] whitespace-nowrap">
            Jodhpur · Host Institute
          </span>
        </span>
      </a>

      {/* IAPSM National Emblem Lockup */}
      <a
        href={OFFICIAL_LINKS.iapsm}
        target="_blank"
        rel="noopener noreferrer"
        title="Indian Association of Preventive and Social Medicine"
        className="group inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-md border border-[#E0D8C8] bg-white hover:border-[#183D7A] transition-colors"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="w-7 h-7 shrink-0 text-[#0E6B6B]"
        >
          <circle cx="18" cy="18" r="16" fill="#183D7A" />
          <circle cx="18" cy="18" r="13.5" stroke="#E8C57B" strokeWidth="1.2" />
          <path
            d="M18 10V26M14 14.5C15.5 13 20.5 13 22 14.5C23.5 16 14 19 14 21.5C14 23 20.5 23.5 22 22"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="18" cy="10" r="1.8" fill="#E8C57B" />
        </svg>
        <span className="leading-tight text-left">
          <span className="block font-serif text-xs font-bold text-[#183D7A]">IAPSM</span>
          <span className="block text-[10px] text-[#525866] whitespace-nowrap">Est. 1974</span>
        </span>
      </a>
    </div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [portalTab, setPortalTab] = useState<PortalSubTab>('registration');
  const [jodhpurTab, setJodhpurTab] = useState<JodhpurSubTab>('heritage');
  const [programmeFocus, setProgrammeFocus] = useState<ProgrammeFocus>('all');
  const [activeSubId, setActiveSubId] = useState<string>('home');
  const [navDirection, setNavDirection] = useState<number>(1);

  // Desktop dropdown & mobile accordion states
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileOpenGroupId, setMobileOpenGroupId] = useState<string | null>('about-us');

  const navRef = useRef<HTMLElement | null>(null);
  const pendingAnchorRef = useRef<string | null>(null);

  const scrollToAnchorWithRetry = (anchorId: string, delayMs: number) => {
    pendingAnchorRef.current = anchorId;
    window.setTimeout(() => {
      let attempts = 0;
      const tryScroll = () => {
        if (pendingAnchorRef.current !== anchorId) return;
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          pendingAnchorRef.current = null;
          return;
        }
        attempts += 1;
        if (attempts < 18) {
          window.setTimeout(tryScroll, 70);
        }
      };
      tryScroll();
    }, delayMs);
  };

  const navigateTo = (target: NavigateTarget, hashId?: string) => {
    const currentRouteKey = getRouteKey(activeSection, portalTab);
    const nextPortalTab =
      target.portalTab ?? (target.section === 'portal' ? portalTab : 'registration');
    const nextRouteKey = getRouteKey(target.section, nextPortalTab);
    const isRouteChanging = currentRouteKey !== nextRouteKey;

    setNavDirection(
      (ROUTE_ORDER[nextRouteKey] ?? 0) >= (ROUTE_ORDER[currentRouteKey] ?? 0) ? 1 : -1,
    );
    setActiveSection(target.section);
    if (target.portalTab) setPortalTab(target.portalTab);
    if (target.jodhpurTab) setJodhpurTab(target.jodhpurTab);
    if (target.programmeFocus) setProgrammeFocus(target.programmeFocus);
    if (hashId) {
      setActiveSubId(hashId);
      try {
        window.history.replaceState(null, '', `#${hashId}`);
      } catch {
        // Ignore history restriction in sandboxed iframe
      }
    }

    setOpenGroupId(null);
    setMobileMenuOpen(false);

    if (target.anchorId) {
      // Wait for AnimatePresence exit/enter swap when changing pages, or scroll right away on same page
      scrollToAnchorWithRetry(target.anchorId, isRouteChanging ? 620 : 90);
    } else {
      pendingAnchorRef.current = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Backwards-compatible helper for child components calling onNavigate(section, portalTab)
  const handleSimpleNavigate = (section: NavSection, nextPortalTab?: PortalSubTab) => {
    const fallbackHash =
      section === 'overview'
        ? 'home'
        : section === 'portal'
          ? nextPortalTab === 'abstracts'
            ? 'abstracts'
            : nextPortalTab === 'downloads'
              ? 'brochure'
              : 'registration'
          : section === 'partners'
            ? 'contact'
            : section === 'about'
              ? 'about'
              : section;

    navigateTo({ section, portalTab: nextPortalTab }, fallbackHash);
  };

  // Close desktop dropdowns on outside click or Escape
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroupId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenGroupId(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Support initial URL hash or hashchange navigation
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, '').trim().toLowerCase();
      if (!hash) return;
      const mapped = HASH_TO_TARGET[hash];
      if (mapped) {
        navigateTo(mapped, hash);
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isGroupActive = (group: NavGroup) =>
    group.items.some((item) => item.id === activeSubId);

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#171A21]">
        {/* Institutional Site Header aligned with Reference Header & Submenus */}
        <header className="site-header sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E0D8C8]">
          {/* Row 1: Brand Identity + Institutional Partner Marks + Mobile Toggle */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <a
              href="#home"
              aria-label="IAPSMCON 2028 home"
              onClick={(e) => {
                e.preventDefault();
                navigateTo({ section: 'overview' }, 'home');
              }}
              className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
            >
              {/* Architectural Arch & Fort Crest */}
              <svg
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="w-8 h-8 text-[#183D7A] group-hover:text-[#B07C25] transition-colors shrink-0"
              >
                <path
                  d="M4 28H28M6 28V14.5C6 9 11 5.5 16 3.5C21 5.5 26 9 26 14.5V28"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M11 28V19.5C11 16.5 13.2 14.2 16 13C18.8 14.2 21 16.5 21 19.5V28"
                  stroke="#B07C25"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="leading-tight">
                <strong className="block font-serif text-lg sm:text-xl font-bold tracking-tight text-[#183D7A] group-hover:text-[#102B59] transition-colors">
                  IAPSMCON <span className="text-[#B07C25]">2028</span>
                </strong>
                <small className="block font-mono text-[10px] tracking-[0.16em] text-[#525866] uppercase">
                  JODHPUR, RAJASTHAN
                </small>
              </span>
            </a>

            {/* Institutional Host & Association Emblems (ICMR–NIHR & IAPSM) */}
            <InstitutionalPartnerMarks />

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="conference-nav-mobile"
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-[#D8CFBE] bg-white text-[#171A21] hover:border-[#183D7A] whitespace-nowrap shrink-0"
            >
              <span>Menu</span>
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Row 2: Desktop Structured Dropdown Navigation (#conference-nav) */}
          <nav
            id="conference-nav"
            ref={navRef}
            aria-label="Conference navigation"
            className="hidden lg:block border-t border-[#EAE2D3] bg-[#F5F1E8]/95"
          >
            <div className="max-w-6xl mx-auto px-6">
              <ul className="flex items-center justify-between gap-2">
                <li>
                  <a
                    href="#home"
                    aria-current={activeSection === 'overview' ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ section: 'overview' }, 'home');
                    }}
                    className={`inline-flex items-center py-2.5 px-2 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      activeSection === 'overview'
                        ? 'text-[#183D7A] border-[#183D7A] font-semibold'
                        : 'text-[#3E434E] border-transparent hover:text-[#183D7A] hover:border-[#D8CFBE]'
                    }`}
                  >
                    Home
                  </a>
                </li>

                {NAV_GROUPS.map((group) => {
                  const isOpen = openGroupId === group.id;
                  const active = isGroupActive(group);
                  return (
                    <li
                      key={group.id}
                      className="relative"
                      onMouseEnter={() => setOpenGroupId(group.id)}
                      onMouseLeave={() => setOpenGroupId((prev) => (prev === group.id ? null : prev))}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        onClick={() => setOpenGroupId(isOpen ? null : group.id)}
                        className={`inline-flex items-center gap-1 py-2.5 px-2 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                          active || isOpen
                            ? 'text-[#183D7A] border-[#183D7A] font-semibold'
                            : 'text-[#3E434E] border-transparent hover:text-[#183D7A] hover:border-[#D8CFBE]'
                        }`}
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#B07C25]' : 'text-[#6A7180]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -8, rotateX: -12, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, rotateX: -10, scale: 0.97 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            style={{ transformOrigin: '50% 0%' }}
                            className="absolute left-0 top-full pt-1 z-50 min-w-[238px]"
                          >
                            <ul
                              role="menu"
                              className="bg-white border border-[#DFD7C8] rounded-xl shadow-2xl py-1.5 overflow-hidden"
                            >
                              {group.items.map((sub) => {
                                const subActive = activeSubId === sub.id;
                                return (
                                  <li key={sub.id} role="none">
                                    <a
                                      href={sub.href}
                                      role="menuitem"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        navigateTo(sub.target, sub.id);
                                      }}
                                      className={`block px-4 py-2 text-xs transition-all duration-200 whitespace-nowrap ${
                                        subActive
                                          ? 'bg-[#F4F0E7] text-[#183D7A] font-semibold translate-x-0.5'
                                          : 'text-[#2F3440] hover:bg-[#FAF8F4] hover:text-[#183D7A] hover:translate-x-1'
                                      }`}
                                    >
                                      {sub.label}
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}

                {/* Single direct Contact Us menu item */}
                <li>
                  <a
                    href="#contact"
                    aria-current={activeSection === 'partners' ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ section: 'partners' }, 'contact');
                    }}
                    className={`inline-flex items-center py-2.5 px-2 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      activeSection === 'partners'
                        ? 'text-[#183D7A] border-[#183D7A] font-semibold'
                        : 'text-[#3E434E] border-transparent hover:text-[#183D7A] hover:border-[#D8CFBE]'
                    }`}
                  >
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>
          </nav>

          {/* Mobile Collapsible Accordion Navigation Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="conference-nav-mobile"
                aria-label="Mobile conference navigation"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="lg:hidden border-t border-[#E0D8C8] bg-[#FAF8F4] max-h-[78vh] overflow-y-auto px-5 py-4 space-y-2 shadow-xl"
              >
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="#home"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ section: 'overview' }, 'home');
                    }}
                    className={`text-center px-3 py-2.5 rounded-md text-xs font-semibold transition-colors ${
                      activeSection === 'overview'
                        ? 'bg-[#183D7A] text-white'
                        : 'bg-white border border-[#E0D8C8] text-[#171A21]'
                    }`}
                  >
                    Home
                  </a>
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo({ section: 'partners' }, 'contact');
                    }}
                    className={`text-center px-3 py-2.5 rounded-md text-xs font-semibold transition-colors ${
                      activeSection === 'partners'
                        ? 'bg-[#183D7A] text-white'
                        : 'bg-white border border-[#E0D8C8] text-[#171A21]'
                    }`}
                  >
                    Contact Us
                  </a>
                </div>

              {NAV_GROUPS.map((group) => {
                const isExpanded = mobileOpenGroupId === group.id;
                return (
                  <div
                    key={group.id}
                    className="border border-[#E0D8C8] rounded-md bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setMobileOpenGroupId(isExpanded ? null : group.id)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-left text-sm font-semibold text-[#171A21]"
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#183D7A] transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isExpanded && (
                      <ul className="border-t border-[#EFEAE0] bg-[#FCFBF8] divide-y divide-[#EFEAE0]">
                        {group.items.map((sub) => (
                          <li key={sub.id}>
                            <a
                              href={sub.href}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateTo(sub.target, sub.id);
                              }}
                              className={`block px-4 py-2.5 text-xs ${
                                activeSubId === sub.id
                                  ? 'text-[#183D7A] font-semibold bg-[#F4F0E7]'
                                  : 'text-[#3E434E] hover:text-[#183D7A]'
                              }`}
                            >
                              {sub.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}

              {/* Institutional Partners Strip inside Mobile Drawer */}
              <div className="pt-3 mt-2 border-t border-[#E0D8C8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525866]">
                <a
                  href={OFFICIAL_LINKS.hostInstitute}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#183D7A] hover:underline"
                >
                  ICMR–NIHR Jodhpur ↗
                </a>
                <a
                  href={OFFICIAL_LINKS.iapsm}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0E6B6B] hover:underline"
                >
                  IAPSM National ↗
                </a>
              </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>
        <ScrollProgressRibbon />

        {/* Main Content */}
        <main className="flex-1 relative overflow-x-clip">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeSection}-${activeSection === 'portal' ? portalTab : 'main'}`}
              initial={{ opacity: 0, x: navDirection > 0 ? 16 : -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: navDirection > 0 ? -12 : 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {activeSection === 'overview' && <OverviewView onNavigate={handleSimpleNavigate} />}
              {activeSection === 'about' && <AboutView onNavigate={handleSimpleNavigate} />}
              {activeSection === 'programme' && (
                <ProgrammeView
                  onNavigate={handleSimpleNavigate}
                  initialFocus={programmeFocus}
                />
              )}
              {activeSection === 'jodhpur' && (
                <ExploreJodhpurView initialTab={jodhpurTab} />
              )}
              {activeSection === 'portal' && <PortalView initialTab={portalTab} />}
              {activeSection === 'partners' && <PartnersView />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Institutional Footer mirroring Complete Navigation */}
        <footer className="border-t border-[#E0D8C8] bg-[#F2EDE3]">
          <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4 space-y-2">
                <p className="font-serif text-xl font-bold text-[#183D7A]">
                  {CONFERENCE_META.shortName} · JODHPUR
                </p>
                <p className="text-sm text-[#3E434E]">{CONFERENCE_META.fullName}</p>
                <p className="text-xs text-[#525866]">
                  {CONFERENCE_META.proposedDates} · Pre-Conf {CONFERENCE_META.preConfDate}
                </p>
                <p className="text-xs text-[#525866]">
                  Hosted by{' '}
                  <a
                    href={OFFICIAL_LINKS.hostInstitute}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#183D7A] font-medium hover:underline"
                  >
                    {CONFERENCE_META.hostInstitution}
                  </a>
                </p>
              </div>

              <div className="md:col-span-3 space-y-2 text-xs">
                <p className="font-semibold text-[#171A21] uppercase tracking-wider">
                  About & Scientific
                </p>
                <ul className="space-y-1.5 text-[#3E434E]">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo({ section: 'about', anchorId: 'host' }, 'host')}
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Host Institution & Committees
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo({ section: 'about', anchorId: 'mascot' }, 'mascot')
                      }
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Our Mascot (MARU) & Cultural Theme
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          { section: 'programme', programmeFocus: 'workshops', anchorId: 'workshops' },
                          'workshops',
                        )
                      }
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Pre-Conference Workshops & Quiz
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          { section: 'portal', portalTab: 'abstracts', anchorId: 'abstracts' },
                          'abstracts',
                        )
                      }
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Abstract Submission & Awards
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-2 space-y-2 text-xs">
                <p className="font-semibold text-[#171A21] uppercase tracking-wider">
                  Delegate Desk
                </p>
                <ul className="space-y-1.5 text-[#3E434E]">
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          { section: 'portal', portalTab: 'registration', anchorId: 'fees' },
                          'fees',
                        )
                      }
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Fees & Online Registration
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          { section: 'jodhpur', jodhpurTab: 'travel', anchorId: 'accommodation' },
                          'accommodation',
                        )
                      }
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Accommodation & Venue
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          { section: 'portal', portalTab: 'downloads', anchorId: 'brochure' },
                          'brochure',
                        )
                      }
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Brochure & Media Gallery
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo({ section: 'partners' }, 'contact')}
                      className="hover:text-[#183D7A] hover:underline"
                    >
                      Contact Us
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3 space-y-2 text-xs">
                <p className="font-semibold text-[#171A21] uppercase tracking-wider">
                  Official Links
                </p>
                <ul className="space-y-1.5 text-[#3E434E]">
                  <li>
                    <a
                      href={OFFICIAL_LINKS.iapsm}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#183D7A] hover:underline"
                    >
                      About IAPSM (iapsm.org)
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={OFFICIAL_LINKS.hostInstitute}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#183D7A] hover:underline"
                    >
                      ICMR–NIHR Jodhpur
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={OFFICIAL_LINKS.jodhpurTravelGuide}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#183D7A] hover:underline"
                    >
                      Incredible India · Jodhpur
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-[#DFD7C8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#525866]">
              <p>© 2028 IAPSMCON · Jodhpur, Rajasthan. All rights reserved.</p>
              <div className="flex items-center gap-4">
                <span className="font-hindi text-[#183D7A]">पधारो म्हारे देश · जोधपुर</span>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 text-[#183D7A] font-medium hover:underline"
                >
                  Back to top
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </footer>
    </div>
  );
}

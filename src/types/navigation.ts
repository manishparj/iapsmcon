export type NavSection =
  | 'overview'
  | 'about'
  | 'programme'
  | 'jodhpur'
  | 'portal'
  | 'partners';

export type AboutFocus = 'host' | 'about' | 'committees' | 'mascot' | 'theme';

export type PortalSubTab = 'registration' | 'abstracts' | 'downloads';

export type PortalFocus = 'fees' | 'registration' | 'status' | 'abstracts' | 'brochure' | 'gallery';

export type JodhpurSubTab =
  | 'heritage'
  | 'experiences'
  | 'shopping'
  | 'cuisine'
  | 'itineraries'
  | 'travel';

export type TravelFocus = 'accommodation' | 'venue' | 'jodhpur';

export type ProgrammeFocus = 'all' | 'workshops' | 'awards' | 'quiz';

export interface NavigateTarget {
  section: NavSection;
  aboutFocus?: AboutFocus;
  portalTab?: PortalSubTab;
  portalFocus?: PortalFocus;
  jodhpurTab?: JodhpurSubTab;
  travelFocus?: TravelFocus;
  programmeFocus?: ProgrammeFocus;
  anchorId?: string;
}

export type NavSection =
  | 'overview'
  | 'about'
  | 'programme'
  | 'jodhpur'
  | 'portal'
  | 'partners';

export type PortalSubTab = 'registration' | 'abstracts' | 'downloads';

export type JodhpurSubTab =
  | 'heritage'
  | 'experiences'
  | 'shopping'
  | 'cuisine'
  | 'itineraries'
  | 'travel';

export type ProgrammeFocus = 'all' | 'workshops' | 'awards' | 'quiz';

export interface NavigateTarget {
  section: NavSection;
  portalTab?: PortalSubTab;
  jodhpurTab?: JodhpurSubTab;
  programmeFocus?: ProgrammeFocus;
  anchorId?: string;
}

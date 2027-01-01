import { ASSETS } from './conferenceData';

export interface HeritageSite {
  id: string;
  order: string;
  name: string;
  hindiName: string;
  era: string;
  category: 'Fort & Palace' | 'Heritage Walk' | 'Nature & Museum' | 'Sacred & Spiritual';
  distanceFromVenue: string;
  idealTime: string;
  lat: number;
  lng: number;
  mapCoords: { x: number; y: number };
  mapsQuery: string;
  image?: string;
  galleryImages?: { src: string; alt: string; label: string }[];
  accentTone: string;
  history: string;
  suggestedExperience: string;
  highlights: string[];
  maruTip: string;
}

export interface TransitHub {
  id: string;
  name: string;
  hindiName: string;
  role: string;
  lat: number;
  lng: number;
  distanceFromVenue: string;
  summary: string;
  mapsQuery: string;
}

export const JODHPUR_TRANSIT_HUBS: TransitHub[] = [
  {
    id: 'icmr-nihr',
    name: 'ICMR–NIHR Jodhpur (Host Campus)',
    hindiName: 'आईसीएमआर–एनआईएचआर जोधपुर',
    role: 'Proposed Host Institution · New Pali Road',
    lat: 26.2389,
    lng: 73.0211,
    distanceFromVenue: '0.0 km · Reference Hub',
    summary:
      'ICMR–National Institute of Health Research (formerly NIIRNCD), New Pali Road, Jodhpur — institutional host hub for IAPSMCON 2028 planning & workshops.',
    mapsQuery: 'ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
  },
  {
    id: 'jodhpur-airport',
    name: 'Jodhpur Civil Airport (JDH)',
    hindiName: 'जोधपुर हवाई अड्डा',
    role: 'Domestic Air Gateway · Ratanada',
    lat: 26.2511,
    lng: 73.0489,
    distanceFromVenue: '4.8 km · ~12 min drive',
    summary:
      'Direct daily flights connecting Jodhpur with New Delhi, Mumbai, Bengaluru, Hyderabad, Ahmedabad, Pune, and Jaipur.',
    mapsQuery: 'Jodhpur+Airport+JDH+Rajasthan',
  },
  {
    id: 'jodhpur-junction',
    name: 'Jodhpur Junction Railway Station (JU)',
    hindiName: 'जोधपुर जंक्शन रेलवे स्टेशन',
    role: 'Major Rail Terminus · Station Road',
    lat: 26.2838,
    lng: 73.0222,
    distanceFromVenue: '5.4 km · ~14 min drive',
    summary:
      'Key North Western Railway hub served by Vande Bharat Express, Mandore Express, and Suryanagari Express.',
    mapsQuery: 'Jodhpur+Junction+Railway+Station',
  },
];

export const JODHPUR_HERITAGE_SITES: HeritageSite[] = [
  {
    id: 'mehrangarh',
    order: '01',
    name: 'Mehrangarh Fort',
    hindiName: 'मेहरानगढ़ दुर्ग',
    era: 'Founded 1459 CE · Rao Jodha',
    category: 'Fort & Palace',
    distanceFromVenue: '8.5 km · ~22 min drive',
    idealTime: '09:00 – 12:00 or Sunset Ramparts',
    lat: 26.2981,
    lng: 73.0185,
    mapCoords: { x: 46, y: 36 },
    mapsQuery: 'Mehrangarh+Fort+Jodhpur+Rajasthan',
    image: ASSETS.heroMehrangarh,
    accentTone: '#183D7A',
    history:
      'One of India’s most impressive hilltop fortresses, founded by Rao Jodha in 1459. Perched approximately 125 metres above the Blue City, its monumental ramparts enclose Moti Mahal, Phool Mahal, Sheesh Mahal, grand gateways, and one of Rajasthan’s finest royal museums.',
    suggestedExperience: 'Fort museum, panoramic Blue City views, and heritage photography.',
    highlights: [
      'Seven historic gates including Jai Pol, Fateh Pol, and Loha Pol',
      'Museum galleries of Marwar miniature art, royal palanquins, textiles, and armoury',
      'Chamunda Mataji Temple ramparts overlooking the indigo rooftops',
    ],
    maruTip:
      'Start at the museum before midday and pick up the multilingual audio guide—it brings five centuries of Marwar history alive.',
  },
  {
    id: 'blue-city',
    order: '02',
    name: 'The Iconic Blue City',
    hindiName: 'नीली नगरी',
    era: 'Historic Brahmpuri & Navchowkiya Quarters',
    category: 'Heritage Walk',
    distanceFromVenue: '8.2 km · Below Mehrangarh Cliffs',
    idealTime: '07:30 – 10:00 Morning Walk',
    lat: 26.2994,
    lng: 73.0169,
    mapCoords: { x: 43, y: 39 },
    mapsQuery: 'Blue+City+Navchowkiya+Jodhpur+Rajasthan',
    image: ASSETS.blueCityAerial,
    accentTone: '#183D7A',
    history:
      'Centuries-old indigo lime-washed havelis and winding lanes cascading below Mehrangarh’s sandstone cliffs. Reflecting natural desert cooling wisdom and 300+ sunny days a year, the historic Brahmpuri and Navchowkiya quarters define Jodhpur’s global identity.',
    suggestedExperience: 'Morning heritage walk, rooftop photography, and carved sandstone jharokhas.',
    highlights: [
      'Indigo lime-washed homes known worldwide for natural desert heat relief',
      'Navchowkiya and Brahmpuri pedestrian alleys with carved sandstone doorways',
      'Panoramic sunrise vistas stretching beneath Mehrangarh Fort ramparts',
    ],
    maruTip:
      'Explore on foot early in the morning when shadows are crisp and the indigo alleys are peaceful.',
  },
  {
    id: 'jaswant-thada',
    order: '03',
    name: 'Jaswant Thada',
    hindiName: 'जसवंत थड़ा',
    era: 'Built 1899 CE · Maharaja Sardar Singh',
    category: 'Fort & Palace',
    distanceFromVenue: '8.8 km · 1 km from Mehrangarh',
    idealTime: '08:30 – 10:30 Morning Light',
    lat: 26.3041,
    lng: 73.0252,
    mapCoords: { x: 52, y: 29 },
    mapsQuery: 'Jaswant+Thada+Jodhpur+Rajasthan',
    image: ASSETS.jaswantThada,
    accentTone: '#0E6B6B',
    history:
      'A luminous white Makrana marble memorial erected in the late nineteenth century in memory of Maharaja Jaswant Singh II. Celebrated for whisper-thin carved marble latticework, ornamental chhatri domes, portraits of Marwar rulers, and a serene lakeside garden.',
    suggestedExperience: 'Architecture appreciation, morning photography, and peaceful heritage walks.',
    highlights: [
      'Translucent carved Makrana marble jali screens glowing in early sunlight',
      'Tranquil reflection pond framed against Mehrangarh’s cliffside silhouette',
      'Traditional Rajasthani folk musicians along the marble courtyard',
    ],
    maruTip:
      'Visit right after or before Mehrangarh Fort—the two monuments share the same scenic hill road.',
  },
  {
    id: 'umaid-bhawan',
    order: '04',
    name: 'Umaid Bhawan Palace',
    hindiName: 'उम्मेद भवन पैलेस',
    era: '1928 – 1943 CE · Chittar Hill',
    category: 'Fort & Palace',
    distanceFromVenue: '6.2 km · ~16 min drive',
    idealTime: '15:00 – 17:00 Golden Hour',
    lat: 26.2809,
    lng: 73.0470,
    mapCoords: { x: 74, y: 54 },
    mapsQuery: 'Umaid+Bhawan+Palace+Jodhpur+Rajasthan',
    image: ASSETS.umaidBhawan,
    accentTone: '#B07C25',
    history:
      'A twentieth-century architectural landmark built during the reign of Maharaja Umaid Singh as a visionary famine-relief project. Crafted from interlocking golden Chittar sandstone blending Art Deco and Indo-Saracenic symmetry, it houses a royal museum, heritage hotel wing, and royal residence.',
    suggestedExperience: 'Palace museum, vintage car gallery, and golden-hour architecture.',
    highlights: [
      'Soaring 105-foot mortar-free sandstone central dome',
      'Palace Museum displaying historic clocks, murals, porcelain, and Marwar archives',
      'Classic vintage automobile collection in the landscaped forecourt',
    ],
    maruTip:
      'Arrive by 15:30 to enjoy the museum before closing while catching warm afternoon light across Chittar Hill.',
  },
  {
    id: 'sardar-market',
    order: '05',
    name: 'Ghanta Ghar & Sardar Market',
    hindiName: 'घंटाघर एवं सरदार बाज़ार',
    era: '1880 – 1911 CE · Maharaja Sardar Singh',
    category: 'Heritage Walk',
    distanceFromVenue: '7.4 km · ~20 min drive',
    idealTime: '16:30 – 20:00 Evening Walk',
    lat: 26.2951,
    lng: 73.0243,
    mapCoords: { x: 54, y: 48 },
    mapsQuery: 'Ghanta+Ghar+Sardar+Market+Jodhpur',
    image: ASSETS.sardarMarket,
    accentTone: '#A84426',
    history:
      'Anchored by the ornate sandstone Clock Tower built during the reign of Maharaja Sardar Singh, Sardar Market pulses at the heart of Jodhpur’s historic commercial district. Beneath its arches thrive spice merchants, lac bangle artisans, textile traders, and iconic snack stalls.',
    suggestedExperience: 'Traditional shopping, street food walks, and old-city photography.',
    highlights: [
      'Aromatic Mathania red chillies, masala blends, and handcrafted souvenirs',
      'Direct pedestrian links to Nai Sarak, Mochi Bazaar, and Kapra Bazaar',
      'Historic lassi and namkeen counters just outside the Clock Tower gate',
    ],
    maruTip:
      'Ideal right after afternoon conference sessions—carry a light tote bag for spices, Bandhani dupattas, and juttis.',
  },
  {
    id: 'toorji-ka-jhalra',
    order: '06',
    name: 'Toorji Ka Jhalra (Stepwell)',
    hindiName: 'तूरजी का झालरा',
    era: '1740s · Reign of Maharaja Abhay Singh',
    category: 'Heritage Walk',
    distanceFromVenue: '7.6 km · 5 min walk from Ghanta Ghar',
    idealTime: '08:00 – 10:00 or Sunset',
    lat: 26.2968,
    lng: 73.0235,
    mapCoords: { x: 51, y: 44 },
    mapsQuery: 'Toorji+Ka+Jhalra+Jodhpur',
    image: ASSETS.incredibleToorji,
    accentTone: '#183D7A',
    history:
      'An eighteenth-century rose-sandstone stepwell commissioned by the consort of Maharaja Abhay Singh. Restored to its full symmetrical grandeur, it embodies Rajasthan’s centuries-old hydrological engineering and community water conservation in an arid landscape.',
    suggestedExperience: 'Heritage architecture, stepwell geometry, and Blue City lanes.',
    highlights: [
      'Intricate geometric stairways descending more than 200 feet to groundwater',
      'Carved sandstone water spouts, elephant motifs, and alcoves',
      'Surrounded by historic havelis and walkable old-city lanes',
    ],
    maruTip:
      'A remarkable public health & water-conservation landmark—pair it effortlessly with Sardar Market.',
  },
  {
    id: 'mandore-gardens',
    order: '07',
    name: 'Mandore Gardens',
    hindiName: 'मंडोर उद्यान',
    era: '6th – 18th Century · Ancient Capital',
    category: 'Fort & Palace',
    distanceFromVenue: '11.5 km · ~25 min drive',
    idealTime: '09:00 – 11:30 or 16:00 – 18:00',
    lat: 26.3522,
    lng: 73.0355,
    mapCoords: { x: 58, y: 15 },
    mapsQuery: 'Mandore+Gardens+Jodhpur',
    image: ASSETS.incredibleMandore,
    accentTone: '#0E6B6B',
    history:
      'Before Rao Jodha founded Jodhpur in 1459, Mandore served as the historic capital of Marwar. Its high-terraced gardens enclose soaring temple-styled red sandstone royal cenotaphs (devals), ancient shrines, the rock-carved Hall of Heroes, and the Government Museum.',
    suggestedExperience: 'Marwar history, sandstone cenotaphs, and relaxed garden walks.',
    highlights: [
      'Shikhara-style royal cenotaphs of Marwar rulers set amidst green lawns',
      'Hall of Heroes and Shrine of Three Hundred Million Gods carved from living rock',
      'Calm morning heritage outing well suited for accompanying family members',
    ],
    maruTip:
      'Notice how Mandore’s cenotaphs follow temple architecture rather than traditional Mughal domes.',
  },
  {
    id: 'rao-jodha-park',
    order: '08',
    name: 'Rao Jodha Desert Rock Park',
    hindiName: 'राव जोधा डेज़र्ट रॉक पार्क',
    era: 'Established 2006 · 72-Hectare Restoration',
    category: 'Nature & Museum',
    distanceFromVenue: '8.7 km · Foot of Mehrangarh Fort',
    idealTime: '07:30 – 10:30 Morning Trail',
    lat: 26.2995,
    lng: 73.0145,
    mapCoords: { x: 40, y: 33 },
    mapsQuery: 'Rao+Jodha+Desert+Rock+Park+Jodhpur',
    image: ASSETS.raoJodhaPark,
    accentTone: '#0E6B6B',
    history:
      'An acclaimed ecological restoration park spanning 72 hectares of volcanic rhyolite rock at the base of Mehrangarh Fort. By clearing invasive Prosopis juliflora and reintroducing over 250 native Thar species, it showcases authentic desert ecology and traditional water aqueducts.',
    suggestedExperience: 'Guided desert nature trails, native flora, and fort-view photography.',
    highlights: [
      'Four colour-coded walking trails winding across ancient volcanic formations',
      'Native Thar desert flora, migratory birds, and restored historic canals',
      'Dramatic low-angle photographic framing of Mehrangarh Fort ramparts',
    ],
    maruTip:
      'Public health & environmental researchers love the Visitor Centre—ask a naturalist guide to walk the Yellow Trail.',
  },
  {
    id: 'kaylana-lake',
    order: '09',
    name: 'Kaylana Lake',
    hindiName: 'कायलाना झील',
    era: 'Constructed 1872 CE · Pratap Singh',
    category: 'Nature & Museum',
    distanceFromVenue: '11 km · Western Rim of Jodhpur',
    idealTime: '17:00 – 18:45 Sunset Views',
    lat: 26.2943,
    lng: 72.9685,
    mapCoords: { x: 20, y: 52 },
    mapsQuery: 'Kaylana+Lake+Jodhpur',
    image: ASSETS.incredibleKaylana,
    accentTone: '#183D7A',
    history:
      'A tranquil artificial lake nestled between rugged igneous hills on Jodhpur’s western flank. Originally built by Pratap Singh in 1872 and fed today by the Indira Gandhi Canal, it serves as a vital drinking-water reservoir and one of Jodhpur’s most peaceful sunset vistas.',
    suggestedExperience: 'Sunset photography, lakeside stillness, and seasonal birdwatching.',
    highlights: [
      'Mirror-like golden sunset reflections across desert rocky terrain',
      'Seasonal sighting of winter migratory waterbirds in February',
      'Quiet nature break easily combined with Machiya Biological Park',
    ],
    maruTip:
      'Head here around 17:15 after scientific sessions wrap for one of Jodhpur’s calmest golden hours.',
  },
  {
    id: 'machiya-park',
    order: '10',
    name: 'Machiya Biological Park',
    hindiName: 'माचिया जैविक उद्यान',
    era: 'Dryland Wildlife Sanctuary · Near Kaylana',
    category: 'Nature & Museum',
    distanceFromVenue: '10.8 km · Adjacent to Kaylana Lake',
    idealTime: '08:30 – 11:00 or 15:30 – 17:30',
    lat: 26.3025,
    lng: 72.9765,
    mapCoords: { x: 25, y: 44 },
    mapsQuery: 'Machia+Biological+Park+Jodhpur',
    image: ASSETS.machiyaPark,
    accentTone: '#0E6B6B',
    history:
      'An urban dryland wildlife conservation park located near Kaylana Lake, dedicated to dry-forest ecology, wildlife rehabilitation, nature interpretation, and conservation awareness across western Rajasthan’s desert fauna.',
    suggestedExperience: 'Dryland nature education, desert fauna observation, and birdwatching.',
    highlights: [
      'Interpretation centre showcasing Thar Desert ecosystems and native species',
      'Elevated viewing point overlooking Kaylana Lake and arid hill ridges',
      'Family-friendly walking paths subject to Rajasthan Forest Department timings',
    ],
    maruTip:
      'Check weekly closure days (typically Tuesdays) via official park timings before planning your visit.',
  },
  {
    id: 'arna-jharna',
    order: '11',
    name: 'Arna Jharna – The Desert Museum',
    hindiName: 'अरना झरना मरुस्थल संग्रहालय',
    era: 'Envisioned by Folklorist Komal Kothari',
    category: 'Nature & Museum',
    distanceFromVenue: '18 km · Moklawas Village Road',
    idealTime: '09:30 – 12:30 Guided Visit',
    lat: 26.2712,
    lng: 72.8850,
    mapCoords: { x: 14, y: 68 },
    mapsQuery: 'Arna+Jharna+Desert+Museum+Jodhpur',
    image: ASSETS.arnaJharna,
    accentTone: '#B07C25',
    history:
      'A remarkable ethnographic museum set in a rocky desert canyon outside Jodhpur. Conceived by Padma Bhushan folklorist Komal Kothari, it preserves living Thar knowledge through curated exhibitions of regional brooms, folk musical instruments, pottery, puppetry, and rural crafts.',
    suggestedExperience: 'Living desert ethnography, folk craft learning, and workshops on request.',
    highlights: [
      'Unique botanical & cultural broom gallery mapping Rajasthan’s ecosystems',
      'Traditional Langa & Manganiyar musical instrument archives and pottery studios',
      'Guided tours and artisan demonstrations arranged on prior request',
    ],
    maruTip:
      'A hidden gem for anyone fascinated by community traditions, desert sustainability, and living folklore.',
  },
  {
    id: 'akshardham-jodhpur',
    order: '12',
    name: 'Akshardham (BAPS Shri Swaminarayan Mandir)',
    hindiName: 'अक्षरधाम (स्वामीनारायण मंदिर)',
    era: 'Inaugurated September 2025 · Traditional Sandstone Architecture',
    category: 'Sacred & Spiritual',
    distanceFromVenue: '14 km · ~30 min drive (Kaliberi, Soorsagar)',
    idealTime: '07:30–12:00 & 16:00–21:00 · Aarti 19:00',
    lat: 26.352,
    lng: 72.997,
    mapCoords: { x: 41, y: 18 },
    mapsQuery: 'BAPS+Shri+Swaminarayan+Mandir+Kaliberi+Soorsagar+Jodhpur',
    image: ASSETS.akshardhamJodhpur,
    galleryImages: [
      {
        src: ASSETS.akshardhamJodhpur,
        alt: 'Front view of BAPS Shri Swaminarayan Mandir (Akshardham) in Jodhpur against a clear blue sky',
        label: 'Main Sandstone Elevation',
      },
      {
        src: ASSETS.akshardhamShikhars,
        alt: 'Golden hour view of hand-carved sandstone shikhars and spires at BAPS Swaminarayan Mandir Jodhpur',
        label: 'Golden-Hour Shikhars',
      },
      {
        src: ASSETS.akshardhamNight,
        alt: 'Illuminated aerial night view of BAPS Shri Swaminarayan Mandir Jodhpur campus',
        label: 'Night Illumination',
      },
    ],
    accentTone: '#B07C25',
    history:
      'Spread across an expansive campus on Mandalnath Road in Kaliberi, Soorsagar, Jodhpur’s grand BAPS Shri Swaminarayan Mandir—widely known locally as Akshardham Mandir—is a traditional shikharbaddha temple hand-carved from local Chittar sandstone using interlocking Vedic stonework without structural steel or iron.',
    suggestedExperience: 'Sandstone temple architecture, serene darshan, landscaped gardens & evening Aarti.',
    highlights: [
      'Hand-carved Jodhpur Chittar sandstone shikhars, domes & ornate pillars built without steel or iron',
      'Free general entry with morning (07:30–12:00) & evening (16:00–21:00) darshan; Sandhya Aarti at 19:00',
      'Abhishek Mandap, manicured lawns, tranquil pathways & illuminated night views',
    ],
    maruTip:
      'Arrive around 18:15 to explore the carved courtyard in twilight before witnessing the 19:00 Sandhya Aarti and evening illumination.',
  },
];

export interface CulturalExperience {
  title: string;
  category: 'Heritage & Walks' | 'Culture & Arts' | 'Desert & Ecology';
  summary: string;
  detail: string;
  responsibleNote?: string;
}

export const RAJASTHAN_EXPERIENCES: CulturalExperience[] = [
  {
    title: 'Blue City Heritage Walk',
    category: 'Heritage & Walks',
    summary: 'Guided morning walk through indigo havelis, narrow lanes, and sandstone jharokhas.',
    detail:
      'Explore Navchowkiya and Brahmpuri beneath Mehrangarh’s cliffs, discovering lime-indigo architecture, copper-smith alleys, and Toorji Ka Jhalra.',
  },
  {
    title: 'Folk Music & Dance Traditions',
    category: 'Culture & Arts',
    summary: 'Langa and Manganiyar musicians, graceful Ghoomar, and rhythmic Kalbelia dance.',
    detail:
      'Marwar’s living musical lineages preserve centuries-old desert ballads on kamaicha, sarangi, and khartal alongside traditional puppetry (Kathputli).',
  },
  {
    title: 'Proposed IAPSMCON 2028 Cultural Evening',
    category: 'Culture & Arts',
    summary: 'Dedicated Rajasthani Cultural Evening with live folk arts and Marwari hospitality.',
    detail:
      'Proposed optional programme featuring traditional welcome, Manganiyar & Langa performances, Ghoomar, Kalbelia, puppet show, and safa turban-tying demonstrations (subject to approval).',
  },
  {
    title: 'Osian – Ancient Temples & Thar Dunes',
    category: 'Desert & Ecology',
    summary: '8th-century oasis sandstone temples paired with camel & desert sunset experiences.',
    detail:
      'Located 65 km from Jodhpur, Osian blends intricately sculpted Gurjara-Pratihara temples (Sachiya Mata & Mahavira) with golden Thar sand dunes and evening folk music via verified operators.',
  },
  {
    title: 'Desert Ecology & Living Heritage',
    category: 'Desert & Ecology',
    summary: 'Rao Jodha Desert Rock Park trails and Arna Jharna Desert Museum workshops.',
    detail:
      'Connect Thar dryland ecology with centuries of folk knowledge, pottery demonstrations, and traditional water-harvesting wisdom.',
  },
];

export interface BishnoiSafariStop {
  order: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface BishnoiSafariPhoto {
  src: string;
  alt: string;
  label: string;
}

export const BISHNOI_SAFARI_DATA = {
  id: 'bishnoi-village-safari',
  eyebrow: 'Rural Eco-Heritage Excursion · Marwar',
  title: 'Bishnoi Village Safari',
  hindiTitle: 'बिश्नोई विलेज सफारी',
  tagline: 'Wildlife, Khejri Conservation, Living Crafts & Warm Marwari Hospitality',
  distanceFromVenue: '22 km South-East · ~40 min from Jodhpur (Salawas & Guda)',
  durationOptions: 'Half-Day & Full-Day Open-Jeep or Camel Safaris · Hotel Pickup in Jodhpur',
  overview:
    'Originally begun by the Maharajas of Jodhpur to share authentic rural life in Marwar with visiting guests, the Bishnoi Village Safari is a scenic desert journey marked by sacred Khejri trees, free-roaming antelopes, and centuries-old artisan households.',
  originTitle: 'The Bishnoi Heritage & 29 Principles',
  originText:
    'Founded by Guru Jambheshwar (born 1451), the Bishnoi community takes its name from “Bish” (20) and “Noi” (9)—the Twenty-Niners who follow 29 ecological and ethical tenets. Worshippers of Lord Vishnu and strictly vegetarian, they forbid killing animals and felling green trees, holding both the blackbuck and the Khejri tree (Prosopis cineraria) sacred.',
  wildlifeHighlights: [
    'Blackbuck Antelopes',
    'Chinkaras & Gazelles',
    'Demoiselle Cranes (Winter)',
    'Nilgai (Blue Bulls)',
    'Peacocks & Desert Fauna',
    'Sacred Khejri Groves',
  ],
  photos: [
    {
      src: ASSETS.bishnoiBlackbuck,
      alt: 'Wild blackbuck antelope herd grazing in protected Bishnoi grasslands near Guda Lake, Jodhpur',
      label: 'Blackbucks · Guda Bishnoi',
    },
    {
      src: ASSETS.bishnoiElders,
      alt: 'Bishnoi community elders in traditional white safa turban and red odhani outside a village home',
      label: 'Bishnoi Elders',
    },
    {
      src: ASSETS.bishnoiVillageWomen,
      alt: 'Three Bishnoi women standing outside a traditional sandstone and thatched Marwari home',
      label: 'Village Homestead',
    },
    {
      src: ASSETS.bishnoiPortrait,
      alt: 'Portrait of a Bishnoi woman wearing traditional gold nath nose ring and red veil',
      label: 'Traditional Attire',
    },
    {
      src: ASSETS.bishnoiKitchen,
      alt: 'Traditional Rajasthani woman preparing handmade roti over a mud hearth inside a village kitchen',
      label: 'Salawas Home Kitchen',
    },
  ] as BishnoiSafariPhoto[],
  stops: [
    {
      order: '01',
      title: 'Shepherds Village',
      subtitle: 'Pastoral Thar Life',
      description:
        'Visit traditional shepherd families living in harmony with the desert, tending goats, sheep, and camels.',
    },
    {
      order: '02',
      title: 'Guda Village & Bishnoi Lake',
      subtitle: 'Oasis & Wildlife',
      description:
        'A natural watering hole where blackbucks, chinkaras, and migratory demoiselle cranes gather beside Bishnoi homes.',
    },
    {
      order: '03',
      title: 'Kankani — Block Printers Village',
      subtitle: 'Hand-Block Textiles',
      description:
        'Watch skilled rural artisans hand-stamp vibrant regional patterns onto cotton fabrics using carved wooden blocks.',
    },
    {
      order: '04',
      title: 'Salawas — Weavers Village',
      subtitle: 'Magic Durries & Rugs',
      description:
        'Explore traditional cotton and wool durry weaving directly at Pukh Raj Durry Udhyog with no middlemen.',
    },
    {
      order: '05',
      title: 'Potter’s Village',
      subtitle: 'Hands-On Clay Craft',
      description:
        'See live pottery demonstrations on the traditional wheel and try shaping your own earthen vessel with local guidance.',
    },
    {
      order: '06',
      title: 'Traditional Rajasthani Lunch',
      subtitle: 'Family Hospitality · Salawas',
      description:
        'Share a freshly prepared home-cooked Marwari meal with a local host family in Village Salawas.',
    },
  ] as BishnoiSafariStop[],
  organizerName: 'Shambhuram Prajapat (Weaver) · Bishnoi Village Safari',
  address: 'Village Salawas, Jodhpur (Rajasthan), India – 342804',
  phone: '+91-9549398277',
  sourceUrl: 'https://bishnoivillagesafari.co.in/',
  mapsQuery: 'Bishnoi+Village+Safari+Salawas+Jodhpur+Rajasthan',
  responsibleNote:
    'Responsible Tourism: Observe wildlife quietly from a respectful distance, avoid littering, and always ask consent before photographing local residents.',
} as const;

export interface MarketCraft {
  market: string;
  specialty: string;
  whatToBuy: string;
  timings: string;
  lat: number;
  lng: number;
  mapCoords: { x: number; y: number };
}

export const JODHPUR_MARKETS: MarketCraft[] = [
  {
    market: 'Sardar Market (Clock Tower)',
    specialty: 'Spices, Handicrafts & Souvenirs',
    whatToBuy: 'Mathania red chillies, aromatic spice mixes, local handicrafts, and Jodhpuri teas.',
    timings: '10:00 – 21:00',
    lat: 26.2951,
    lng: 73.0243,
    mapCoords: { x: 54, y: 49 },
  },
  {
    market: 'Nai Sarak',
    specialty: 'Bandhej Textiles, Turbans & Leather',
    whatToBuy: 'Hand-tied Bandhani sarees, colourful Rajasthani safas, and traditional leather craft.',
    timings: '10:30 – 20:30',
    lat: 26.2925,
    lng: 73.0268,
    mapCoords: { x: 58, y: 53 },
  },
  {
    market: 'Mochi Bazaar',
    specialty: 'Jodhpuri Juttis & Lac Bangles',
    whatToBuy: 'Hand-embroidered Jodhpuri Mojaris (juttis), colourful lac bangles, and ornaments.',
    timings: '10:30 – 20:00',
    lat: 26.2935,
    lng: 73.0215,
    mapCoords: { x: 50, y: 52 },
  },
  {
    market: 'Kapra Bazaar',
    specialty: 'Leheriya & Traditional Fabrics',
    whatToBuy: 'Signature wave-patterned Leheriya textiles, cotton prints, and Marwari garments.',
    timings: '10:30 – 20:00',
    lat: 26.2962,
    lng: 73.0258,
    mapCoords: { x: 56, y: 45 },
  },
  {
    market: 'Sarafa Bazaar',
    specialty: 'Traditional Silver Jewellery',
    whatToBuy: 'Heirloom-inspired Rajasthani silver ornaments and tribal jewellery designs.',
    timings: '11:00 – 20:00',
    lat: 26.2948,
    lng: 73.0205,
    mapCoords: { x: 48, y: 48 },
  },
  {
    market: 'Sojati Gate Market',
    specialty: 'Handicrafts, Henna & Gifts',
    whatToBuy: 'Traditional textiles, Sojat henna, jewellery, and curated travel souvenirs.',
    timings: '10:30 – 20:30',
    lat: 26.2902,
    lng: 73.0298,
    mapCoords: { x: 61, y: 57 },
  },
  {
    market: 'Umaid Bhawan Palace Road Market',
    specialty: 'Woodwork, Antiques & Metalcraft',
    whatToBuy: 'Jodhpur’s famed carved wooden handicrafts, wrought iron art, and decorative antiques.',
    timings: '10:00 – 19:30',
    lat: 26.2785,
    lng: 73.0442,
    mapCoords: { x: 71, y: 57 },
  },
];

export interface CraftProduct {
  name: string;
  hindiName: string;
  description: string;
  whereFound: string;
}

export const FAMOUS_PRODUCTS: CraftProduct[] = [
  {
    name: 'Bandhej & Bandhani',
    hindiName: 'बंधेज / बांधनी',
    description: 'Centuries-old hand-knotted tie-and-dye textile art creating vibrant dotted motifs.',
    whereFound: 'Nai Sarak & Sardar Market',
  },
  {
    name: 'Leheriya Textiles',
    hindiName: 'लहरिया',
    description: 'Distinctive diagonal wave-patterned dyed fabrics inspired by monsoon winds.',
    whereFound: 'Kapra Bazaar & Nai Sarak',
  },
  {
    name: 'Jodhpuri Jutti / Mojari',
    hindiName: 'जोधपुरी जूती',
    description: 'Handcrafted embroidered leather and velvet footwear tailored by Marwar artisans.',
    whereFound: 'Mochi Bazaar',
  },
  {
    name: 'Rajasthani Safa',
    hindiName: 'राजस्थानी साफा',
    description: 'Iconic ceremonial Jodhpuri turbans worn at celebrations and cultural welcomes.',
    whereFound: 'Nai Sarak & Old City',
  },
  {
    name: 'Traditional Silver Jewellery',
    hindiName: 'चाँदी के आभूषण',
    description: 'Intricately worked silver necklaces, anklets, and Marwari statement pendants.',
    whereFound: 'Sarafa Bazaar',
  },
  {
    name: 'Carved Wooden Handicrafts',
    hindiName: 'काष्ठ हस्तशिल्प',
    description: 'Jodhpur is a major Rajasthan cluster for carved wooden art and wrought-iron craft.',
    whereFound: 'Umaid Bhawan Road & Artisans',
  },
  {
    name: 'Lac Bangles',
    hindiName: 'लाख की चूड़ियाँ',
    description: 'Hand-moulded natural resin bangles inlaid with glass beads and festive hues.',
    whereFound: 'Mochi Bazaar & Sojati Gate',
  },
  {
    name: 'Kathputli Puppets',
    hindiName: 'कठपुतली',
    description: 'Hand-carved wooden string puppets dressed in bright traditional Marwari attire.',
    whereFound: 'Sardar Market & Handicraft Emporia',
  },
];

export interface CulinaryDish {
  number: string;
  name: string;
  hindiName: string;
  category: 'Street Snack & Breakfast' | 'Traditional Sweet & Beverage' | 'Marwari Thali & Meal';
  image: string;
  description: string;
  famousPlace: string;
  address: string;
  timings?: string;
  mapsQuery: string;
  dietaryTags: string;
  allergenNote: string;
}

export const JODHPURI_CUISINE: CulinaryDish[] = [
  {
    number: '01',
    name: 'Mirchi Bada (Mirchi Vada)',
    hindiName: 'जोधपुरी मिर्ची वड़ा',
    category: 'Street Snack & Breakfast',
    image: '/assets/food/mirchi_bada.jpg',
    description:
      'Jodhpur’s signature savoury snack: plump mild green chilli stuffed with spiced mashed potato, coated in crisp gram-flour batter and served hot with chutney.',
    famousPlace: 'Janta Sweet Home',
    address: '3, Nai Sarak, Nai Sarak Chauraha, Opposite Priya Hotel, Jodhpur, Rajasthan 342001',
    timings: '08:00 – 22:00',
    mapsQuery: 'Janta+Sweet+Home+Nai+Sarak+Jodhpur',
    dietaryTags: 'Vegetarian · Naturally Gluten-Free (Gram Flour)',
    allergenNote: 'Contains mild-to-medium chilli & warm spices; verify frying oil if vegan.',
  },
  {
    number: '02',
    name: 'Pyaaz Kachori',
    hindiName: 'प्याज़ कचौरी',
    category: 'Street Snack & Breakfast',
    image: '/assets/food/pyaaz_kachori.jpg',
    description:
      'Flaky golden pastry packed with caramelised onions, fennel, coriander seeds, and dry mango spice—a beloved Jodhpur breakfast staple.',
    famousPlace: 'Pokar Sweet Home',
    address: 'Shop No. 6, Jalori Gate Circle, Jalori Bari, Bhistiyon Ka Bas, Jodhpur, Rajasthan 342003',
    timings: '07:30 – 21:30',
    mapsQuery: 'Pokar+Sweet+Home+Jalori+Gate+Jodhpur',
    dietaryTags: 'Vegetarian · Popular Breakfast',
    allergenNote: 'Contains wheat gluten and medium spice blend.',
  },
  {
    number: '03',
    name: 'Mawa Kachori',
    hindiName: 'मावा कचौरी',
    category: 'Traditional Sweet & Beverage',
    image: '/assets/food/mawa_kachori.jpg',
    description:
      'A celebratory Jodhpur sweet pastry filled with rich reduced milk solids (mawa), cardamom, and dry fruits, dipped warm in saffron sugar syrup.',
    famousPlace: 'Chaturbhuj Rameshchandra',
    address: 'Pungal Pada Road, Inside Jalori Gate, Vyapariyon Ka Mohalla, Jodhpur, Rajasthan 342001',
    timings: '08:00 – 21:00',
    mapsQuery: 'Chaturbhuj+Rameshchandra+Jalori+Gate+Jodhpur',
    dietaryTags: 'Vegetarian · Jodhpur Speciality',
    allergenNote: 'Contains dairy (mawa/ghee), tree nuts (almonds/pistachios), and wheat gluten.',
  },
  {
    number: '04',
    name: 'Makhaniya Lassi',
    hindiName: 'मखनिया लस्सी',
    category: 'Traditional Sweet & Beverage',
    image: '/assets/food/makhaniya_lassi.webp',
    description:
      'Thick, velvety churned yoghurt beverage perfumed with saffron and cardamom, crowned with fresh malai butter and slivers of pistachio.',
    famousPlace: 'Shri Mishrilal Hotel',
    address: 'Clock Tower Road, Sardar Market, Girdikot, Jodhpur, Rajasthan 342001',
    timings: '08:30 – 22:00',
    mapsQuery: 'Shri+Mishrilal+Hotel+Clock+Tower+Jodhpur',
    dietaryTags: 'Vegetarian · Signature Local Beverage',
    allergenNote: 'Contains dairy and tree-nut garnish (ask without nuts if allergic).',
  },
  {
    number: '05',
    name: 'Ghevar',
    hindiName: 'घेवर',
    category: 'Traditional Sweet & Beverage',
    image: '/assets/food/ghevar.jpg',
    description:
      'Iconic honeycomb-textured Rajasthani disc sweet steeped in fragrant sugar syrup, served plain or topped with rich malai and mawa.',
    famousPlace: 'Janta Sweet Home',
    address: '3, Nai Sarak, Nai Sarak Chauraha, Opposite Priya Hotel, Jodhpur, Rajasthan 342001',
    timings: '08:00 – 22:00',
    mapsQuery: 'Janta+Sweet+Home+Nai+Sarak+Jodhpur',
    dietaryTags: 'Vegetarian · Heritage Dessert',
    allergenNote: 'Contains wheat gluten, dairy (ghee/malai), and optional nut toppings.',
  },
  {
    number: '06',
    name: 'Ker Sangri',
    hindiName: 'कैर सांगरी',
    category: 'Marwari Thali & Meal',
    image: '/assets/food/ker_sangri.jpg',
    description:
      'A drought-resilient desert delicacy uniting wild ker berries and sangri pods sautéed with dry spices—rich in plant protein and Marwar heritage.',
    famousPlace: 'Gypsy Dining Hall',
    address: 'Plot No. 689, 9th C Road, Sardarpura, Jodhpur, Rajasthan 342003',
    timings: '11:30 – 15:30 · 18:30 – 22:30',
    mapsQuery: 'Gypsy+Dining+Hall+Sardarpura+Jodhpur',
    dietaryTags: 'Vegetarian · Vegan-Adaptable (Oil-Cooked)',
    allergenNote: 'Spiced desert preparation; confirm oil vs ghee preparation for vegan diets.',
  },
  {
    number: '07',
    name: 'Gulab Halwa',
    hindiName: 'गुलाब हलवा',
    category: 'Traditional Sweet & Beverage',
    image: '/assets/food/gulab_halwa.jpg',
    description:
      'Slow-simmered milk-and-rose-essence halwa cherished in Jodhpur’s traditional sweet houses for its silky texture and floral finish.',
    famousPlace: 'Gulab Halwa Wala',
    address: 'Shop No. 258, 3rd B Road, Sardarpura, Jodhpur, Rajasthan 342003',
    timings: '09:00 – 21:30',
    mapsQuery: 'Gulab+Halwa+Wala+Sardarpura+Jodhpur',
    dietaryTags: 'Vegetarian · Jodhpur Sweet Tradition',
    allergenNote: 'Contains dairy and tree-nut garnish.',
  },
  {
    number: '08',
    name: 'Dal Baati Churma',
    hindiName: 'दाल बाटी चूरमा',
    category: 'Marwari Thali & Meal',
    image: '/assets/food/dal_baati_churma.jpg',
    description:
      'Rajasthan’s celebrated festive meal pairing roasted whole-wheat baatis brushed with ghee, aromatic five-lentil Panchmel Dal, and sweet crushed Churma.',
    famousPlace: 'Gypsy Dining Hall',
    address: 'Plot No. 689, 9th C Road, Sardarpura, Jodhpur, Rajasthan 342003',
    timings: '11:30 – 15:30 · 18:30 – 22:30',
    mapsQuery: 'Gypsy+Dining+Hall+Sardarpura+Jodhpur',
    dietaryTags: 'Vegetarian · Classic Rajasthani Thali',
    allergenNote: 'Contains wheat gluten, dairy (ghee), and nuts in Churma.',
  },
];

export interface RegionalExcursion {
  name: string;
  distance: string;
  category: 'Beyond Jodhpur' | 'Extend Rajasthan';
  description: string;
  highlight: string;
  lat?: number;
  lng?: number;
  mapCoords?: { x: number; y: number };
}

export const BEYOND_JODHPUR: RegionalExcursion[] = [
  {
    name: 'Osian Oasis & Temples',
    distance: '65 km North · ~1 hr 20 min',
    category: 'Beyond Jodhpur',
    description:
      'Ancient desert town famed for sculpted 8th–12th century sandstone temples (Sachiya Mata & Mahavira) framed by Thar sand dunes.',
    highlight: 'Temple heritage, dune sunset & camel experience',
    lat: 26.7267,
    lng: 72.9125,
    mapCoords: { x: 44, y: 9 },
  },
  {
    name: 'Bishnoi Villages & Guda Lake',
    distance: '22 km South-East · ~40 min',
    category: 'Beyond Jodhpur',
    description:
      'Guided rural cultural circuit introducing Bishnoi ecological traditions, wheel pottery, Salawas handloom weaving, and native wildlife.',
    highlight: 'Community ecology, crafts & blackbuck landscape',
    lat: 26.1360,
    lng: 73.1120,
    mapCoords: { x: 82, y: 78 },
  },
  {
    name: 'Thar Desert Experience',
    distance: '60 – 80 km West / North-West',
    category: 'Beyond Jodhpur',
    description:
      'Experience western Rajasthan’s serene dunes, desert starlight, folk music evenings, and traditional camel hospitality.',
    highlight: 'Desert landscape & evening stargazing',
    lat: 26.6410,
    lng: 72.7420,
    mapCoords: { x: 16, y: 20 },
  },
];

export const EXTEND_RAJASTHAN: RegionalExcursion[] = [
  {
    name: 'Udaipur — City of Lakes',
    distance: '250 km South · ~4.5 hrs road',
    category: 'Extend Rajasthan',
    description:
      'Aravalli hill lakes, City Palace, and serene boat vistas—a favourite post-conference extension via Ranakpur Jain Temples.',
    highlight: '2–3 Day Post-Conference Extension',
  },
  {
    name: 'Jaisalmer — The Golden City',
    distance: '280 km West · ~4.5 hrs road / train',
    category: 'Extend Rajasthan',
    description:
      'Living sandstone sonar fort, intricately carved havelis, and deep Sam & Khuri Thar desert dunes.',
    highlight: '2 Day Desert Heritage Extension',
  },
  {
    name: 'Jaipur — The Pink City',
    distance: '335 km East · Direct flights & Vande Bharat',
    category: 'Extend Rajasthan',
    description:
      'Amber Fort, Hawa Mahal, Jantar Mantar UNESCO observatory, and vibrant state capital connectivity.',
    highlight: '2–3 Day Heritage Capital Extension',
  },
];

export interface ItineraryOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  code: string;
  title: string;
  duration: string;
  idealFor: string;
  stops: string[];
  notes: string;
}

export const DELEGATE_ITINERARIES: ItineraryOption[] = [
  {
    id: 'A',
    code: 'Option A',
    title: 'The Royal Jodhpur Trail',
    duration: 'Half-Day Suggested Plan',
    idealFor: 'Delegates with a single free morning or afternoon',
    stops: [
      'Mehrangarh Fort & Museum',
      'Jaswant Thada Marble Cenotaph',
      'Blue City Heritage Lanes',
      'Toorji Ka Jhalra Stepwell',
      'Ghanta Ghar & Sardar Market',
    ],
    notes: 'Compact heritage loop covering Jodhpur’s highest-density architectural icons.',
  },
  {
    id: 'B',
    code: 'Option B',
    title: 'Food & Shopping Trail',
    duration: 'Half-Day Suggested Plan',
    idealFor: 'Delegates seeking local crafts, textiles, and culinary flavours',
    stops: [
      'Sardar Market (Spices & Crafts)',
      'Nai Sarak (Bandhej & Safas)',
      'Mochi Bazaar (Jodhpuri Juttis & Lac Bangles)',
      'Traditional Mirchi Bada & Pyaaz Kachori Tasting',
      'Makhaniya Lassi & Local Marwari Sweets',
    ],
    notes: 'Easily walked in the late afternoon after scientific sessions conclude.',
  },
  {
    id: 'C',
    code: 'Option C',
    title: 'Nature & Heritage Trail',
    duration: 'Full-Day Suggested Plan',
    idealFor: 'Visitors interested in desert ecology, folklore, and gardens',
    stops: [
      'Rao Jodha Desert Rock Park (Morning Walk)',
      'Arna Jharna – The Desert Museum of Rajasthan',
      'Mandore Gardens & Royal Cenotaphs',
      'Kaylana Lake Sunset Vista',
    ],
    notes: 'Combines ecological restoration, Komal Kothari’s living museum, and ancient Marwar.',
  },
  {
    id: 'D',
    code: 'Option D',
    title: 'Desert & Cultural Experience',
    duration: 'Extended Excursion (Half / Full Day)',
    idealFor: 'Delegates & families extending by one day',
    stops: [
      'Osian Ancient Sandstone Temples',
      'Thar Desert Dunes & Optional Camel Ride',
      'Golden Sunset Over the Desert',
      'Traditional Folk Music & Dinner (Where Arranged)',
    ],
    notes: 'Carry a light warm layer for crisp February desert evenings.',
  },
  {
    id: 'E',
    code: 'Option E',
    title: 'Rural Rajasthan Experience',
    duration: 'Extended Excursion (Half Day)',
    idealFor: 'Public health & One Health scholars exploring community-nature harmony',
    stops: [
      'Bishnoi Village Guided Community Visit',
      'Salawas Dhurrie Weaving & Traditional Pottery',
      'Rural Desert Lifestyle & Heritage Insights',
      'Guda Bishnoi Lake Ecology & Wildlife Landscape',
    ],
    notes: 'Observe responsible tourism guidelines: zero litter, respect wildlife and resident consent.',
  },
];

export interface ConnectivityInfo {
  mode: string;
  hub: string;
  distance: string;
  details: string;
}

export const VENUE_CONNECTIVITY: ConnectivityInfo[] = [
  {
    mode: 'By Air',
    hub: 'Jodhpur Civil Airport (JDH)',
    distance: '6 – 9 km from city venues',
    details: 'Direct daily flights from New Delhi, Mumbai, Bengaluru, Hyderabad, Ahmedabad, Pune, and Jaipur.',
  },
  {
    mode: 'By Rail',
    hub: 'Jodhpur Junction (JU) & Bhagat Ki Kothi (BGKT)',
    distance: '4 – 7 km from conference zones',
    details: 'Connected via Vande Bharat Express, Mandore Express, Suryanagari Express, and pan-India trunk routes.',
  },
  {
    mode: 'By Road',
    hub: 'NH-62 & Regional Expressway Corridor',
    distance: 'Jaipur 335 km · Udaipur 250 km · Jaisalmer 280 km',
    details: 'Well-maintained state highways with luxury buses, taxis, auto-rickshaws, and planned conference shuttles.',
  },
];

export interface HotelProperty {
  name: string;
  area: string;
  distanceKm: string;
  estTime: string;
  image: string;
  mapsQuery: string;
}

export interface HotelOption {
  tier: string;
  hotels: HotelProperty[];
}

export const ACCOMMODATION_TIERS: HotelOption[] = [
  {
    tier: 'Heritage & Luxury Palaces',
    hotels: [
      {
        name: 'Umaid Bhawan Palace (Taj)',
        area: 'Cantonment / Circuit House Rd',
        distanceKm: '6.8 km',
        estTime: '~16 min',
        image: ASSETS.umaidBhawan,
        mapsQuery: 'Umaid+Bhawan+Palace+Jodhpur',
      },
      {
        name: 'Taj Hari Mahal',
        area: 'Residency Road, Ratanada',
        distanceKm: '3.8 km',
        estTime: '~10 min',
        image: '/assets/hotels/taj_hari_mahal.jpg',
        mapsQuery: 'Taj+Hari+Mahal+Jodhpur',
      },
      {
        name: 'Ajit Bhawan Palace',
        area: 'Circuit House Road',
        distanceKm: '6.2 km',
        estTime: '~15 min',
        image: '/assets/hotels/ajit_bhawan.jpg',
        mapsQuery: 'Ajit+Bhawan+Palace+Jodhpur',
      },
      {
        name: 'Raas Jodhpur',
        area: 'Tunwarji Ka Jhalra, Old City',
        distanceKm: '7.5 km',
        estTime: '~20 min',
        image: '/assets/hotels/raas_jodhpur.webp',
        mapsQuery: 'RAAS+Jodhpur+Rajasthan',
      },
      {
        name: 'Indana Palace',
        area: 'Benayakiya Road, Ratanada',
        distanceKm: '6.9 km',
        estTime: '~16 min',
        image: '/assets/hotels/indana_palace.jpg',
        mapsQuery: 'Indana+Palace+Jodhpur',
      },
      {
        name: 'Welcomhotel by ITC Hotels',
        area: 'Khasra 53, Uchiyarda',
        distanceKm: '9.5 km',
        estTime: '~20 min',
        image: '/assets/hotels/welcomhotel_itc.jpg',
        mapsQuery: 'Welcomhotel+by+ITC+Hotels+Jodhpur',
      },
      {
        name: 'Balsamand Lake Palace',
        area: 'Mandore Road',
        distanceKm: '12.5 km',
        estTime: '~28 min',
        image: '/assets/hotels/balsamand_palace.jpg',
        mapsQuery: 'Bal+Samand+Lake+Palace+Jodhpur',
      },
    ],
  },
  {
    tier: 'Premium Business Hotels',
    hotels: [
      {
        name: 'Radisson Jodhpur',
        area: 'Residency Road, Gaurav Path',
        distanceKm: '3.6 km',
        estTime: '~9 min',
        image: '/assets/hotels/radisson_jodhpur.jpg',
        mapsQuery: 'Radisson+Hotel+Jodhpur',
      },
      {
        name: 'Fairfield by Marriott',
        area: 'High Court Colony, Ratanada',
        distanceKm: '4.5 km',
        estTime: '~11 min',
        image: '/assets/hotels/fairfield_marriott.jpg',
        mapsQuery: 'Fairfield+by+Marriott+Jodhpur',
      },
      {
        name: 'Novotel Jodhpur ITI Circle',
        area: 'Shastri Nagar / ITI Circle',
        distanceKm: '4.2 km',
        estTime: '~10 min',
        image: '/assets/hotels/novotel_jodhpur.jpg',
        mapsQuery: 'Novotel+Jodhpur+ITI+Circle',
      },
      {
        name: 'Zone by The Park',
        area: 'Airport Road, Ratanada',
        distanceKm: '5.0 km',
        estTime: '~12 min',
        image: '/assets/hotels/zone_the_park.jpg',
        mapsQuery: 'Zone+by+The+Park+Jodhpur',
      },
      {
        name: 'The Fern Residency',
        area: 'Subhash Nagar, Airport Rd',
        distanceKm: '4.9 km',
        estTime: '~12 min',
        image: '/assets/hotels/fern_residency.jpg',
        mapsQuery: 'The+Fern+Residency+Jodhpur',
      },
      {
        name: 'Lords Inn Jodhpur',
        area: 'Panch Batti Circle, Ratanada',
        distanceKm: '4.6 km',
        estTime: '~11 min',
        image: '/assets/hotels/lords_inn.jpg',
        mapsQuery: 'Lords+Inn+Jodhpur',
      },
      {
        name: 'Park Plaza Jodhpur',
        area: 'Jhalamand House, Airport Rd',
        distanceKm: '5.2 km',
        estTime: '~13 min',
        image: '/assets/hotels/park_plaza.jpg',
        mapsQuery: 'Park+Plaza+Jodhpur',
      },
    ],
  },
  {
    tier: 'Mid-Range Comfort & Boutique Havelis',
    hotels: [
      {
        name: 'Marugarh Resort & Spa',
        area: 'Chopasni Road',
        distanceKm: '9.0 km',
        estTime: '~22 min',
        image: '/assets/hotels/marugarh_resort.jpg',
        mapsQuery: 'Marugarh+Resort+and+Spa+Jodhpur',
      },
      {
        name: 'Treehouse Rajbagh',
        area: 'Jhanwar Road, Pal',
        distanceKm: '6.5 km',
        estTime: '~15 min',
        image: '/assets/hotels/treehouse_rajbagh.jpg',
        mapsQuery: 'Treehouse+Rajbagh+Jodhpur',
      },
      {
        name: 'Hotel Shree Ram International',
        area: 'Residency Road',
        distanceKm: '3.4 km',
        estTime: '~9 min',
        image: '/assets/hotels/shree_ram_intl.jpg',
        mapsQuery: 'Hotel+Shree+Ram+International+Jodhpur',
      },
      {
        name: 'Chandra Inn',
        area: 'Panch Batti Circle, Airport Rd',
        distanceKm: '4.7 km',
        estTime: '~12 min',
        image: '/assets/hotels/chandra_inn.jpg',
        mapsQuery: 'Hotel+Chandra+Inn+Jodhpur',
      },
      {
        name: 'Pal Haveli',
        area: 'Gulab Sagar, Clock Tower',
        distanceKm: '7.2 km',
        estTime: '~19 min',
        image: '/assets/hotels/pal_haveli.jpg',
        mapsQuery: 'Pal+Haveli+Jodhpur',
      },
      {
        name: 'Ratan Vilas',
        area: 'Loco Shed Road, Ratanada',
        distanceKm: '4.3 km',
        estTime: '~11 min',
        image: '/assets/hotels/ratan_vilas.jpg',
        mapsQuery: 'Ratan+Vilas+Jodhpur',
      },
      {
        name: 'Hotel Kasturi Orchid',
        area: 'Sardarpura B Road',
        distanceKm: '5.8 km',
        estTime: '~14 min',
        image: '/assets/hotels/kasturi_orchid.jpg',
        mapsQuery: 'Hotel+Kasturi+Orchid+Jodhpur',
      },
    ],
  },
  {
    tier: 'Academic Guest Houses & Budget Stays',
    hotels: [
      {
        name: 'ICMR–NIHR / Institutional Guest House',
        area: 'New Pali Road Campus',
        distanceKm: '0.3 km',
        estTime: '~2 min',
        image: ASSETS.hostInstituteCampus,
        mapsQuery: 'ICMR+NIIRNCD+New+Pali+Road+Jodhpur',
      },
      {
        name: 'AIIMS Jodhpur Guest House',
        area: 'Basni Industrial Area',
        distanceKm: '2.8 km',
        estTime: '~8 min',
        image: '/assets/hotels/aiims_jodhpur.jpg',
        mapsQuery: 'AIIMS+Jodhpur+Guest+House',
      },
      {
        name: 'Dr. SNMC Resident / Guest Block',
        area: 'Residency Road',
        distanceKm: '3.5 km',
        estTime: '~9 min',
        image: '/assets/hotels/snmc_jodhpur.jpg',
        mapsQuery: 'Dr+SN+Medical+College+Jodhpur',
      },
      {
        name: 'RTDC Hotel Ghoomer',
        area: 'High Court Colony',
        distanceKm: '5.6 km',
        estTime: '~14 min',
        image: '/assets/hotels/rtdc_ghoomer.jpg',
        mapsQuery: 'RTDC+Hotel+Ghoomer+Jodhpur',
      },
      {
        name: 'Hotel Mapple Abhay',
        area: 'Paota Circle',
        distanceKm: '7.4 km',
        estTime: '~18 min',
        image: '/assets/hotels/mapple_abhay.jpg',
        mapsQuery: 'Mapple+Abhay+Jodhpur',
      },
      {
        name: 'Hotel Haveli Inn Pal',
        area: 'Makrana Mohalla',
        distanceKm: '7.3 km',
        estTime: '~19 min',
        image: '/assets/hotels/haveli_inn_pal.jpg',
        mapsQuery: 'Haveli+Inn+Pal+Jodhpur',
      },
    ],
  },
];

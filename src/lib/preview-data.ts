export type EventStatus =
  | "published"
  | "postponed"
  | "cancelled"
  | "completed";

export type PreviewEvent = {
  slug: string;
  title: string;
  artist: string;
  artistSlug: string;
  category: string;
  description: string;
  dateLabel: string;
  startTime: string;
  timezone: string;
  country: string;
  countrySlug: string;
  region: string;
  regionSlug: string;
  city: string;
  citySlug: string;
  venue: string;
  address: string;
  organizer: string;
  organizerSlug: string;
  priceLabel: string | null;
  ticketUrl: string | null;
  sourceUrl: string;
  status: EventStatus;
  featured: boolean;
  upcoming: boolean;
  posterTone: string;
  updatedLabel: string;
};

export type PreviewArtist = {
  slug: string;
  name: string;
  genre: string;
  country: string;
  bio: string;
  image?: string;
  imagePosition?: string;
  portrait?: string;
  portraitPosition?: string;
  photoCredit?: string;
  photoLicense?: string;
  photoSource?: string;
  popular?: boolean;
};

export type PreviewOrganizer = {
  slug: string;
  name: string;
  description: string;
  website: string;
};

export type PreviewArticle = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  dateLabel: string;
  author: string;
  image: string;
  imagePosition: string;
};

export const PREVIEW_NOTICE =
  "Design preview only. Sample content is temporary and will be replaced with published database records in a later phase.";

export const previewEvents: PreviewEvent[] = [
  {
    slug: "aurora-live-in-chicago",
    title: "Aurora Live in Chicago",
    artist: "Aurora Lane",
    artistSlug: "aurora-lane",
    category: "Concert",
    description:
      "A preview listing for an independently researched concert announcement in Chicago. ZelQ Entertainment is presenting publicly available event information and is not the organizer.",
    dateLabel: "Sat, 16 Jan 2027",
    startTime: "8:00 PM",
    timezone: "America/Chicago",
    country: "United States",
    countrySlug: "usa",
    region: "Illinois",
    regionSlug: "illinois",
    city: "Chicago",
    citySlug: "chicago",
    venue: "Lakefront Arena",
    address: "Chicago, Illinois, USA",
    organizer: "Northline Live",
    organizerSlug: "northline-live",
    priceLabel: "From $49.00",
    ticketUrl: "https://example.com/tickets/aurora-live-in-chicago",
    sourceUrl: "https://example.com/sources/aurora-live-in-chicago",
    status: "published",
    featured: true,
    upcoming: true,
    posterTone: "from-lime-300 via-emerald-700 to-black",
    updatedLabel: "20 Dec 2026",
  },
  {
    slug: "midnight-circuit-london",
    title: "Midnight Circuit Festival",
    artist: "Various Artists",
    artistSlug: "various-artists",
    category: "Festival",
    description:
      "A preview festival listing used to demonstrate editorial event discovery. Ticket purchase would redirect to an external provider.",
    dateLabel: "Fri, 12 Mar 2027",
    startTime: "4:00 PM",
    timezone: "Europe/London",
    country: "United Kingdom",
    countrySlug: "uk",
    region: "England",
    regionSlug: "england",
    city: "London",
    citySlug: "london",
    venue: "Riverlight Grounds",
    address: "London, United Kingdom",
    organizer: "Circuit House",
    organizerSlug: "circuit-house",
    priceLabel: "From £65.00",
    ticketUrl: "https://example.com/tickets/midnight-circuit-london",
    sourceUrl: "https://example.com/sources/midnight-circuit-london",
    status: "published",
    featured: true,
    upcoming: true,
    posterTone: "from-fuchsia-400 via-violet-800 to-black",
    updatedLabel: "18 Dec 2026",
  },
  {
    slug: "nova-rae-dubai",
    title: "Nova Rae: Desert Session",
    artist: "Nova Rae",
    artistSlug: "nova-rae",
    category: "Live Performance",
    description:
      "Preview listing for a live performance in Dubai. Prices appear only when verified.",
    dateLabel: "Thu, 8 Apr 2027",
    startTime: "9:00 PM",
    timezone: "Asia/Dubai",
    country: "United Arab Emirates",
    countrySlug: "uae",
    region: "Dubai",
    regionSlug: "dubai",
    city: "Dubai",
    citySlug: "dubai",
    venue: "Harbour Hall",
    address: "Dubai, United Arab Emirates",
    organizer: "Gulf Stage Co.",
    organizerSlug: "gulf-stage-co",
    priceLabel: null,
    ticketUrl: "https://example.com/tickets/nova-rae-dubai",
    sourceUrl: "https://example.com/sources/nova-rae-dubai",
    status: "published",
    featured: true,
    upcoming: true,
    posterTone: "from-amber-300 via-orange-800 to-black",
    updatedLabel: "19 Dec 2026",
  },
  {
    slug: "kaito-waves-tokyo",
    title: "Kaito Waves Live in Tokyo",
    artist: "Kaito Waves",
    artistSlug: "kaito-waves",
    category: "Concert",
    description:
      "Preview concert listing for Tokyo with local timezone labeling.",
    dateLabel: "Sun, 23 May 2027",
    startTime: "7:00 PM",
    timezone: "Asia/Tokyo",
    country: "Japan",
    countrySlug: "japan",
    region: "Tokyo",
    regionSlug: "tokyo",
    city: "Tokyo",
    citySlug: "tokyo",
    venue: "Shibuya Forum",
    address: "Tokyo, Japan",
    organizer: "Eastline Presents",
    organizerSlug: "eastline-presents",
    priceLabel: "From ¥8,800",
    ticketUrl: "https://example.com/tickets/kaito-waves-tokyo",
    sourceUrl: "https://example.com/sources/kaito-waves-tokyo",
    status: "published",
    featured: false,
    upcoming: true,
    posterTone: "from-sky-300 via-blue-900 to-black",
    updatedLabel: "17 Dec 2026",
  },
  {
    slug: "lumen-night-new-york",
    title: "Lumen Night Meet & Greet",
    artist: "Lumen",
    artistSlug: "lumen",
    category: "Meet & Greet",
    description:
      "Preview listing showing a postponed event notice. The page remains accessible.",
    dateLabel: "Fri, 19 Feb 2027",
    startTime: "6:00 PM",
    timezone: "America/New_York",
    country: "United States",
    countrySlug: "usa",
    region: "New York",
    regionSlug: "new-york",
    city: "New York",
    citySlug: "new-york",
    venue: "West Hall",
    address: "New York, USA",
    organizer: "Northline Live",
    organizerSlug: "northline-live",
    priceLabel: "From $75.00",
    ticketUrl: "https://example.com/tickets/lumen-night-new-york",
    sourceUrl: "https://example.com/sources/lumen-night-new-york",
    status: "postponed",
    featured: false,
    upcoming: true,
    posterTone: "from-teal-200 via-cyan-900 to-black",
    updatedLabel: "21 Dec 2026",
  },
  {
    slug: "solstice-stage-chicago-2026",
    title: "Solstice Stage Chicago",
    artist: "Aurora Lane",
    artistSlug: "aurora-lane",
    category: "Concert",
    description: "Preview past-event listing used for archive layouts.",
    dateLabel: "Sat, 12 Sep 2026",
    startTime: "8:00 PM",
    timezone: "America/Chicago",
    country: "United States",
    countrySlug: "usa",
    region: "Illinois",
    regionSlug: "illinois",
    city: "Chicago",
    citySlug: "chicago",
    venue: "Lakefront Arena",
    address: "Chicago, Illinois, USA",
    organizer: "Northline Live",
    organizerSlug: "northline-live",
    priceLabel: null,
    ticketUrl: null,
    sourceUrl: "https://example.com/sources/solstice-stage-chicago-2026",
    status: "completed",
    featured: false,
    upcoming: false,
    posterTone: "from-zinc-300 via-zinc-700 to-black",
    updatedLabel: "13 Sep 2026",
  },
];

export const previewArtists: PreviewArtist[] = [
  {
    slug: "jubin-nautiyal",
    name: "Jubin Nautiyal",
    genre: "Playback / Pop",
    country: "India",
    bio: "Preview artist profile for the ZelQ Entertainment design layout. This listing does not imply a partnership.",
    image: "/preview/artists/jubin-nautiyal-portrait.jpg",
    imagePosition: "object-[center_18%]",
    portrait: "/preview/artists/jubin-nautiyal-portrait.jpg",
    portraitPosition: "object-[center_18%]",
    popular: true,
  },
  {
    slug: "atif-aslam",
    name: "Atif Aslam",
    genre: "Pop / Playback",
    country: "Pakistan",
    bio: "Preview artist profile for the ZelQ Entertainment design layout. This listing does not imply a partnership.",
    image: "/preview/artists/atif-aslam-portrait.jpg",
    imagePosition: "object-[center_16%]",
    portrait: "/preview/artists/atif-aslam-portrait.jpg",
    portraitPosition: "object-[center_18%]",
    popular: true,
  },
  {
    slug: "arijit-singh",
    name: "Arijit Singh",
    genre: "Playback",
    country: "India",
    bio: "Preview artist profile for the ZelQ Entertainment design layout. This listing does not imply a partnership.",
    image: "/preview/artists/arijit-singh-portrait.jpg",
    imagePosition: "object-[center_12%]",
    portrait: "/preview/artists/arijit-singh-portrait.jpg",
    portraitPosition: "object-[center_12%]",
    popular: true,
  },
  {
    slug: "imran-khan",
    name: "Imran Khan",
    genre: "Punjabi Pop",
    country: "Pakistan",
    bio: "Preview artist profile for the ZelQ Entertainment design layout. This listing does not imply a partnership.",
    image: "/preview/artists/imran-khan-portrait.jpg",
    imagePosition: "object-[center_22%]",
    portrait: "/preview/artists/imran-khan-portrait.jpg",
    portraitPosition: "object-[center_22%]",
    popular: true,
  },
];

export const previewOrganizers: PreviewOrganizer[] = [
  {
    slug: "northline-live",
    name: "Northline Live",
    description:
      "Preview organizer profile. ZelQ Entertainment does not imply a partnership unless an agreement exists.",
    website: "https://example.com/northline-live",
  },
  {
    slug: "circuit-house",
    name: "Circuit House",
    description:
      "Preview organizer profile used for directory and event association layouts.",
    website: "https://example.com/circuit-house",
  },
  {
    slug: "gulf-stage-co",
    name: "Gulf Stage Co.",
    description:
      "Preview organizer profile used for directory and event association layouts.",
    website: "https://example.com/gulf-stage-co",
  },
];

export const previewArticles: PreviewArticle[] = [
  {
    slug: "chicago-winter-concert-watch",
    title: "Chicago winter concert watch",
    category: "Concert announcements",
    excerpt:
      "Chicago venues are lining up winter concert dates. ZelQ is tracking the publicly announced shows, halls, and start times.",
    content:
      "This is temporary preview copy for the ZelQ Entertainment news layout. Published articles will come from the database in a later phase.",
    dateLabel: "18 Dec 2026",
    author: "ZelQ Editorial",
    image: "/preview/hero-concert.jpg",
    imagePosition: "object-center",
  },
  {
    slug: "festival-season-briefing",
    title: "Festival season briefing",
    category: "Festival announcements",
    excerpt:
      "Festival season updates are coming in from London and other cities. This briefing collects the publicly listed dates and lineup notes.",
    content:
      "This is temporary preview copy for the ZelQ Entertainment news layout. Published articles will come from the database in a later phase.",
    dateLabel: "14 Dec 2026",
    author: "ZelQ Editorial",
    image: "/preview/hero-festival.jpg",
    imagePosition: "object-center",
  },
  {
    slug: "how-zelq-lists-events",
    title: "How ZelQ Entertainment lists events",
    category: "Industry news",
    excerpt:
      "ZelQ researches publicly announced events and does not automatically organize them.",
    content:
      "ZelQ Entertainment is an independent discovery and promotional media platform. Listings do not imply official partnership unless an agreement exists.",
    dateLabel: "10 Dec 2026",
    author: "ZelQ Editorial",
    image: "/preview/hero-live.jpg",
    imagePosition: "object-[center_35%]",
  },
];

export const previewCategories = [
  "Concert",
  "Festival",
  "Comedy",
  "Meet & Greet",
  "Live Performance",
  "Cultural",
];

export const previewCountries = [
  { name: "United States", slug: "usa", cities: "Chicago, New York" },
  { name: "United Kingdom", slug: "uk", cities: "London" },
  { name: "United Arab Emirates", slug: "uae", cities: "Dubai" },
  { name: "Japan", slug: "japan", cities: "Tokyo" },
];

export function getPreviewEvent(slug: string) {
  return previewEvents.find((event) => event.slug === slug);
}

export function getPreviewArtist(slug: string) {
  return previewArtists.find((artist) => artist.slug === slug);
}

const POPULAR_ARTIST_ORDER = [
  "atif-aslam",
  "jubin-nautiyal",
  "arijit-singh",
  "imran-khan",
] as const;

export function getPopularArtists() {
  return POPULAR_ARTIST_ORDER.map((slug) => getPreviewArtist(slug)).filter(
    (artist): artist is PreviewArtist => Boolean(artist),
  );
}

export function getPreviewOrganizer(slug: string) {
  return previewOrganizers.find((organizer) => organizer.slug === slug);
}

export function getPreviewArticle(slug: string) {
  return previewArticles.find((article) => article.slug === slug);
}

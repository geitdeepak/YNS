import { SERVICE_SLUGS } from './services';

// Site content, taken from the firm's current website (yandslegal.com) where it exists.
// Bracketed values are placeholders the firm still has to supply.

export const FIRM = {
  about: 'At Y&S Legal, we are committed to delivering high-quality legal services across Intellectual Property Rights, corporate law, civil litigation and criminal matters. Led by experienced attorneys with 15+ years of practice, we serve individuals, start-ups and businesses across India.',
  values: [
    ['Integrity', 'Honest advice and transparent dealings on every matter.'],
    ['Expertise', 'Deep experience in IP, techno-legal and corporate work.'],
    ['Client-Centric Service', 'Solutions tailored to each client’s goals.'],
    ['Professionalism', 'We follow the professional standards that govern advocates in India.'],
  ],
  stats: [['15+', 'Years of experience'], ['1000+', 'Patents filed'], ['500+', 'Happy clients'], ['Pan-India', 'Clients served']],
  social: [
    ['Facebook', 'f', 'https://www.facebook.com/profile.php?id=61555399986590'],
    ['X', 'X', 'https://twitter.com/yandslegal'],
    ['LinkedIn', 'in', 'https://www.linkedin.com/company/y-s-legal/'],
  ],
};

export const PRACTICE_AREAS = [
  {
    id: 'ip', icon: 'bulb', num: '01 / Global IPR', title: 'Intellectual Property', intro: 'Protect the ideas, brands, inventions and designs your business depends on — in India and abroad.',
    services: ['Trademark registration', 'Patent filing', 'International patent filing (PCT)', 'Design registration', 'Copyright registration', 'Plant variety protection', 'Trade secrets'],
  },
  {
    id: 'corp', icon: 'building', num: '02 / Corporate', title: 'Corporate Registration & Certification', intro: 'Start your business in the right structure and get the certifications it needs.',
    services: ['Sole Proprietorship', 'One Person Company (OPC)', 'Partnership Firm', 'Limited Liability Partnership (LLP)', 'Private Limited Company', 'Public Limited Company',
      'Section 8 Company', 'ISO Certification', 'Hallmark Certification', 'FSSAI Certification', 'ISI Certification', 'MSME Registration'],
  },
  {
    id: 'biz', icon: 'briefcase', num: '03 / Business', title: 'Business & Commercial', intro: 'Contracts, licences and compliance for businesses that are growing.',
    services: ['Commercial contracts and business licensing', 'E-commerce solutions', 'Competition law & policy', 'Real estate'],
  },
  {
    id: 'lit', icon: 'scale', num: '04 / Disputes', title: 'Litigation & Disputes', intro: 'Represented with care in civil, criminal, consumer and family matters.',
    services: ['Civil litigation', 'Criminal matters', 'Consumer matters', 'Family matters and property disputes', 'Alternative dispute resolution'],
  },
];

// Services that have their own detail page (see data/services.js); the rest open the contact form.
export const SERVICE_PAGES = Object.fromEntries(Object.entries(SERVICE_SLUGS).map(([name, slug]) => [name, `/practice-areas/${slug}`]));

export const HOME_PRACTICE_CARDS = [
  { n: '02', icon: 'bulb', t: 'Patents', d: 'Search, drafting, filing and prosecution in India, plus PCT international filing.', to: '/practice-areas/patent' },
  { n: '03', icon: 'sparkle', t: 'Design & copyright', d: 'Protect product designs, software and creative work.', to: '/practice-areas/copyright-registration' },
  { n: '04', icon: 'building', t: 'Company registration', d: 'Proprietorship, OPC, LLP, private and public limited, Section 8.', to: '/practice-areas/company-registration' },
  { n: '05', icon: 'award', t: 'Certifications', d: 'ISO, FSSAI, ISI, Hallmark and MSME registration.', to: '/practice-areas/certifications' },
  { n: '06', icon: 'sign', t: 'Contracts & e-commerce', d: 'Commercial contracts, business licensing and e-commerce compliance.', to: '/practice-areas/contracts' },
  { n: '07', icon: 'gavel', t: 'Disputes', d: 'Civil, criminal, consumer, family and property matters.', to: '/practice-areas/disputes' },
];

// Service options used in forms, chatbot and admin.
export const SERVICE_OPTIONS = ['Trademark', 'Patent', 'Copyright / Design', 'Company / Corporate', 'Certification (ISO / FSSAI / MSME)', 'Contracts', 'E-commerce',
  'Litigation / dispute', 'Family / property dispute', 'Property / RERA', 'Something else'];

// Client testimonials, from the firm's current website (yandslegal.com).
export const TESTIMONIALS = [
  { name: 'Subham Sharma', topic: 'Patent registration & trademark protection',
    quote: 'It was a great experience working with Y&S Legal. They took the time to understand our unique needs and provided clear, actionable advice on patent registration…' },
  { name: 'Neha Kaushik', topic: 'Dispute resolution',
    quote: 'I am incredibly grateful to Y&S Legal for their professionalism and dedication. The team kept me informed at every stage and explained everything in simple terms…' },
];

export const TEAM = [
  {
    name: 'Advocate Mohammad Yunus', role: 'Advocate · Intellectual Property & Techno-Legal',
    bio: 'A seasoned lawyer with 15+ years of experience, specialising in intellectual property and techno-legal services.',
    photo: 'https://www.yandslegal.com/wp-content/uploads/2026/01/Jan-21-2026-05_19_14-PM.png',
  },
  {
    name: 'Ms. Shabnam Perween', role: 'Advocate · Commercial, Real Estate & Consumer',
    bio: 'An accomplished legal professional skilled in commercial law, real estate and consumer matters.',
  },
];

export const PUB_TYPES = ['Article', 'Newsletter', 'News', 'IP Alert'];
export const PUB_TOPICS = ['Trademarks', 'Patents', 'Corporate', 'Litigation'];

export const LANGUAGES = [
  { code: 'en', label: 'English', full: true },
  { code: 'hi', label: 'हिन्दी (Hindi)', full: true },
  // Indian languages
  { code: 'bn', label: 'বাংলা (Bengali)', group: 'in' },
  { code: 'ta', label: 'தமிழ் (Tamil)', group: 'in' },
  { code: 'te', label: 'తెలుగు (Telugu)', group: 'in' },
  { code: 'mr', label: 'मराठी (Marathi)', group: 'in' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)', group: 'in' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)', group: 'in' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', group: 'in' },
  { code: 'ml', label: 'മലയാളം (Malayalam)', group: 'in' },
  { code: 'ur', label: 'اردو (Urdu)', group: 'in' },
  // International
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'zh-CN', label: '中文 (Chinese)' },
  { code: 'ko', label: '한국어 (Korean)' },
  { code: 'it', label: 'Italiano (Italian)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ru', label: 'Русский (Russian)' },
  { code: 'pt', label: 'Português (Portuguese)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'nl', label: 'Nederlands (Dutch)' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'vi', label: 'Tiếng Việt (Vietnamese)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
];

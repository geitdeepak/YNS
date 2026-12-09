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
    id: 'ip', num: '01 / Global IPR', title: 'Intellectual Property', intro: 'Protect the ideas, brands, inventions and designs your business depends on — in India and abroad.',
    services: ['Trademark registration', 'Patent filing', 'International patent filing (PCT)', 'Design registration', 'Copyright registration', 'Plant variety protection', 'Trade secrets'],
  },
  {
    id: 'corp', num: '02 / Corporate', title: 'Corporate Registration & Certification', intro: 'Start your business in the right structure and get the certifications it needs.',
    services: ['Sole Proprietorship', 'One Person Company (OPC)', 'Partnership Firm', 'Limited Liability Partnership (LLP)', 'Private Limited Company', 'Public Limited Company',
      'Section 8 Company', 'ISO Certification', 'Hallmark Certification', 'FSSAI Certification', 'ISI Certification', 'MSME Registration'],
  },
  {
    id: 'biz', num: '03 / Business', title: 'Business & Commercial', intro: 'Contracts, licences and compliance for businesses that are growing.',
    services: ['Commercial contracts and business licensing', 'E-commerce solutions', 'Competition law & policy', 'Real estate'],
  },
  {
    id: 'lit', num: '04 / Disputes', title: 'Litigation & Disputes', intro: 'Represented with care in civil, criminal, consumer and family matters.',
    services: ['Civil litigation', 'Criminal matters', 'Consumer matters', 'Family matters and property disputes', 'Alternative dispute resolution'],
  },
];

// Services that have their own detail page.
export const SERVICE_PAGES = { 'Trademark registration': '/practice-areas/trademark-registration' };

export const HOME_PRACTICE_CARDS = [
  { n: '02', t: 'Patents', d: 'Search, drafting, filing and prosecution in India, plus PCT international filing.' },
  { n: '03', t: 'Design & copyright', d: 'Protect product designs, software and creative work.' },
  { n: '04', t: 'Company registration', d: 'Proprietorship, OPC, LLP, private and public limited, Section 8.' },
  { n: '05', t: 'Certifications', d: 'ISO, FSSAI, ISI, Hallmark and MSME registration.' },
  { n: '06', t: 'Contracts & e-commerce', d: 'Commercial contracts, business licensing and e-commerce compliance.' },
  { n: '07', t: 'Disputes', d: 'Civil, criminal, consumer, family and property matters.' },
];

// Service options used in forms, chatbot and admin.
export const SERVICE_OPTIONS = ['Trademark', 'Patent', 'Copyright / Design', 'Company / Corporate', 'Certification (ISO / FSSAI / MSME)', 'Contracts', 'E-commerce',
  'Litigation / dispute', 'Family / property dispute', 'Property / RERA', 'Something else'];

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
  { code: 'zh-CN', label: '中文 (Chinese)' },
  { code: 'ko', label: '한국어 (Korean)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'it', label: 'Italiano (Italian)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ru', label: 'Русский (Russian)' },
  { code: 'pt', label: 'Português (Portuguese)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'nl', label: 'Nederlands (Dutch)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
];

import { SERVICE_SLUGS } from './services.js';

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

// Home page FAQ (also published as FAQPage structured data). Written for the redesign — the firm should confirm.
export const HOME_FAQ = [
  ['Is the first call really free?', 'Yes. The first 15-minute call with an advocate is free and without obligation. We listen, explain your options and tell you what the work would cost before you decide.'],
  ['Do you work with clients outside India, including the US?', 'Yes. Trademark, patent, company and contract work in India is done for clients in the US and other countries by email and video call. Our office is in Delhi NCR.'],
  ['Can I get advice in Hindi?', 'Yes. Our lawyers advise in English and हिन्दी, and the website can be read in many languages.'],
  ['How fast will someone reply?', 'A lawyer replies within one working day. For urgent matters, call or WhatsApp us directly.'],
  ['Is what I share kept confidential?', 'Yes. Everything you tell us is treated as confidential under the professional rules that bind advocates in India.'],
];

// "For US & international clients" landing page. General information written for the redesign — the firm should confirm.
export const INTL_SERVICES = [
  { icon: 'shield', t: 'Trademark registration in India', d: 'A US registration does not protect your brand in India. We search, file directly in India or through the Madrid Protocol, answer examination reports and handle oppositions.', to: '/practice-areas/trademark-registration' },
  { icon: 'bulb', t: 'Patent filing & PCT national phase in India', d: 'Enter the Indian national phase of your PCT application, or file a direct Indian application. We prepare filings, respond to examination and track every deadline.', to: '/practice-areas/patent' },
  { icon: 'building', t: 'Setting up your business in India', d: 'Wholly owned subsidiary, LLP or other structures — we explain the options, incorporate the entity and keep it compliant.', to: '/practice-areas/company-registration' },
  { icon: 'sign', t: 'Contracts with Indian partners', d: 'Manufacturing, distribution, supplier, NDA and licensing agreements that work under Indian law and protect your IP.', to: '/practice-areas/contracts' },
  { icon: 'sparkle', t: 'Copyright & design protection', d: 'Register software, creative works and product designs in India before copies appear in the market.', to: '/practice-areas/copyright-registration' },
  { icon: 'gavel', t: 'Enforcement & disputes in India', d: 'Act against counterfeits, infringers and defaulting partners — from legal notices to proceedings in Indian courts.', to: '/practice-areas/disputes' },
];

export const INTL_FAQ = [
  ['Is my US trademark valid in India?', 'No. Trademark rights are territorial, so a US registration does not protect your brand in India. You need an Indian registration, filed directly in India or by designating India through the Madrid Protocol.'],
  ['What is the deadline for PCT national phase entry in India?', 'India allows national phase entry within 31 months from the priority date of the international application. Plan ahead — the deadline is strict.'],
  ['Do I need to travel to India?', 'Usually not. Most trademark, patent and company filings can be completed with documents signed and sent from the US. We tell you early if any document must be notarised or apostilled.'],
  ['Can a US company own 100% of an Indian company?', 'In most sectors, yes, under India’s automatic route for foreign direct investment. Some sectors have limits or need government approval, so we check your sector first. Indian law also requires at least one resident director.'],
  ['How do we work together across time zones?', 'By email, video call and WhatsApp. We agree the scope and fees in writing before we start and send updates at every stage.'],
];

// About and Contact page FAQs (also published as FAQPage structured data). Written for the redesign — the firm should confirm.
export const ABOUT_FAQ = [
  ['Who leads Y&S Legal?', 'The firm is led by Advocate Mohammad Yunus, who has 15+ years of experience in intellectual property and techno-legal work, with Ms. Shabnam Perween advising on commercial law, real estate and consumer matters.'],
  ['What kind of work does the firm do?', 'Intellectual property (trademarks, patents, designs, copyright and plant varieties), company registration and certifications, commercial contracts and e-commerce, real estate, and litigation including civil, criminal, consumer and family matters.'],
  ['Where is the firm based?', 'Our office is in Delhi NCR, at Prateek Grand City, Siddharth Vihar, Ghaziabad. We work with clients across India and abroad, including in the US.'],
  ['Who are your clients?', 'Individuals, start-ups and established businesses — from founders registering their first trademark to companies filing patents and setting up in India.'],
  ['Which professional rules does the firm follow?', 'As advocates, we follow the rules of the Bar Council of India, and our IP work is carried out before the Intellectual Property Office, Government of India.'],
];

export const CONTACT_FAQ = [
  ['What happens after I send a query?', 'A lawyer reads it and replies within one working day with a clear next step. There is no obligation to go ahead.'],
  ['How does the free call work?', 'Pick “Book a free call” in the form. An advocate calls you for up to 15 minutes to understand the matter and explain your options.'],
  ['What should I keep ready?', 'Any documents you already have — for example your logo or brand name, an earlier application, a notice you received or the agreement in question. A short summary of what happened and the key dates helps too.'],
  ['Can I contact you on WhatsApp?', 'Yes. Use the WhatsApp button on this page to message us directly. Please do not send confidential documents until a lawyer has replied.'],
  ['How are fees decided?', 'Fees depend on the work involved. We explain the cost before any work starts, so you can decide with no surprises.'],
  ['Can I visit the office?', 'Yes. Please call or message first so a lawyer is available to meet you.'],
];

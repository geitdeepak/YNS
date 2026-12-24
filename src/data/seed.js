// Demo data loaded on first run (and by "Reset demo data" in Admin → Settings).
import { TEAM } from './content.js';
import { DEFAULT_ROLES, DEFAULT_USERS } from '../lib/access.js';

const now = Date.now();
const day = 86400000;
const iso = (offsetDays) => new Date(now - offsetDays * day).toISOString();
const ymd = (offsetDays) => new Date(now - offsetDays * day).toISOString().slice(0, 10);

export const SEED = {
  users: DEFAULT_USERS,
  roles: DEFAULT_ROLES,
  settings: {
    firmName: 'Y&S Legal',
    phone: '+91 11 4513 2135',
    whatsapp: '919582789928',
    waMessage: 'Hello, I would like to contact Y&S Legal.',
    team: TEAM,
    disclaimerEnabled: true,
    email: 'info@yandslegal.com',
    address: '603, Tower C6, Prateek Grand City, Siddharth Vihar, Ghaziabad, Uttar Pradesh 201009, Delhi NCR',
    hours: 'Mon–Sat, 10:00–19:00 IST',
    leadAlertTo: '[admin]',
    alertEmail: true,
    alertWhatsapp: true,
    chatGreeting: 'Hi! Tell me what’s going on and I’ll point you to the right lawyer.',
    chatGreetingHi: 'नमस्ते! बताइए क्या हुआ है, मैं आपको सही वकील तक पहुँचाऊँगा।',
    chatEnabled: true,
    enquiryPopup: true,
    enquiryPopupDelay: 4,
    lawyers: ['Adv. Mohammad Yunus', 'Ms. Shabnam Perween'],
  },
  leads: [
    { n: 'Sample lead 1', p: '+91 98XXX XXX01', e: 'sample.lead1@example.com', s: 'Trademark', src: 'Chatbot', at: iso(0.1), st: 'New', m: 'Someone is using my brand name online. My mark is registered.' },
    { n: 'Sample lead 2', p: '+91 98XXX XXX02', e: '', s: 'Patent', src: 'Website form', at: iso(0.2), st: 'New', m: 'I have a new device design and want to know if I can patent it.' },
    { n: 'Sample lead 3', p: '+91 98XXX XXX03', e: 'sample.lead3@example.com', s: 'Company / Corporate', src: 'WhatsApp', at: iso(1), st: 'Contacted', m: 'Want to register a private limited company.', followUp: ymd(0) },
    { n: 'Sample lead 4', p: '+91 98XXX XXX04', e: 'sample.lead4@example.com', s: 'Copyright / Design', src: 'Website form', at: iso(1.2), st: 'Contacted', m: 'Need copyright registration for software.' },
    { n: 'Sample lead 5', p: '+91 98XXX XXX05', e: '', s: 'Trademark', src: 'Chatbot', at: iso(4), st: 'Converted', m: 'Register the name of my bakery.' },
    { n: 'Sample lead 6', p: '+91 98XXX XXX06', e: '', s: 'Property / RERA', src: 'Website form', at: iso(9), st: 'Closed', m: 'Builder has delayed possession of my flat.' },
    { n: 'Sample lead 7', p: '+91 98XXX XXX07', e: 'sample.lead7@example.com', s: 'Contracts', src: 'Newsletter', at: iso(12), st: 'Contacted', m: 'Need a vendor agreement reviewed.', followUp: ymd(2) },
  ].map((l, i) => ({ id: `lead-${i + 1}`, assignee: i % 2 ? 'Ms. Shabnam Perween' : 'Adv. Mohammad Yunus', note: '', ...l })),
  // Careers: openings shown on /careers (manage them in Admin → Careers) and applications received.
  jobs: [
    {
      id: 'job-1', title: 'Associate Advocate — Intellectual Property', type: 'Full time', workMode: 'On-site', location: 'Ghaziabad / Delhi NCR',
      experience: '1–3 years', openings: 1, status: 'Open', closesOn: '', createdAt: iso(10), updatedAt: iso(10),
      summary: 'Handle trademark and patent prosecution for start-ups and companies, from search to registration.',
      description: 'You will work directly with our senior advocates on trademark, copyright and patent matters for Indian and international clients. Expect real files from the first week and clear feedback on your drafting.',
      responsibilities: 'Run trademark searches and advise on registrability\nDraft and file trademark, copyright and design applications\nReply to examination reports and objections\nAttend hearings before the Trade Marks Registry\nKeep clients updated in plain language',
      requirements: 'LL.B. and enrolment with a State Bar Council\n1–3 years in IP practice\nClear written English; Hindi is a plus\nComfortable with IP India e-filing',
    },
    {
      id: 'job-2', title: 'Legal Intern', type: 'Internship', workMode: 'Hybrid', location: 'Ghaziabad / Delhi NCR',
      experience: 'Law student', openings: 3, status: 'Open', closesOn: '', createdAt: iso(20), updatedAt: iso(20),
      summary: 'One- to three-month internship for law students in their 3rd year and above.',
      description: 'Interns research, draft and sit in on client calls across IP, corporate and dispute matters. You will get a certificate and a reference for good work.',
      responsibilities: 'Legal research and case-law notes\nFirst drafts of notices, agreements and applications\nHelp prepare filings and court documents',
      requirements: 'Law student in 3rd year (5-year course) or 2nd year (3-year course) and above\nAvailable for at least one month\nCareful, curious and on time',
    },
    {
      id: 'job-3', title: 'Office & Client Coordinator', type: 'Full time', workMode: 'On-site', location: 'Ghaziabad',
      experience: '1–3 years', openings: 1, status: 'Open', closesOn: '', createdAt: iso(30), updatedAt: iso(30),
      summary: 'Be the first point of contact for clients and keep filings and deadlines on track.',
      description: 'You will answer enquiries, book consultations, track government fees and deadlines, and keep client files organised.',
      responsibilities: 'Answer calls, WhatsApp and email enquiries\nBook consultations and send reminders\nTrack filing deadlines and fee payments\nKeep client records up to date',
      requirements: 'Graduate in any subject\nGood spoken English and Hindi\nComfortable with email, spreadsheets and WhatsApp Business',
    },
  ],
  applications: [
    { id: 'app-1', jobId: 'job-2', jobTitle: 'Legal Intern', name: 'Sample applicant 1', email: 'applicant1@example.com', phone: '+91 98XXX XXX11', city: 'Noida', experience: 'Law student', note: 'Fourth-year B.A. LL.B. student, interested in IP. Available for two months from January.', cvLink: 'https://example.com/sample-cv-1', cvFile: null, status: 'New', at: iso(0.3), notes: '', history: [] },
    { id: 'app-2', jobId: 'job-1', jobTitle: 'Associate Advocate — Intellectual Property', name: 'Sample applicant 2', email: 'applicant2@example.com', phone: '+91 98XXX XXX12', city: 'Delhi', experience: '1–3 years', note: 'Two years of trademark prosecution at a boutique IP firm.', cvLink: 'https://example.com/sample-cv-2', cvFile: null, status: 'Shortlisted', at: iso(3), notes: '', history: [{ at: iso(2), text: 'Status: New → Shortlisted' }] },
  ],
  publications: [
    {
      type: 'Article',
      title: 'Patents in India: what can and cannot be patented',
      status: 'Published',
      date: iso(3),
      topics: ['Patents'],
      summary: 'Novelty, inventive step and industrial application — and the exclusions under Sections 3 and 4 of the Patents Act, 1970.',
      body: '<p>A patent gives the inventor an exclusive right for up to 20 years from the date of filing. To qualify in India, an invention must be <b>new</b>, involve an <b>inventive step</b> (it should not be obvious to a person skilled in the field) and be <b>capable of industrial application</b>.</p>'
        + '<h2>What is excluded</h2><p>Sections 3 and 4 of the Patents Act, 1970 list subject matter that cannot be patented, even if it is new. Common examples:</p>'
        + '<ul><li>Discoveries of scientific principles and abstract theories</li><li>Computer programs per se, mathematical methods and business methods</li><li>Methods of medical, surgical or therapeutic treatment</li><li>Methods of agriculture or horticulture</li><li>Mere new forms of known substances without enhanced efficacy</li><li>Traditional knowledge, and inventions relating to atomic energy</li></ul>'
        + '<h2>Before you file</h2><p>Keep the invention confidential until an application is on file — public disclosure can destroy novelty. A prior-art search and a patentability assessment before filing help avoid objections later, and a provisional application can secure an early filing date while the invention is still being developed.</p>',
    },
    {
      type: 'Article',
      title: 'Trademark registration in five steps',
      status: 'Published',
      date: iso(8),
      topics: ['Trademarks'],
      summary: 'From the availability search to the registration certificate — how a trademark application moves through the Indian Trade Marks Registry.',
      body: '<p>A registered trademark gives you the exclusive right to use your brand for the goods or services it covers, and the standing to act against look-alikes. Here is how the process works in India.</p>'
        + '<ol><li><b>Search.</b> Check the Trade Marks Registry for identical or similar marks in your class before you invest in a brand.</li>'
        + '<li><b>Filing.</b> File the application in the correct class (or classes), with the applicant details, a representation of the mark and the date of first use.</li>'
        + '<li><b>Examination.</b> The Registry examines the application and may raise objections in an examination report, which must be answered in time.</li>'
        + '<li><b>Publication.</b> Once accepted, the mark is advertised in the Trade Marks Journal, and third parties can file an opposition.</li>'
        + '<li><b>Registration.</b> If there is no opposition, or it is decided in your favour, the mark is registered and a certificate is issued.</li></ol>'
        + '<p>A registration is valid for ten years and can be renewed indefinitely for further ten-year periods. You can use the ™ symbol once you have applied; the ® symbol only after registration.</p>',
    },
    {
      type: 'News',
      title: 'Private Limited or LLP: which one fits your start-up?',
      author: 'Ms. Shabnam Perween',
      status: 'Published',
      date: iso(26),
      topics: ['Corporate'],
      summary: 'Both give founders limited liability. The right choice depends on fundraising plans, compliance appetite and how profits will be taken out.',
      body: '<p>Founders in India usually choose between a Private Limited Company and a Limited Liability Partnership (LLP). Both are separate legal entities that protect the personal assets of their owners.</p>'
        + '<h2>Choose a Private Limited Company if</h2><ul><li>You plan to raise equity from angel investors or venture capital funds</li><li>You want to issue ESOPs to employees</li><li>You expect to scale quickly and want a structure investors know well</li></ul>'
        + '<h2>Choose an LLP if</h2><ul><li>You are building a professional or services business funded by the partners</li><li>You want lighter compliance and lower running costs</li><li>You do not expect to bring in outside equity investors soon</li></ul>'
        + '<p>A company can later be converted, but conversion takes time and cost. It is worth deciding with your three-year plan in mind.</p>',
    },
    {
      // Migrated from yandslegal.com/alternative-dispute-resolution-vs-litigation/ — paste the full text in the admin editor.
      type: 'Article',
      title: 'From Legal Chaos to Brand Clarity: The Importance of Early Trademark Action',
      author: 'Murshid Ahammed.P, Third Year Law Student, Campus Law Centre',
      status: 'Published',
      date: iso(40),
      email: false,
      cover: '/img/brand.svg',
      topics: ['Trademarks'],
      summary: 'Why registering and protecting a trademark early matters — looking at the Trade Marks Act, 1999, the Madrid Protocol and lessons from trademark disputes.',
      body: '<p>[Full article text to be migrated from the current website.]</p><p>Original: <a href="https://www.yandslegal.com/alternative-dispute-resolution-vs-litigation/">yandslegal.com</a></p>',
    },
    { type: 'Newsletter', title: '[Next month] IP & Corporate Law Newsletter', status: 'Scheduled', date: new Date(now + 10 * day).toISOString(), email: true, topics: ['Corporate'] },
    { type: 'Article', title: '[Draft title]', status: 'Draft', date: '', email: false, topics: [] },
  ].map((p, i) => ({
    id: `pub-${i + 1}`,
    author: 'Adv. Mohammad Yunus',
    summary: '[Short summary shown on cards and in emails.]',
    body: '<p>[Body of the blog. Written by the firm in the admin editor.]</p>',
    bodyHi: '',
    titleHi: '',
    cover: '',
    seoTitle: '',
    seoDescription: '',
    ...p,
  })),
  subscribers: [
    { email: 'subscriber1@example.com', from: 'Website footer', at: iso(5), status: 'Active' },
    { email: 'subscriber2@example.com', from: 'Chatbot', at: iso(9), status: 'Active' },
    { email: 'subscriber3@example.com', from: 'Blogs page', at: iso(14), status: 'Active' },
    { email: 'subscriber4@example.com', from: 'Imported', at: iso(30), status: 'Unsubscribed' },
  ],
};

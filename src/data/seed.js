// Demo data loaded on first run (and by "Reset demo data" in Admin → Settings).
const now = Date.now();
const day = 86400000;
const iso = (offsetDays) => new Date(now - offsetDays * day).toISOString();

export const SEED = {
  settings: {
    firmName: 'Y&S Legal',
    phone: '+91 11 4513 2135',
    whatsapp: '91XXXXXXXXXX',
    email: 'info@yandslegal.com',
    address: '603, Tower C6, Prateek Grand City, Siddharth Vihar, Ghaziabad, Uttar Pradesh 201009, Delhi NCR',
    hours: 'Mon–Sat, 10:00–19:00 IST',
    leadAlertTo: '[admin]',
    alertEmail: true,
    alertWhatsapp: true,
    chatGreeting: 'Hi! Tell me what’s going on and I’ll point you to the right lawyer.',
    chatGreetingHi: 'नमस्ते! बताइए क्या हुआ है, मैं आपको सही वकील तक पहुँचाऊँगा।',
    chatEnabled: true,
    lawyers: ['Adv. Mohammad Yunus', 'Ms. Shabnam Perween'],
  },
  leads: [
    { n: 'Sample lead 1', p: '+91 98XXX XXX01', e: '', s: 'Trademark', src: 'Chatbot', at: iso(0.1), st: 'New', m: 'Someone is using my brand name online. My mark is registered.' },
    { n: 'Sample lead 2', p: '+91 98XXX XXX02', e: '', s: 'Patent', src: 'Website form', at: iso(0.2), st: 'New', m: 'I have a new device design and want to know if I can patent it.' },
    { n: 'Sample lead 3', p: '+91 98XXX XXX03', e: '', s: 'Company / Corporate', src: 'WhatsApp', at: iso(1), st: 'Contacted', m: 'Want to register a private limited company.' },
    { n: 'Sample lead 4', p: '+91 98XXX XXX04', e: '', s: 'Copyright / Design', src: 'Website form', at: iso(1.2), st: 'Contacted', m: 'Need copyright registration for software.' },
    { n: 'Sample lead 5', p: '+91 98XXX XXX05', e: '', s: 'Trademark', src: 'Chatbot', at: iso(4), st: 'Converted', m: 'Register the name of my bakery.' },
    { n: 'Sample lead 6', p: '+91 98XXX XXX06', e: '', s: 'Property / RERA', src: 'Website form', at: iso(9), st: 'Closed', m: 'Builder has delayed possession of my flat.' },
    { n: 'Sample lead 7', p: '+91 98XXX XXX07', e: '', s: 'Contracts', src: 'Newsletter', at: iso(12), st: 'Contacted', m: 'Need a vendor agreement reviewed.' },
  ].map((l, i) => ({ id: `lead-${i + 1}`, assignee: i % 2 ? 'Ms. Shabnam Perween' : 'Adv. Mohammad Yunus', note: '', ...l })),
  publications: [
    {
      // Migrated from yandslegal.com/alternative-dispute-resolution-vs-litigation/ — paste the full text in the admin editor.
      type: 'Article',
      title: 'From Legal Chaos to Brand Clarity: The Importance of Early Trademark Action',
      author: 'Murshid Ahammed.P, Third Year Law Student, Campus Law Centre',
      status: 'Published',
      date: '',
      email: false,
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
    body: '<p>[Body of the publication. Written by the firm in the admin editor.]</p>',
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
    { email: 'subscriber3@example.com', from: 'Publications page', at: iso(14), status: 'Active' },
    { email: 'subscriber4@example.com', from: 'Imported', at: iso(30), status: 'Unsubscribed' },
  ],
};

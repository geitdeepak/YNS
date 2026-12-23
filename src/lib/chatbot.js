/*
 * Rule-based assistant. It maps plain language to a service and hands the visitor to a lawyer.
 * It never gives legal advice. To use an LLM later, replace `detectIntent` with an API call
 * that returns the same shape: { service, lawyer, reply: {en, hi}, followUp? }.
 */
const INTENTS = [
  {
    service: 'Trademark', lawyer: { en: 'trademark lawyer', hi: 'ट्रेडमार्क वकील' },
    test: /(cop(y|ied)|fake|infring|counterfeit|selling.*(brand|name)|using my (brand|name|logo)|नकल)/i,
    reply: { en: 'That may be <b>trademark infringement</b>. Is your brand registered?', hi: 'यह <b>ट्रेडमार्क उल्लंघन</b> हो सकता है। क्या आपका ब्रांड पंजीकृत है?' },
    followUp: { en: ['Yes, registered', 'Not yet', 'Not sure'], hi: ['हाँ, पंजीकृत है', 'अभी नहीं', 'पता नहीं'] },
  },
  {
    service: 'Trademark', lawyer: { en: 'trademark attorney', hi: 'ट्रेडमार्क वकील' },
    test: /(trade ?mark|brand|logo|tagline|protect.*name|name of my|ट्रेडमार्क|ब्रांड)/i,
    reply: { en: 'That’s <b>trademark registration</b>.', hi: 'यह <b>ट्रेडमार्क पंजीकरण</b> है।' },
  },
  {
    service: 'Patent', lawyer: { en: 'patent attorney', hi: 'पेटेंट वकील' },
    test: /(patent|invent|device|technolog|पेटेंट|आविष्कार)/i,
    reply: { en: 'That sounds like a <b>patent</b> question — search, drafting and filing.', hi: 'यह <b>पेटेंट</b> से जुड़ा सवाल लगता है।' },
  },
  {
    service: 'Copyright / Design', lawyer: { en: 'copyright lawyer', hi: 'कॉपीराइट वकील' },
    test: /(copyright|software|song|music|book|film|artwork|design registration|कॉपीराइट)/i,
    reply: { en: 'That’s <b>copyright or design protection</b>.', hi: 'यह <b>कॉपीराइट या डिज़ाइन सुरक्षा</b> है।' },
  },
  {
    service: 'Certification (ISO / FSSAI / MSME)', lawyer: { en: 'registration specialist', hi: 'पंजीकरण विशेषज्ञ' },
    test: /(iso|fssai|msme|udyam|hallmark|\bisi\b|food licen|certificat)/i,
    reply: { en: 'That’s a <b>business certification</b> — we handle ISO, FSSAI, ISI, Hallmark and MSME registration.', hi: 'यह <b>व्यवसाय प्रमाणन</b> है — ISO, FSSAI, ISI, हॉलमार्क और MSME पंजीकरण।' },
  },
  {
    service: 'Family / property dispute', lawyer: { en: 'family law advocate', hi: 'पारिवारिक मामलों के वकील' },
    test: /(divorce|maintenance|custody|inheritance|will\b|family|ancestral|partition|तलाक|परिवार)/i,
    reply: { en: 'That sounds like a <b>family or property</b> matter.', hi: 'यह <b>पारिवारिक या संपत्ति</b> का मामला लगता है।' },
  },
  {
    service: 'E-commerce', lawyer: { en: 'e-commerce lawyer', hi: 'ई-कॉमर्स वकील' },
    test: /(e-?commerce|online store|marketplace|amazon|flipkart|website terms)/i,
    reply: { en: 'That’s <b>e-commerce compliance</b> — policies, seller agreements and consumer rules.', hi: 'यह <b>ई-कॉमर्स अनुपालन</b> है।' },
  },
  {
    service: 'Company / Corporate', lawyer: { en: 'corporate lawyer', hi: 'कॉर्पोरेट वकील' },
    test: /(company|start-?up|llp|incorporat|business setup|register.*business|compliance|कंपनी|व्यवसाय)/i,
    reply: { en: 'That’s <b>company registration</b> — we set up private limited companies, LLPs and start-ups.', hi: 'यह <b>कंपनी पंजीकरण</b> है।' },
  },
  {
    service: 'Contracts', lawyer: { en: 'contracts lawyer', hi: 'अनुबंध वकील' },
    test: /(contract|agreement|nda|vendor|lease|review my|अनुबंध|समझौता)/i,
    reply: { en: 'That’s <b>contract drafting or review</b>.', hi: 'यह <b>अनुबंध का मसौदा या समीक्षा</b> है।' },
  },
  {
    service: 'Property / RERA', lawyer: { en: 'property lawyer', hi: 'प्रॉपर्टी वकील' },
    test: /(builder|flat|possession|rera|property|apartment|real estate|बिल्डर|फ्लैट|प्रॉपर्टी)/i,
    reply: { en: 'That may be a <b>RERA / property</b> matter, such as delayed possession.', hi: 'यह <b>RERA / प्रॉपर्टी</b> का मामला हो सकता है।' },
  },
  {
    service: 'Litigation / dispute', lawyer: { en: 'litigation lawyer', hi: 'मुकदमेबाज़ी वकील' },
    test: /(court|case|dispute|legal notice|sue|summons|fir|arbitration|consumer|मुकदमा|कोर्ट|नोटिस)/i,
    reply: { en: 'That sounds like a <b>dispute</b>. A litigation lawyer should look at it.', hi: 'यह <b>विवाद</b> का मामला लगता है।' },
  },
];

// Service detail page for each intent (shown as a "Read more" link under the reply).
const PAGES = {
  Trademark: 'trademark-registration', Patent: 'patent', 'Copyright / Design': 'copyright-registration', 'Certification (ISO / FSSAI / MSME)': 'certifications',
  'Family / property dispute': 'disputes', 'E-commerce': 'contracts', 'Company / Corporate': 'company-registration', Contracts: 'contracts',
  'Property / RERA': 'disputes', 'Litigation / dispute': 'disputes',
};

export function detectIntent(text) {
  const found = INTENTS.find((i) => i.test.test(text));
  return found ? { ...found, page: PAGES[found.service] } : null;
}

/*
 * Practical questions the assistant answers directly from the firm's settings, without a hand-off.
 * Each answer is a function of settings so admin changes show up immediately.
 */
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const INFO = [
  {
    test: /^(hi|hello|hey|namaste|good (morning|afternoon|evening)|नमस्ते|हेलो)\b/i,
    en: () => 'Hello! Tell me in a sentence what you need help with — for example “register my brand name” or “builder delayed my flat”.',
    hi: () => 'नमस्ते! एक वाक्य में बताइए आपको किस बारे में मदद चाहिए — जैसे “मेरे ब्रांड का नाम पंजीकृत करना है”।',
  },
  {
    test: /(address|office|where are you|location|located|directions|map|पता|ऑफिस|कहाँ)/i,
    en: (s) => `Our office: <b>${esc(s.address)}</b>. Please call before visiting so a lawyer is available.`,
    hi: (s) => `हमारा कार्यालय: <b>${esc(s.address)}</b>। आने से पहले कॉल करें ताकि वकील उपलब्ध रहें।`,
  },
  {
    test: /(hours|timing|open|working days|when.*(call|visit)|समय|कब)/i,
    en: (s) => `We are available <b>${esc(s.hours)}</b>. Messages sent outside these hours are answered the next working day.`,
    hi: (s) => `हम <b>${esc(s.hours)}</b> उपलब्ध हैं। इसके बाद भेजे गए संदेशों का उत्तर अगले कार्य-दिवस में दिया जाता है।`,
  },
  {
    test: /(phone|number|email|contact|reach you|call you|फ़ोन|फोन|ईमेल|संपर्क)/i,
    en: (s) => `You can call <b>${esc(s.phone)}</b>, email <b>${esc(s.email)}</b>, or use the WhatsApp button above.`,
    hi: (s) => `आप <b>${esc(s.phone)}</b> पर कॉल करें, <b>${esc(s.email)}</b> पर ईमेल करें, या ऊपर WhatsApp बटन का उपयोग करें।`,
  },
  {
    test: /(fee|fees|cost|charge|price|how much|kitna|फीस|शुल्क|कितना)/i,
    en: () => 'Fees depend on the work involved, and Bar Council rules don’t allow us to publish a price list. A lawyer will explain the scope and fees on a free first call — shall someone call you?',
    hi: () => 'फीस काम पर निर्भर करती है, और बार काउंसिल के नियमों के कारण हम मूल्य-सूची प्रकाशित नहीं कर सकते। पहली मुफ्त कॉल पर वकील फीस बताएँगे — क्या कोई आपको कॉल करे?',
    offer: true,
  },
  {
    test: /^(thanks|thank you|ok|okay|धन्यवाद|शुक्रिया)\b/i,
    en: () => 'You’re welcome! Is there anything else I can help with?',
    hi: () => 'आपका स्वागत है! क्या मैं और किसी चीज़ में मदद कर सकता हूँ?',
  },
];

export function detectInfo(text) {
  return INFO.find((i) => i.test.test(text.trim())) || null;
}

export const wantsLawyer = (text) => /(lawyer|advocate|call me|talk to|speak to|वकील|कॉल)/i.test(text);

export const BOT_TEXT = {
  en: {
    offer: (lawyer) => `Shall a ${lawyer} call you today?`,
    handoff: 'Thanks. A lawyer should look at this quickly. Share your details and they will call you within one working day.',
    fallback: 'Thanks for explaining. I can only share general information, so the best next step is a short call with a lawyer. Shall someone call you?',
    form: (lawyer) => `Talk to a ${lawyer}`,
    done: (name) => `Thank you${name ? `, ${name}` : ''}. Your request is with our team — a lawyer will call you within one working day. Anything else?`,
    waOpened: 'I’ve opened WhatsApp with a summary of this chat.',
    readMore: 'Read about this service',
  },
  hi: {
    offer: (lawyer) => `क्या ${lawyer} आज आपको कॉल करें?`,
    handoff: 'धन्यवाद। एक वकील को इसे जल्दी देखना चाहिए। अपना विवरण दें, वे एक कार्य-दिवस में कॉल करेंगे।',
    fallback: 'बताने के लिए धन्यवाद। मैं केवल सामान्य जानकारी दे सकता हूँ, इसलिए वकील से एक छोटी कॉल सबसे अच्छा अगला कदम है। क्या कोई आपको कॉल करे?',
    form: (lawyer) => `${lawyer} से बात करें`,
    done: (name) => `धन्यवाद${name ? `, ${name}` : ''}। आपका अनुरोध हमारी टीम को मिल गया है — एक वकील एक कार्य-दिवस में कॉल करेंगे।`,
    waOpened: 'मैंने इस चैट के सारांश के साथ WhatsApp खोल दिया है।',
    readMore: 'इस सेवा के बारे में पढ़ें',
  },
};

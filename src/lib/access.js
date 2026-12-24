/*
 * Admin users, roles and permissions.
 *
 * A role is a named set of areas a person can open. "Leads" also has a scope: all leads,
 * or only the leads assigned to that person. The Owner role is fixed and can do everything.
 *
 * Like the rest of this admin, accounts live in this browser's storage (see DataContext).
 * Passwords are stored as SHA-256 hashes, never as plain text.
 */

// [key, label, what it lets someone do, icon]
export const AREAS = [
  ['leads', 'Leads', 'See enquiries, reply, change status and add notes', 'list'],
  ['blogs', 'Blogs', 'Write, edit, publish and delete blog posts', 'doc'],
  ['newsletter', 'Newsletter', 'Manage subscribers and newsletter campaigns', 'mail'],
  ['visitors', 'Visitors', 'See website visitor statistics', 'globe'],
  ['chatbot', 'Chatbot & WhatsApp', 'Change the chatbot, enquiry pop-up and WhatsApp button', 'chat'],
  ['careers', 'Careers', 'Post jobs and review job applications', 'briefcase'],
  ['settings', 'Settings', 'Firm details, website team, lawyers, backup and reset', 'settings'],
  ['users', 'Users & roles', 'Add people, change their role and set permissions', 'users'],
];
export const AREA_LABEL = Object.fromEntries(AREAS.map(([k, l]) => [k, l]));
const ALL = AREAS.map(([k]) => k);

export const OWNER_ROLE = 'owner';
export const DEFAULT_ROLES = [
  { id: OWNER_ROLE, name: 'Owner', description: 'Full access. Cannot be changed or removed.', areas: ALL, leadScope: 'all', locked: true },
  { id: 'administrator', name: 'Administrator', description: 'Manages everything, including people and roles.', areas: ALL, leadScope: 'all' },
  { id: 'lawyer', name: 'Lawyer', description: 'Handles the enquiries assigned to them and writes blogs.', areas: ['leads', 'blogs'], leadScope: 'own' },
  { id: 'editor', name: 'Content editor', description: 'Writes blogs and runs the newsletter.', areas: ['blogs', 'newsletter'], leadScope: 'all' },
  { id: 'marketing', name: 'Marketing', description: 'Looks after visitors, the newsletter and the chatbot.', areas: ['visitors', 'newsletter', 'chatbot', 'blogs'], leadScope: 'all' },
];

/* SHA-256 in plain JS, so sign-in also works where crypto.subtle is unavailable (plain http). */
function sha256(str) {
  const K = [];
  const H = [];
  let n = 2;
  for (let found = 0; found < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (prime) {
      if (found < 8) H[found] = (Math.pow(n, 1 / 2) * 2 ** 32) | 0;
      K[found++] = (Math.pow(n, 1 / 3) * 2 ** 32) | 0;
    }
  }
  const bytes = [...new TextEncoder().encode(str)];
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (bitLen >>> (i * 8)) & 0xff);
  const rotr = (x, r) => (x >>> r) | (x << (32 - r));
  for (let off = 0; off < bytes.length; off += 64) {
    const w = new Array(64);
    for (let i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

// The email is mixed in so two people with the same password get different hashes.
export const hashPassword = (email, password) => sha256(`yns:${String(email).trim().toLowerCase()}:${password}`);

export const DEFAULT_USERS = [
  { id: 'user-owner', name: 'Admin', email: 'admin@yandslegal.com', pass: hashPassword('admin@yandslegal.com', 'admin123'), roleId: OWNER_ROLE, status: 'Active', lawyer: '', addedAt: '2026-01-01T00:00:00.000Z', lastLogin: null },
];

// Readable temporary password, e.g. "Kite-4827-Lamp".
const WORDS = ['Kite', 'Lamp', 'River', 'Cedar', 'Maple', 'Stone', 'Cloud', 'Harbor', 'Pine', 'Amber', 'Delta', 'Falcon', 'Orbit', 'Quartz', 'Willow', 'Ember'];
export function tempPassword() {
  const r = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  return `${WORDS[r(WORDS.length)]}-${1000 + r(9000)}-${WORDS[r(WORDS.length)]}`;
}

export const passwordProblem = (pw) => (pw.length < 8 ? 'Use at least 8 characters.' : '');

/* What a signed-in person may do, from their role. */
export function accessFor(member, roles) {
  const role = member && roles.find((r) => r.id === member.roleId);
  const areas = new Set(role?.id === OWNER_ROLE ? ALL : role?.areas || []);
  return {
    role,
    can: (area) => areas.has(area),
    leadScope: role?.id === OWNER_ROLE ? 'all' : role?.leadScope || 'all',
  };
}

// Leads someone may see: all, or only those assigned to them (their name in the Lawyers list).
export function scopeLeads(leads, member, leadScope) {
  if (leadScope !== 'own') return leads;
  const me = (member?.lawyer || member?.name || '').trim().toLowerCase();
  return leads.filter((l) => (l.assignee || '').trim().toLowerCase() === me);
}

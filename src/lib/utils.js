export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'item';

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s).trim());
export const isPhone = (s) => String(s).replace(/\D/g, '').length >= 10;

export function formatDate(isoStr, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', opts);
}

export function timeAgo(isoStr) {
  const d = new Date(isoStr);
  const diff = Date.now() - d.getTime();
  const sameDay = new Date().toDateString() === d.toDateString();
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (sameDay) return `Today, ${time}`;
  if (diff < 2 * 86400000 && new Date(Date.now() - 86400000).toDateString() === d.toDateString()) return 'Yesterday';
  return formatDate(isoStr);
}

export const initials = (name = '') => name.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';

export const telHref = (phone) => `tel:${String(phone).replace(/[^\d+]/g, '')}`;
export const waHref = (number, text = '') => `https://wa.me/${String(number).replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// Cover image for a publication: its own upload, or an illustration matching its type/topic (public/img).
export function coverFor(p = {}) {
  if (p.cover) return p.cover;
  if (p.type === 'Newsletter') return '/img/newsletter.svg';
  const topic = (p.topics || [])[0];
  return { Patents: '/img/patent.svg', Trademarks: '/img/trademark.svg', Corporate: '/img/company.svg', Litigation: '/img/justice.svg' }[topic] || '/img/brand.svg';
}

export const readingTime = (html = '') => Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200));

export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

// Strips scripts/handlers from editor HTML before it is rendered on the public site.
export function sanitizeHtml(html = '') {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const allowed = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'H2', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'DIV', 'SPAN', 'IMG']);
  const walk = (node) => {
    [...node.children].forEach((el) => {
      if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); return walk(node); }
      [...el.attributes].forEach((a) => {
        const keep = (el.tagName === 'A' && a.name === 'href') || (el.tagName === 'IMG' && ['src', 'alt'].includes(a.name));
        if (!keep || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
      });
      if (el.tagName === 'A') { el.setAttribute('rel', 'noopener noreferrer'); el.setAttribute('target', '_blank'); }
      walk(el);
    });
  };
  walk(doc.body.firstChild);
  return doc.body.firstChild.innerHTML;
}

// Last n calendar days as YYYY-MM-DD in India time (matches the visitor-stats API).
export function lastDaysLocal(n, ms = Date.now()) {
  return Array.from({ length: n }, (_, i) => new Date(ms - (n - 1 - i) * 86400000 + 330 * 60000).toISOString().slice(0, 10));
}

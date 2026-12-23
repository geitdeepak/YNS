// Visitor statistics shared by /api/track and /api/stats (Vercel functions).
// Files in api/_lib are not deployed as endpoints.
//
// Privacy: only counts are stored — per day, per country, per city and per page. No IP address,
// cookie or visitor ID is ever stored. Country and city come from Vercel's request headers.
//
// Storage: Upstash Redis over its REST API (no npm package needed). Connect it in Vercel →
// Storage → Upstash Redis; that sets KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_*).

const PREFIX = 'yns:v1';
const KEEP_SECONDS = 400 * 86400; // keep daily counts a little over a year
const IST_OFFSET_MS = 330 * 60000; // days are counted in India time, matching the firm's office

export const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse|headless|monitor|curl|wget|python|axios|node-fetch/i;

export function dayKey(ms = Date.now()) {
  return new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function lastDays(n, ms = Date.now()) {
  return Array.from({ length: n }, (_, i) => dayKey(ms - (n - 1 - i) * 86400000));
}

const keys = (day) => ({
  countries: `${PREFIX}:d:${day}:c`,
  newVisitors: `${PREFIX}:d:${day}:n`,
  cities: `${PREFIX}:d:${day}:city`,
  pages: `${PREFIX}:d:${day}:p`,
});

/* ---------- Redis (Upstash REST) ---------- */

export function redisConfig(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

export async function pipeline(cfg, commands, fetchImpl = fetch) {
  const res = await fetchImpl(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const out = await res.json();
  return out.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

/* ---------- Tracking ---------- */

export function cleanPath(p) {
  if (typeof p !== 'string' || !p.startsWith('/')) return null;
  const path = p.split(/[?#]/)[0].slice(0, 120).replace(/\/+$/, '') || '/';
  if (path.startsWith('/admin') || path.startsWith('/api')) return null;
  return path;
}

export function geoFrom(headers) {
  const country = (headers.get('x-vercel-ip-country') || '').toUpperCase();
  let city = headers.get('x-vercel-ip-city') || '';
  try { city = decodeURIComponent(city); } catch { /* keep raw */ }
  return {
    country: /^[A-Z]{2}$/.test(country) ? country : 'XX',
    city: city.replace(/[|\r\n]/g, ' ').trim().slice(0, 60) || 'Unknown',
  };
}

/** Redis commands for one tracking event. */
export function trackCommands({ type, path, isNew, country, city, day }) {
  const k = keys(day);
  const cmds = [];
  if (type === 'visit') {
    cmds.push(['HINCRBY', k.countries, country, 1], ['HINCRBY', k.cities, `${country}|${city}`, 1]);
    if (isNew) cmds.push(['HINCRBY', k.newVisitors, country, 1]);
  }
  if (path) cmds.push(['HINCRBY', k.pages, path, 1]);
  for (const key of new Set(cmds.map((c) => c[1]))) cmds.push(['EXPIRE', key, KEEP_SECONDS]);
  return cmds;
}

/* ---------- Reporting ---------- */

const pairs = (flat) => {
  const out = {};
  if (Array.isArray(flat)) for (let i = 0; i < flat.length; i += 2) out[flat[i]] = Number(flat[i + 1]) || 0;
  else if (flat && typeof flat === 'object') for (const [f, v] of Object.entries(flat)) out[f] = Number(v) || 0;
  return out;
};

export function statsCommands(days) {
  return days.flatMap((d) => { const k = keys(d); return [['HGETALL', k.countries], ['HGETALL', k.newVisitors], ['HGETALL', k.cities], ['HGETALL', k.pages]]; });
}

/** Turns the HGETALL results (4 per day, in statsCommands order) into the dashboard report. */
export function buildReport(days, results) {
  const countries = {}; const cities = {}; const pages = {}; const daily = [];
  let visits = 0; let newVisitors = 0; let pageviews = 0;
  days.forEach((date, i) => {
    const [c, n, ci, p] = results.slice(i * 4, i * 4 + 4).map(pairs);
    let dayVisits = 0;
    for (const [code, v] of Object.entries(c)) { (countries[code] ||= { code, visits: 0, newVisitors: 0 }).visits += v; dayVisits += v; }
    for (const [code, v] of Object.entries(n)) { (countries[code] ||= { code, visits: 0, newVisitors: 0 }).newVisitors += v; newVisitors += v; }
    for (const [key, v] of Object.entries(ci)) cities[key] = (cities[key] || 0) + v;
    for (const [path, v] of Object.entries(p)) { pages[path] = (pages[path] || 0) + v; pageviews += v; }
    visits += dayVisits;
    daily.push({ date, visits: dayVisits });
  });
  const byDesc = (a, b) => b.visits - a.visits;
  return {
    days: days.length,
    from: days[0],
    to: days[days.length - 1],
    totals: { visits, newVisitors, pageviews, countries: Object.keys(countries).filter((c) => c !== 'XX').length },
    countries: Object.values(countries).sort(byDesc),
    cities: Object.entries(cities).map(([key, v]) => { const [code, city] = key.split('|'); return { code, city, visits: v }; }).sort(byDesc).slice(0, 30),
    pages: Object.entries(pages).map(([path, v]) => ({ path, visits: v })).sort(byDesc).slice(0, 12),
    daily,
  };
}

/**
 * Report for the last `n` of `days`, with totals and per-country visits for the `n` days before
 * it under `previous` (when prevN > 0). `results` are the HGETALL replies for all `days`.
 */
export function buildComparedReport(days, results, prevN) {
  if (!prevN) return { ...buildReport(days, results), previous: null };
  const cur = buildReport(days.slice(prevN), results.slice(prevN * 4));
  const prev = buildReport(days.slice(0, prevN), results.slice(0, prevN * 4));
  return {
    ...cur,
    previous: {
      from: prev.from, to: prev.to, totals: prev.totals,
      countries: Object.fromEntries(prev.countries.map((c) => [c.code, c.visits])),
    },
  };
}

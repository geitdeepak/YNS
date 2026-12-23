// Admin side of the visitor report: fetches /api/stats, falls back to clearly-labelled demo data
// when the API isn't available (local development, or before storage is connected).
import { lastDaysLocal } from './utils';

export const STATS_KEY_STORAGE = 'yns-stats-key';

const regionNames = typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
export function countryName(code) {
  if (!code || code === 'XX') return 'Unknown';
  try { return regionNames?.of(code) || code; } catch { return code; }
}
export const flagUrl = (code) => (code && code !== 'XX' ? `https://flagcdn.com/w40/${code.toLowerCase()}.png` : null);

// World regions, for the "Where most visitors come from" summary.
const REGION_OF = {
  'North America': ['US', 'CA', 'MX'],
  Europe: ['GB', 'IE', 'FR', 'DE', 'NL', 'BE', 'LU', 'CH', 'AT', 'IT', 'ES', 'PT', 'SE', 'NO', 'DK', 'FI', 'IS', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'GR', 'HR', 'SI', 'RS',
    'UA', 'EE', 'LV', 'LT', 'CY', 'MT', 'TR'],
  'Middle East': ['AE', 'SA', 'QA', 'KW', 'BH', 'OM', 'IL', 'JO', 'LB', 'IQ', 'IR', 'EG'],
  India: ['IN'],
  'Rest of Asia': ['SG', 'MY', 'TH', 'ID', 'PH', 'VN', 'JP', 'KR', 'CN', 'HK', 'TW', 'BD', 'LK', 'NP', 'PK', 'KZ'],
  Oceania: ['AU', 'NZ'],
  Africa: ['ZA', 'NG', 'KE', 'GH', 'MA', 'TZ', 'ET', 'UG'],
  'Latin America': ['BR', 'AR', 'CL', 'CO', 'PE'],
};
const REGION_BY_CODE = Object.fromEntries(Object.entries(REGION_OF).flatMap(([r, codes]) => codes.map((c) => [c, r])));
export const regionOf = (code) => REGION_BY_CODE[code] || 'Other';

export function byRegion(countries) {
  const acc = {};
  for (const c of countries) acc[regionOf(c.code)] = (acc[regionOf(c.code)] || 0) + c.visits;
  return Object.entries(acc).map(([region, visits]) => ({ region, visits })).sort((a, b) => b.visits - a.visits);
}

/* ---------- Demo data (only shown with a "Demo data" banner) ---------- */

const DEMO = [
  ['US', 0.34, ['New York', 'San Francisco', 'Los Angeles', 'Chicago', 'Houston', 'Seattle']],
  ['IN', 0.24, ['New Delhi', 'Mumbai', 'Bengaluru', 'Ghaziabad', 'Noida']],
  ['GB', 0.12, ['London', 'Manchester', 'Birmingham']],
  ['AE', 0.09, ['Dubai', 'Abu Dhabi']],
  ['CA', 0.06, ['Toronto', 'Vancouver']],
  ['SG', 0.04, ['Singapore']],
  ['AU', 0.04, ['Sydney', 'Melbourne']],
  ['DE', 0.03, ['Berlin', 'Munich']],
  ['SA', 0.02, ['Riyadh']],
  ['NL', 0.02, ['Amsterdam']],
];
const DEMO_PAGES = ['/', '/international-clients', '/practice-areas/trademark-registration', '/practice-areas/patent', '/contact', '/practice-areas', '/about',
  '/practice-areas/company-registration', '/publications'];

function demoReport(n) {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const days = lastDaysLocal(n);
  const daily = days.map((date, i) => ({ date, visits: Math.round(38 + 22 * Math.sin(i / 3.2) + rnd() * 18 + i * 0.4) }));
  const visits = daily.reduce((s, d) => s + d.visits, 0);
  const countries = DEMO.map(([code, share]) => {
    const v = Math.round(visits * share);
    return { code, visits: v, newVisitors: Math.round(v * (0.55 + rnd() * 0.2)) };
  });
  const cities = DEMO.flatMap(([code, share, names]) => names.map((city, i) => ({ code, city, visits: Math.round((visits * share) / (i + 1.6)) })))
    .sort((a, b) => b.visits - a.visits);
  const pageviews = Math.round(visits * 2.6);
  const pages = DEMO_PAGES.map((path, i) => ({ path, visits: Math.round(pageviews / (i + 2.2)) }));
  // Previous period: a little lower overall, with the US and UAE growing fastest.
  const growth = { US: 1.32, AE: 1.45, GB: 1.12, IN: 0.96, CA: 1.2 };
  const prevCountries = Object.fromEntries(countries.map((c) => [c.code, Math.round(c.visits / (growth[c.code] || 1.05))]));
  const prevVisits = Object.values(prevCountries).reduce((a, b) => a + b, 0);
  const prevDays = lastDaysLocal(n * 2).slice(0, n);
  const previous = n <= 183 ? {
    from: prevDays[0], to: prevDays[n - 1], countries: prevCountries,
    totals: { visits: prevVisits, newVisitors: Math.round(prevVisits * 0.6), pageviews: Math.round(prevVisits * 2.4), countries: countries.length - 1 },
  } : null;
  return {
    demo: true, days: n, from: days[0], to: days[days.length - 1], daily, countries, cities, pages, previous,
    totals: { visits, newVisitors: countries.reduce((s, c) => s + c.newVisitors, 0), pageviews, countries: countries.length },
  };
}

/**
 * Returns { report } or { needsKey: true } / { error }.
 * Falls back to demo data when the API isn't reachable (local dev) or storage isn't connected yet.
 */
export async function fetchVisitorStats(days) {
  if (import.meta.env.DEV) return { report: demoReport(days), reason: 'no-api' }; // the API only runs on Vercel
  const key = localStorage.getItem(STATS_KEY_STORAGE) || '';
  let res;
  try {
    res = await fetch(`/api/stats?days=${days}`, { headers: { 'x-stats-key': key } });
  } catch {
    return { report: demoReport(days), reason: 'offline' };
  }
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  if (!isJson) return { report: demoReport(days), reason: 'no-api' };
  const data = await res.json();
  if (res.status === 401) return { needsKey: true, report: demoReport(days) };
  if (res.status === 503) return { report: demoReport(days), reason: 'not-configured' };
  if (!res.ok) return { error: data.error || `Error ${res.status}`, report: demoReport(days) };
  return { report: data };
}

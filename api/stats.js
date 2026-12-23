// GET /api/stats?days=30 — visitor report for the admin dashboard.
// Protected by the STATS_KEY environment variable, sent by the dashboard in the x-stats-key header.
import { buildComparedReport, lastDays, pipeline, redisConfig, statsCommands } from './_lib/visits.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

export async function GET(request) {
  const cfg = redisConfig();
  if (!cfg || !process.env.STATS_KEY) {
    return json({ error: 'not_configured', message: 'Connect Upstash Redis and set STATS_KEY in the Vercel project settings.' }, 503);
  }
  if (request.headers.get('x-stats-key') !== process.env.STATS_KEY) return json({ error: 'unauthorized' }, 401);

  const n = Math.min(400, Math.max(1, Number(new URL(request.url).searchParams.get('days')) || 30));
  // Up to 6 months also loads the period before, for "vs previous period" comparisons.
  const compare = n <= 183;
  const days = lastDays(compare ? n * 2 : n);
  try {
    const results = await pipeline(cfg, statsCommands(days));
    return json({ live: true, ...buildComparedReport(days, results, compare ? n : 0) });
  } catch (e) {
    console.error('stats failed', e);
    return json({ error: 'storage_error' }, 502);
  }
}

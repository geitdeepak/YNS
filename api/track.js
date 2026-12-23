// POST /api/track — counts one visit or page view by country and city.
// Body: { type: 'visit' | 'page', path: '/about', isNew?: boolean }
import { BOT_RE, cleanPath, dayKey, geoFrom, pipeline, redisConfig, trackCommands } from './_lib/visits.js';

const ok = () => new Response(null, { status: 204 });

export async function POST(request) {
  const cfg = redisConfig();
  if (!cfg) return ok(); // storage not connected yet — accept silently so the site never breaks
  if (BOT_RE.test(request.headers.get('user-agent') || '')) return ok();

  let body;
  try { body = JSON.parse(await request.text()); } catch { return new Response('Bad request', { status: 400 }); }
  const type = body?.type === 'visit' ? 'visit' : body?.type === 'page' ? 'page' : null;
  const path = cleanPath(body?.path);
  if (!type || (type === 'page' && !path)) return new Response('Bad request', { status: 400 });

  const { country, city } = geoFrom(request.headers);
  try {
    await pipeline(cfg, trackCommands({ type, path, isNew: body.isNew === true, country, city, day: dayKey() }));
  } catch (e) {
    console.error('track failed', e);
  }
  return ok();
}

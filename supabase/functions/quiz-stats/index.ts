// Saves anonymous quiz events and serves the private stats page.
// Deployed without JWT checks: the quiz site never holds a database key. Events
// are accepted from the live site only, and stats need the key in the private link.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = 'https://www.aireindeerquiz.com';
const MAX_BODY_LENGTH = 4000;

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

const headers = { 'Access-Control-Allow-Origin': SITE, 'Cache-Control': 'no-store', Vary: 'Origin' };
const reply = (status: number, body: unknown = null) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405);
  if (req.headers.get('origin') !== SITE) return reply(403);

  const text = await req.text();
  if (text.length > MAX_BODY_LENGTH) return reply(413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return reply(400);
  }

  if (body && typeof body.stats_key === 'string') {
    const tz = typeof body.tz === 'string' ? body.tz : 'UTC';
    const { data, error } = await db.rpc('quiz_get_stats', { stats_key: body.stats_key, tz });
    if (error) return reply(500);
    return data ? reply(200, data) : reply(401);
  }

  const { error } = await db.rpc('quiz_log_event', { e: body });
  return reply(error ? 400 : 204);
});

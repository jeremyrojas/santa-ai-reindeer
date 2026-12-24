import { STATS_ENDPOINT } from '@/lib/quiz-analytics';
import { QUIZ_CONFIG } from '@/lib/quiz-content';

export const dynamic = 'force-dynamic';

const PINGS = 5;

/**
 * Called daily by the schedule in vercel.json. Supabase pauses free projects
 * after a week without database requests, which would happen once the Christmas
 * traffic ends. The key is wrong on purpose: checking it reaches the database
 * and saves nothing.
 */
export async function GET() {
  const statuses: number[] = [];
  for (let i = 0; i < PINGS; i++) {
    const { status } = await fetch(STATS_ENDPOINT, {
      method: 'POST',
      headers: { Origin: QUIZ_CONFIG.shareBaseUrl },
      body: JSON.stringify({ stats_key: 'keep-awake' }),
      cache: 'no-store',
    });
    statuses.push(status);
  }
  const awake = statuses.every((status) => status === 401);
  return Response.json({ awake }, { status: awake ? 200 : 502 });
}

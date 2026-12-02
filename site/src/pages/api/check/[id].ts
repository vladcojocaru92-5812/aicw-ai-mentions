import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { readCheck } from '../../../lib/check.ts';

export const prerender = false;

// The score page polls this while the check runs, then reloads to show the result.
export const GET: APIRoute = async ({ params }) => {
  const check = await readCheck(env.DB, params.id ?? '', import.meta.env.DEV && !env.ENGINE_URL);
  if (!check) return Response.json({ status: 'missing' }, { status: 404 });
  return Response.json({ status: check.status }, { headers: { 'Cache-Control': 'no-store' } });
};

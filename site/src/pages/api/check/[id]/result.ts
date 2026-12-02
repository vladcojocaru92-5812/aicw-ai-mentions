import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { finish, fromEngine, isCheckId, parseScore } from '../../../../lib/check.ts';

export const prerender = false;

const MAX_BODY = 64_000;

// The engine service sends a check's result here (geox.md 2.0.4, point 2): its secret first, then a running check,
// once. A second result, or one for a check that already ended, is refused (409) and changes nothing.
export const POST: APIRoute = async ({ params, request }) => {
  if (!(await fromEngine(request.headers.get('Authorization'), env.ENGINE_SECRET ?? ''))) return new Response(null, { status: 401 });
  const id = params.id ?? '';
  if (!isCheckId(id)) return new Response(null, { status: 404 });
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) return new Response(null, { status: 413 });
  const raw = await request.text();
  if (raw.length > MAX_BODY) return new Response(null, { status: 413 });

  let body: any;
  try { body = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const failed = body?.failed === true;
  const score = failed ? null : parseScore(body);
  if (!failed && !score) return new Response(null, { status: 400 });
  const ended = await finish(env.DB, { id }, score ? 'done' : 'failed', score);
  return new Response(null, { status: ended ? 204 : 409 });
};

import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { normalizeDomain } from '../../lib/request.ts';
import { newCheckId, startCheck } from '../../lib/check.ts';
import { hashIp, reserveCheck, turnstileOk } from '../../lib/guard.ts';

export const prerender = false;

const text = (body: string, status: number) => new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

// The free check: only a website, no email. The score shows up on /score/<id>. Nothing that costs money runs before
// Turnstile, the address limit and the daily cap have passed (lib/guard.ts).
export const POST: APIRoute = async ({ request, redirect, clientAddress }) => {
  const form = await request.formData();
  const domain = normalizeDomain(String(form.get('domain') ?? ''));
  if (!domain) return text('Enter your website, like acme.com.', 400);
  // Honeypot: only bots fill it. Send them home as if it worked.
  if (String(form.get('website') ?? '') !== '') return redirect('/', 303);

  // No secret, no key or no cap set: no check at all, rather than checks nobody limits. Without the engine (ENGINE_URL),
  // only dev runs, with a made-up score (lib/check.ts).
  const cap = Number(env.FREE_CHECKS_PER_DAY);
  const engine = env.ENGINE_URL && env.ENGINE_SECRET ? { url: env.ENGINE_URL, secret: env.ENGINE_SECRET } : null;
  if (!env.TURNSTILE_SECRET_KEY || !env.IP_HASH_KEY || !Number.isInteger(cap) || cap < 1 || (!engine && !import.meta.env.DEV)) {
    return text('The free check is not available right now.', 503);
  }
  const ip = request.headers.get('CF-Connecting-IP') ?? clientAddress ?? '';
  if (!(await turnstileOk(env.TURNSTILE_SECRET_KEY, String(form.get('cf-turnstile-response') ?? ''), ip))) {
    return text('We could not confirm you are a person. Go back, reload the page and try again.', 403);
  }

  const id = newCheckId();
  const reserved = await reserveCheck(env.DB, id, domain, await hashIp(ip, env.IP_HASH_KEY), cap);
  // The offer the visitor clicked on the landing leads the offers on their score page.
  const plan = form.get('plan') === 'beat' ? '?plan=beat' : '';
  if (!reserved.ok && reserved.existing) return redirect(`/score/${reserved.existing}/${plan}`, 303);
  if (!reserved.ok) {
    return reserved.reason === 'ip'
      ? text('You have used today’s 3 free checks. Try again tomorrow.', 429)
      : text('Today’s free checks are all used. Try again tomorrow.', 429);
  }
  // The only place a check reaches the engine: after Turnstile and a successful reservation, never from a page view.
  if (engine) await startCheck(engine.url, engine.secret, env.DB, id, domain);
  return redirect(`/score/${id}/${plan}`, 303);
};

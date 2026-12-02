import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { normalizeDomain } from '../../lib/request.ts';
import { newCheckId } from '../../lib/check.ts';

export const prerender = false;

// The free check: only a website, no email. The score shows up on /score/<id>.
// ponytail: no Turnstile or per-IP limit yet; add both (geox.md 2.3, point 5) before the engine spends real money per check.
export const POST: APIRoute = async ({ request, redirect }) => {
  const form = await request.formData();
  const domain = normalizeDomain(String(form.get('domain') ?? ''));
  if (!domain) return new Response('Enter your website, like acme.com.', { status: 400 });
  // Honeypot: only bots fill it. Send them home as if it worked.
  if (String(form.get('website') ?? '') !== '') return redirect('/', 303);

  const id = newCheckId();
  await env.DB.prepare('INSERT INTO checks (id, domain) VALUES (?, ?)').bind(id, domain).run();
  // The offer the visitor clicked on the landing leads the offers on their score page.
  const plan = form.get('plan');
  return redirect(`/score/${id}/${plan === 'beat' ? '?plan=beat' : ''}`, 303);
};

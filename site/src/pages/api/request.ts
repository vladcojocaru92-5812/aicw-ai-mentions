import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { hashIp, reserveOrder } from '../../lib/guard.ts';
import { parseRequest } from '../../lib/request.ts';
import { createCheckoutSession } from '../../lib/stripe.ts';

export const prerender = false;

const text = (body: string, status: number) => new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

export const POST: APIRoute = async ({ request, redirect, clientAddress }) => {
  const parsed = parseRequest(await request.formData());
  // ponytail: browsers validate the form natively, so this plain 400 is only seen by people bypassing it
  if (!parsed.ok) return text(parsed.error, 400);
  if (parsed.spam) return redirect('/thanks/', 303);

  const { brand, domain, email, plan, checkId } = parsed.value;

  // Without STRIPE_SECRET_KEY, keep the concierge D1 flow unchanged until the Stripe account is live.
  if (!env.STRIPE_SECRET_KEY) {
    await env.DB.prepare('INSERT INTO requests (brand, domain, email, plan, check_id) VALUES (?, ?, ?, ?, ?)')
      .bind(brand, domain, email, plan, checkId).run();
    return redirect('/thanks/', 303);
  }

  // Do not charge buyers unless the webhook secret, price id and IP rate-limit key are all configured.
  const priceId = plan === 'beat' ? env.STRIPE_PRICE_BEAT : env.STRIPE_PRICE_REPAIR;
  if (!env.STRIPE_WEBHOOK_SECRET || !priceId || !env.IP_HASH_KEY) {
    return text('Checkout is not available right now.', 503);
  }

  // Paid reports run the free check's report_questions: require a finished check before charging.
  const check = checkId
    ? await env.DB.prepare('SELECT domain, brand, status, report_questions FROM checks WHERE id = ?')
      .bind(checkId).first<{ domain: string; brand: string | null; status: string; report_questions: string | null }>()
    : null;
  let hasQuestions = false;
  try {
    const list = check?.report_questions ? JSON.parse(check.report_questions) : null;
    hasQuestions = Array.isArray(list) && list.length > 0;
  } catch {
    hasQuestions = false;
  }
  if (!check || check.status !== 'done' || !hasQuestions) {
    return text('Run a free visibility check for your website before ordering a report.', 400);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? clientAddress ?? '';
  const ipHash = await hashIp(ip, env.IP_HASH_KEY);
  const orderBrand = check.brand || brand;
  const orderDomain = check.domain || domain;
  const reserved = await reserveOrder(env.DB, {
    brand: orderBrand,
    domain: orderDomain,
    email,
    plan,
    checkId,
    ipHash,
  });
  if (!reserved.ok) {
    return text('Too many checkout attempts from your network today. Try again tomorrow.', 429);
  }
  const orderId = reserved.id;

  try {
    const session = await createCheckoutSession({
      secretKey: env.STRIPE_SECRET_KEY,
      priceId,
      orderId,
      plan,
      domain: orderDomain,
      email,
      checkId,
      origin: new URL(request.url).origin,
    });
    await env.DB.prepare('UPDATE requests SET stripe_session_id = ? WHERE id = ?').bind(session.id, orderId).run();
    return redirect(session.url, 303);
  } catch (error) {
    console.error(`checkout order ${orderId}:`, error instanceof Error ? error.message : String(error));
    await env.DB.prepare('DELETE FROM requests WHERE id = ? AND paid_at IS NULL').bind(orderId).run().catch(() => {});
    return text('Could not open checkout right now. Go back and try again in a minute.', 502);
  }
};

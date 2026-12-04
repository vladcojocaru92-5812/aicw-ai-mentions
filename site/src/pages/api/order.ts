import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { readOrder } from '../../lib/order.ts';

export const prerender = false;

// The thanks page polls this while the report is made, then opens the report.
export const GET: APIRoute = async ({ url }) => {
  const order = await readOrder(env.DB, url.searchParams.get('session_id') ?? '');
  const headers = { 'Cache-Control': 'no-store' };
  if (!order) return Response.json({ status: 'missing' }, { status: 404, headers });
  if (order.status === 'ready') return Response.json({ status: 'ready', url: `/r/${order.reportId}/` }, { headers });
  return Response.json({ status: order.status }, { headers });
};

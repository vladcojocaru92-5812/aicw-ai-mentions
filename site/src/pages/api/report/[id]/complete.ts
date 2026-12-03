import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { fromEngine } from '../../../../lib/check.ts';

export const prerender = false;

const MAX_BODY = 8_192;
const WORKFLOW_ID = /^[a-zA-Z0-9_][a-zA-Z0-9-_]{0,99}$/;

// The Railway engine service calls this once it finishes uploading a report (or fails),
// waking the Cloudflare Workflow waiting in step.waitForEvent().
export const POST: APIRoute = async ({ params, request }) => {
  if (!(await fromEngine(request.headers.get('Authorization'), env.ENGINE_SECRET ?? ''))) {
    return new Response(null, { status: 401 });
  }
  const workflowId = params.id ?? '';
  if (!WORKFLOW_ID.test(workflowId)) return new Response(null, { status: 404 });
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) return new Response(null, { status: 413 });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return new Response(null, { status: 413 });

  let body: { attempt?: unknown; ok?: unknown; reportId?: unknown; error?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }

  const attempt = Number(body?.attempt);
  if (!Number.isInteger(attempt) || attempt < 1 || attempt > 10 || typeof body?.ok !== 'boolean') {
    return new Response(null, { status: 400 });
  }

  const instance = await env.REPORT_WORKFLOW.get(workflowId).catch(() => null);
  if (!instance) return new Response(null, { status: 409 });

  await instance.sendEvent({
    type: 'report_done',
    payload: {
      attempt,
      ok: body.ok,
      ...(typeof body.reportId === 'string' ? { reportId: body.reportId } : {}),
      ...(typeof body.error === 'string' ? { error: body.error.slice(0, 500) } : {}),
    },
  });
  return new Response(null, { status: 204 });
};

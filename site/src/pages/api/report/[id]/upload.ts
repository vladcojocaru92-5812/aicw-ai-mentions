import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { fromEngine, isCheckId } from '../../../../lib/check.ts';
import { contentTypeForPath, sanitizeReportPath } from '../../../../lib/report-files.ts';

export const prerender = false;

const MAX_FILE_BYTES = 25 * 1024 * 1024;

// The Railway engine service uploads each file in a generated report folder through here into R2.
export const PUT: APIRoute = async ({ params, request, url }) => {
  if (!(await fromEngine(request.headers.get('Authorization'), env.ENGINE_SECRET ?? ''))) {
    return new Response(null, { status: 401 });
  }
  const reportId = params.id ?? '';
  if (!isCheckId(reportId)) return new Response(null, { status: 404 });

  const relPath = sanitizeReportPath(url.searchParams.get('path') ?? '');
  if (!relPath) return new Response('Invalid report path', { status: 400 });

  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_FILE_BYTES) return new Response('File too large', { status: 413 });

  await env.REPORTS.put(`${reportId}/${relPath}`, request.body ?? '', {
    httpMetadata: { contentType: contentTypeForPath(relPath) },
  });
  return new Response(null, { status: 204 });
};

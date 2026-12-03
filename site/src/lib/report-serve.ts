// Serves private paid reports at /r/<128-bit-id>/ from R2 with noindex protection (geox.md 2.0.4, point 7).
// Handled directly in src/worker.ts so Astro's trailingSlash: 'always' does not break .js/.css sub-assets.
import { isCheckId } from './check.ts';
import { contentTypeForPath, sanitizeReportPath } from './report-files.ts';

const NOINDEX_META = '<meta name="robots" content="noindex" />';
const HAS_NOINDEX_META = /<meta\s+[^>]*(?:name=["']robots["'][^>]*content=["'][^"']*noindex|content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["'])/i;
// Reports render LLM answers and scraped pages on our origin: isolate them in an opaque-origin sandbox.
const REPORT_CSP = 'sandbox allow-scripts allow-popups';

function ensureNoindexMeta(html: string): string {
  if (HAS_NOINDEX_META.test(html)) return html;
  if (/<head\b[^>]*>/i.test(html)) {
    return html.replace(/<head\b[^>]*>/i, (tag) => `${tag}\n  ${NOINDEX_META}`);
  }
  return `${NOINDEX_META}\n${html}`;
}

function notFound(): Response {
  return new Response('Report not found.', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'private, no-store',
    },
  });
}

export async function serveReport(request: Request, bucket: R2Bucket | undefined): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD', 'X-Robots-Tag': 'noindex' } });
  }
  if (!bucket) return notFound();

  const url = new URL(request.url);
  const rest = url.pathname.slice('/r/'.length);
  if (!rest) return notFound();

  const slash = rest.indexOf('/');
  const id = slash === -1 ? rest : rest.slice(0, slash);
  if (!isCheckId(id)) return notFound();

  // Redirect /r/<id> to /r/<id>/ so relative script/subpage links resolve inside the report folder.
  if (slash === -1) {
    return new Response(null, {
      status: 302,
      headers: { Location: `/r/${id}/`, 'X-Robots-Tag': 'noindex', 'Cache-Control': 'private, no-store' },
    });
  }

  let subPath = rest.slice(slash + 1);
  if (!subPath || subPath.endsWith('/')) subPath += 'index.html';
  const relPath = sanitizeReportPath(subPath);
  if (!relPath) return notFound();

  const key = `${id}/${relPath}`;
  const isHtml = relPath.endsWith('.html');

  if (request.method === 'HEAD') {
    const head = await bucket.head(key);
    if (!head) return notFound();
    return new Response(null, {
      status: 200,
      headers: {
        'Content-Type': head.httpMetadata?.contentType || contentTypeForPath(relPath),
        'Content-Security-Policy': REPORT_CSP,
        'X-Robots-Tag': 'noindex',
        'Cache-Control': 'private, no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  const obj = await bucket.get(key);
  if (!obj) return notFound();

  const headers = new Headers({
    'Content-Type': obj.httpMetadata?.contentType || contentTypeForPath(relPath),
    'Content-Security-Policy': REPORT_CSP,
    'X-Robots-Tag': 'noindex',
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  });

  if (isHtml) {
    const html = ensureNoindexMeta(await obj.text());
    return new Response(html, { status: 200, headers });
  }
  return new Response(obj.body, { status: 200, headers });
}

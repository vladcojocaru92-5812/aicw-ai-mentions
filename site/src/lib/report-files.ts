// Safe relative paths and MIME types for paid report folders stored in R2 under <reportId>/<path>.
const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
};

const SAFE_SEGMENT = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/;

/** Normalizes and validates a relative path inside a report folder; returns null if unsafe or unsupported. */
export function sanitizeReportPath(raw: string): string | null {
  const trimmed = raw.replace(/^\/+/, '');
  if (!trimmed || trimmed.length > 256 || trimmed.includes('\\')) return null;
  const parts = trimmed.split('/');
  if (parts.length > 8) return null;
  for (const part of parts) {
    if (!part || part === '.' || part === '..' || !SAFE_SEGMENT.test(part)) return null;
  }
  const normalized = parts.join('/');
  const dot = normalized.lastIndexOf('.');
  if (dot === -1) return null;
  const ext = normalized.slice(dot).toLowerCase();
  return Object.hasOwn(CONTENT_TYPES, ext) ? normalized : null;
}

export function contentTypeForPath(relPath: string): string {
  const dot = relPath.lastIndexOf('.');
  const ext = dot === -1 ? '' : relPath.slice(dot).toLowerCase();
  return CONTENT_TYPES[ext] ?? 'application/octet-stream';
}

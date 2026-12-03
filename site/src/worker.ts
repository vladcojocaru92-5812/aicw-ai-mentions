// The site's Worker: Astro's server for site pages, R2 serving for /r/<id>/ reports,
// the daily 12-month cleanup (triggers.crons in wrangler.jsonc) and the delivery Workflow.
import server from '@astrojs/cloudflare/entrypoints/server';
import { serveReport } from './lib/report-serve.ts';
import { deleteOldData } from './lib/retention.ts';

export { ReportWorkflow } from './lib/report-workflow.ts';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/r' || pathname.startsWith('/r/')) return serveReport(request, env.REPORTS);
    return server.fetch(request, env, ctx);
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(deleteOldData(env.DB, env.REPORTS));
  },
} satisfies ExportedHandler<Env>;

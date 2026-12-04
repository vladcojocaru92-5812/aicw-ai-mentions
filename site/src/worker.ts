// The site's Worker: Astro's server for site pages, R2 serving for /r/<id>/ reports,
// the daily 12-month cleanup (triggers.crons in wrangler.jsonc) and the delivery Workflow.
import server from '@astrojs/cloudflare/entrypoints/server';
import { isCheckId } from './lib/check.ts';
import { serveReport } from './lib/report-serve.ts';
import { alertUndeliveredOrders, deleteOldData } from './lib/retention.ts';

export { ReportWorkflow } from './lib/report-workflow.ts';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/r' || pathname.startsWith('/r/')) {
      // A report the engine left as data (report.json) is a site page; older ones are the engine's own HTML.
      const id = /^\/r\/([^/]+)\/$/.exec(pathname)?.[1];
      if (id && isCheckId(id) && await env.REPORTS?.head(`${id}/report.json`)) return server.fetch(request, env, ctx);
      return serveReport(request, env.REPORTS);
    }
    return server.fetch(request, env, ctx);
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil((async () => {
      try {
        await alertUndeliveredOrders(env.DB, env.EMAIL, { from: env.REPORT_FROM_EMAIL, to: env.ALERT_EMAIL });
      } catch (err) {
        console.error('undelivered order sweep failed:', err instanceof Error ? err.message : String(err));
      }
      await deleteOldData(env.DB, env.REPORTS);
    })());
  },
} satisfies ExportedHandler<Env>;

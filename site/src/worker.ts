// The site's Worker: Astro's server for every request, plus the daily cleanup (triggers.crons in wrangler.jsonc).
import server from '@astrojs/cloudflare/entrypoints/server';
import { deleteOldData } from './lib/retention.ts';

export default {
  fetch: server.fetch,
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(deleteOldData(env.DB));
  },
} satisfies ExportedHandler<Env>;

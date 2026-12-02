// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // ponytail: production domain not chosen yet (GEOX is a working name). Set SITE_URL or replace undefined with 'https://<domain>' to emit canonical links, absolute OG URLs, and /sitemap.xml.
  site: process.env.SITE_URL || undefined,
  trailingSlash: 'always',
  adapter: cloudflare(),
  // The dev toolbar floats over the hero form and gets in the way of reviewing it.
  devToolbar: { enabled: false },
});

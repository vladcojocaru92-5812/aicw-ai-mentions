// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // SITE_URL overrides it for a preview build; canonical links, absolute OG URLs and /sitemap.xml are built from this.
  site: process.env.SITE_URL || 'https://mentiontally.com',
  trailingSlash: 'always',
  adapter: cloudflare(),
  // The dev toolbar floats over the hero form and gets in the way of reviewing it.
  devToolbar: { enabled: false },
});

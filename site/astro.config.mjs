// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // ponytail: production domain not chosen yet (GEOX is a working name). Set it, e.g. 'https://<domain>', to emit canonical links and /sitemap.xml.
  site: undefined,
  adapter: cloudflare(),
  // The dev toolbar floats over the hero form and gets in the way of reviewing it.
  devToolbar: { enabled: false },
});

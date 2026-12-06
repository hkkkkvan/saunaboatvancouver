import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://saunaboatvancouver.ca',
  build: { inlineStylesheets: 'always', assets: 'assets' },
});

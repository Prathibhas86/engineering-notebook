import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

export default defineConfig({
  output: 'static',
  site: 'https://prathibhas86.github.io',
  base: '/engineering-notebook/',
  trailingSlash: 'always',
  integrations: [mdx(), react()],
});

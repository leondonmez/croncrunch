import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// croncrunch.dev — static pSEO platform. All state lives in the URL hash,
// so there is no server adapter and no runtime backend.
export default defineConfig({
  site: 'https://croncrunch.dev',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});

import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  imports: { autoImport: true },
  css: ['~/assets/css/main.css'],
  components: [{ path: '~/components', pathPrefix: false, global: false }],
  app: {
    head: {
      title: 'Default',
      titleTemplate: '%s | Smart Dashboard',
    },
    pageTransition: {
      name: 'page',
      mode: 'out-in',
    },
  },
  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: true,
    },
  },
  modules: ['@nuxt/image', 'nuxt-svgo', '@nuxt/fonts', '@pinia/nuxt'],
  pinia: {
    storesDirs: ['./stores/**'],
  },
  svgo: { dts: true },
  // --- Font configuration
  fonts: {
    families: [
      {
        name: 'IBM Plex Sans',
        provider: 'google',
        weights: ['100', '200', '300', '400', '500', '600', '700'],
      },
    ],
  },
  // -- Runtime configuration, the value is loaded from .env
  runtimeConfig: {
    public: {
      assetUrl: `${import.meta.env.NUXT_API_URL}`,
      apiBase: `${import.meta.env.NUXT_API_URL}/api/v1`,
      apiInternalBase: `${import.meta.env.NUXT_INTERNAL_API_URL}/api/v1`,
      slide_interval: import.meta.env.NUXT_SLIDE_INTERVAL ?? 30,
    },
  },
});

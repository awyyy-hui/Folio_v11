import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.folio.kaoyan.v11',
  appName: 'Folio',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
  // No plugins.SystemBars here on purpose: the project has no status-bar /
  // system-bars plugin dependency, so that config never took effect.
  // Edge-to-edge is handled natively by MainActivity (EdgeToEdge.enable)
  // plus transparent system bars in values/styles.xml, and in CSS via
  // env(safe-area-inset-*) (see .folio-glass-bar / .pt-safe / .pb-safe).
};

export default config;

import { standardTextFaces } from './scripts/ycs-fonts.mjs';
import {reviewEnabled,reviewArt} from './scripts/ycs-review.mjs';
import { archive, archiveVersion, migrated, stripUnverifiedLinks } from './scripts/ycs-archive.mjs';
import { regulationReady } from './scripts/tanks-regulation.mjs';
import { defineConfig, loadEnv } from "vite";
import { apiOrigin } from './src/api/ycs/origin.js';
import react from "@vitejs/plugin-react";
import { createWebMcpDataVersion } from './scripts/data-version.mjs';

// Version the complete public snapshot and the code that interprets it.
const dataVersion = archiveVersion || createWebMcpDataVersion();
const buildGeneratedAt = process.env.YCS_BUILD_GENERATED_AT || new Date().toISOString();

function publicSettings(mode) {
  const values = loadEnv(mode, process.cwd(), 'VITE_YCS_');
  return {
    __YCS_API_ORIGIN__: JSON.stringify(apiOrigin(values.VITE_YCS_ORGS_API_URL || undefined)),
    __YCS_QUOTE__: JSON.stringify(values.VITE_YCS_QUOTE === '1'),
    __YCS_EXTENDED_GAMES__: JSON.stringify(values.VITE_YCS_EXTENDED_GAMES !== '0'),
  };
}

export default defineConfig(({mode}) => ({
  define: {
    ...publicSettings(mode),
    __YCS_DESIGN_REVIEW__: JSON.stringify(reviewEnabled),
    __YCS_V1__: JSON.stringify(migrated),
    __YCS_ARCHIVE__: JSON.stringify(archive),
    __TANKS_V4_READY__: JSON.stringify(regulationReady()),
    __YCS_DATA_VERSION__: JSON.stringify(dataVersion),
    __YCS_BUILD_GENERATED_AT__: JSON.stringify(buildGeneratedAt),
  },
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    proxy: { '/api/player/v1': 'http://127.0.0.1:8080' },
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  css: { postcss: { plugins: [standardTextFaces()] } },
  plugins: [reviewArt(),stripUnverifiedLinks(),react()],
}));

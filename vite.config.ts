import { fileURLToPath, URL } from 'node:url';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { singleFileArtifact } from './build/single-file';

// base './' is required: the Artifact host serves the app from a versioned
// sub-path, so absolute /assets/... URLs would not load (spike, 30.11.2026).
export default defineConfig(({ mode }) => {
  const artifact = mode === 'artifact';
  return {
    base: './',
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      artifact && singleFileArtifact(),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      target: 'es2023',
      // Artifact: one page, everything inline (see build/single-file.ts).
      assetsInlineLimit: artifact ? Number.POSITIVE_INFINITY : 4096,
      cssCodeSplit: !artifact,
      rolldownOptions: artifact ? { output: { codeSplitting: false } } : undefined,
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: { modules: { classNameStrategy: 'non-scoped' } },
    },
  };
});

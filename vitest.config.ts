import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import path from 'node:path';
import { defineConfig, mergeConfig } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

import viteConfig from './vite.config';

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      exclude: ['node_modules'],
      environment: 'jsdom',
      setupFiles: './setupTests.ts',
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            include: ['**/*.test.ts', '**/*.test.tsx'],
            globals: true,
            environment: 'jsdom',
            setupFiles: './setupTests.ts',
          },
        },
        {
          extends: true,
          plugins: [
            // The plugin will run tests for the stories defined in your Storybook config
            // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
            storybookTest({
              configDir: path.join(import.meta.dirname, '.storybook'),
            }),
          ],
          test: {
            name: 'storybook',
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({}),
              instances: [
                {
                  browser: 'chromium',
                },
              ],
            },
          },
        },
      ],
    },
  }),
);

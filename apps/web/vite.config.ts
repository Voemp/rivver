import solid from '@solidjs/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { fileRoutes } from 'filesystem-routing/vite'
import path from 'node:path'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig } from 'vite'

export default defineConfig({
  server: { port: 4016 },
  plugins: [
    solid(),
    fileRoutes({
      dir: 'src/routes',
      types: 'src/file-routes.d.ts',
    }),
    tailwindcss(),
    visualizer({
      filename: './dist/stats.html',
      gzipSize: true,
    }),
  ],
  optimizeDeps: {
    exclude: ['@ui-sdk/core'],
  },
  resolve: {
    alias: {
      '@': path.join(import.meta.dirname, './src'),
    },
  },
  build: {
    modulePreload: {
      polyfill: false,
    },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'solid-core',
              test: /[\\/]node_modules[\\/](?:solid-js|@solidjs)(?:[\\/]|$)/,
            },
          ],
        },
      },
    },
  },
})

import { readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

function discoverInputs(): Record<string, string> {
  const inputs: Record<string, string> = {
    main: resolve(__dirname, 'index.html'),
  };

  const gamesDir = resolve(__dirname, 'games');
  if (existsSync(gamesDir)) {
    for (const entry of readdirSync(gamesDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const htmlPath = resolve(gamesDir, entry.name, 'index.html');
      if (existsSync(htmlPath)) {
        inputs[`games/${entry.name}`] = htmlPath;
      }
    }
  }

  return inputs;
}

export default defineConfig({
  appType: 'mpa',
  server: {
    port: 4321,
  },
  preview: {
    port: 4321,
  },
  resolve: {
    alias: {
      '@shared': resolve(__dirname, 'shared'),
    },
  },
  build: {
    rollupOptions: {
      input: discoverInputs(),
    },
  },
});

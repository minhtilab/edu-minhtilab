import { defineConfig } from 'vite';

const rawBase = process.env.BASE_PATH || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  base: normalizedBase,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: ['es2020', 'safari15'],
  },
});

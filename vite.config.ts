import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Adres bazowy dla GitHub Pages podaje workflow (--base), więc nazwa repozytorium jest dowolna.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev playground: renders every component variant for review.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  // host: true → listen on IPv4 + IPv6, so both localhost and 127.0.0.1 work
  server: { port: 5180, host: true },
});

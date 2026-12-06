import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite = the tool that runs the React app in development (npm run dev)
// and bundles it for production (npm run build).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // must match APP_ALLOWED_ORIGINS in the backend
  },
});

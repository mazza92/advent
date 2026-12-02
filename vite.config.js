import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' : le site fonctionne quel que soit le nom du repository GitHub
// (https://<pseudo>.github.io/<repo>/) ou avec un domaine personnalisé.
export default defineConfig({
  base: './',
  plugins: [react()],
});

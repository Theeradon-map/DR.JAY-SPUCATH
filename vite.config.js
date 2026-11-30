import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base keeps the game working under any GitHub Pages repository name.
export default defineConfig({ base: './', plugins: [react()] });

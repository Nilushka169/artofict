import 'dotenv/config';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import lprHandler from './api/lpr.js';
import paperClassHandler from './api/paper-class.js';
import adminLoginHandler from './api/admin/login.js';

function localApiPlugin() {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use('/api/admin/login', (req, res, next) => {
        adminLoginHandler(req, res).catch(next);
      });
      server.middlewares.use('/api/lpr', (req, res, next) => {
        lprHandler(req, res).catch(next);
      });
      server.middlewares.use('/api/paper-class', (req, res, next) => {
        paperClassHandler(req, res).catch(next);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApiPlugin()],
});

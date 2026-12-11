import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const MAX_LOCAL_BYTES = 10 * 1024 * 1024;

// Development only: saves uploads to public/uploads, so public files can be tested without a cloud account.
// Production uploads go to Vercel Blob (see api/blob-upload.js).
function localUploads() {
  return {
    name: 'local-uploads',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/local-upload', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end();
        }
        const url = new URL(req.url, 'http://localhost');
        const name = (url.searchParams.get('name') || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
        const chunks = [];
        let size = 0;
        req.on('data', (chunk) => {
          size += chunk.length;
          if (size > MAX_LOCAL_BYTES) {
            res.statusCode = 413;
            res.end();
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on('end', () => {
          if (res.writableEnded) return;
          const dir = path.resolve('public/uploads');
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, name), Buffer.concat(chunks));
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ url: `/uploads/${name}` }));
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localUploads()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});

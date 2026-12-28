import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  UPLOADS_DIR,
  handleHealth,
  handleUpload,
  handleAnalyzePhotos,
  handleGenerateCopy,
} from './server/apiHandlers.ts';

const PORT = 3000;
const ROOT_DIR = process.cwd();

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  // Serve local uploaded media safely
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', async (req: Request, res: Response) => {
    await handleHealth(req, res);
  });

  app.post('/api/upload', async (req: Request, res: Response) => {
    await handleUpload(req, res);
  });

  app.post('/api/ai/analyze-photos', async (req: Request, res: Response) => {
    await handleAnalyzePhotos(req, res);
  });

  app.post('/api/ai/generate-copy', async (req: Request, res: Response) => {
    await handleGenerateCopy(req, res);
  });

  // Vite middleware in development or static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { adminRouter } from './server/routes/admin.ts';
import { downloadZipRouter } from './server/routes/downloadZip.ts';
import { menuRouter } from './server/routes/menu.ts';
import { ordersRouter } from './server/routes/orders.ts';
import { tablesRouter } from './server/routes/tables.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  // Modular Backend API Routes (ZIP & source downloads are Admin-Only under /api/admin)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'kori-cafe-backend' });
  });
  app.use('/api', tablesRouter);
  app.use('/api', menuRouter);
  app.use('/api', ordersRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/admin', downloadZipRouter);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`KŌRI CAFÉ server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

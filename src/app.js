import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { apiKeyAuth } from './middlewares/apiKeyAuth.js';
import { errorHandler } from './middlewares/errorHandler.js';
import aiRoutes from './routes/ai.routes.js';
import answerRoutes from './routes/answer.routes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, model: config.ollamaModel });
  });

  app.use(apiKeyAuth);
  app.use('/ai', aiRoutes);
  app.use('/answer', answerRoutes);

  app.use(errorHandler);

  return app;
}

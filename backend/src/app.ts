import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { env } from './config/env';
import { supabase } from './config/supabase';
import { campaignsRouter } from './routes/campaigns';
import { deliverablesRouter } from './routes/deliverables';
import { HttpError } from './utils/http';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigins.includes('*') ? true : env.corsOrigins,
    })
  );
  app.use(express.json());

  app.get('/health', async (_req, res) => {
    const { error } = await supabase
      .from('campaigns')
      .select('id', { head: true, count: 'exact' });

    if (error) {
      res.status(503).json({
        status: 'degraded',
        database: 'unreachable',
        error: error.message,
      });
      return;
    }

    res.json({ status: 'ok', database: 'connected' });
  });

  app.use('/api/campaigns', campaignsRouter);
  app.use('/api/deliverables', deliverablesRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (err instanceof HttpError) {
        res.status(err.statusCode).json({
          error: err.message,
          ...(err.details ? { details: err.details } : {}),
        });
        return;
      }

      console.error('Unhandled error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  );

  return app;
}

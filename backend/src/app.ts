import express from 'express';
import { json } from 'express';
import { errorHandler } from './api/middleware/error-handler.js';
import { registerOpenApiRoutes } from './api/openapi.js';
import { registerPurchaseOrderRoutes } from './api/purchase-orders/routes.js';
import { registerApprovalRoutes } from './api/approvals/routes.js';
import { registerLifecycleRoutes } from './api/purchase-orders/lifecycleRoutes.js';

export function createApp() {
  const app = express();
  app.use(json());
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type, x-actor-id, x-actor-role');
    res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  registerOpenApiRoutes(app);
  registerPurchaseOrderRoutes(app);
  registerApprovalRoutes(app);
  registerLifecycleRoutes(app);

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use(errorHandler);
  return app;
}

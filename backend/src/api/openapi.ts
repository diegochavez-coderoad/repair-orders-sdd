import fs from 'node:fs';
import path from 'node:path';
import type { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';

export function registerOpenApiRoutes(app: Express) {
  const specPath = path.resolve(
    process.cwd(),
    '../specs/001-purchase-order-management/contracts/purchase-orders.openapi.yaml'
  );
  let parsed: unknown = { openapi: '3.1.0', info: { title: 'Missing', version: '0.0.0' } };

  if (fs.existsSync(specPath)) {
    parsed = YAML.parse(fs.readFileSync(specPath, 'utf8'));
  }

  app.get('/openapi.json', (_req, res) => res.json(parsed));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(parsed));
}

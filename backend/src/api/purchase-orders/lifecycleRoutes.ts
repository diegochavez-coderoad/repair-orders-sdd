import type { Express } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { requireActor } from '../middleware/authorization.js';
import { validateBody } from '../middleware/request-validator.js';
import { PurchaseOrderLifecycleService } from '../../services/purchase-orders/PurchaseOrderLifecycleService.js';

const paramsSchema = z.object({ purchaseOrderId: z.string().uuid() });
const cancelSchema = z.object({ actorId: z.string().min(1), reason: z.string().min(1) });

export function registerLifecycleRoutes(app: Express) {
  const router = Router();
  const service = new PurchaseOrderLifecycleService();

  router.post('/:purchaseOrderId/fulfill', requireActor, (req, res, next) => {
    try {
      paramsSchema.parse(req.params);
      const result = service.fulfill(req.params.purchaseOrderId, req.actor!.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.post(
    '/:purchaseOrderId/cancel',
    requireActor,
    validateBody(cancelSchema),
    (req, res, next) => {
      try {
        paramsSchema.parse(req.params);
        const result = service.cancel(
          req.params.purchaseOrderId,
          req.actor!.id,
          req.actor!.role,
          req.body.reason
        );
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.use('/purchase-orders', router);
}

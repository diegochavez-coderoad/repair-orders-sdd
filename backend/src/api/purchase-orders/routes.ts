import type { Express } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { requireActor } from '../middleware/authorization.js';
import { validateBody } from '../middleware/request-validator.js';
import {
  createPurchaseOrderSchema,
  PurchaseOrderService
} from '../../services/purchase-orders/PurchaseOrderService.js';

const purchaseOrderIdParams = z.object({ purchaseOrderId: z.string().uuid() });
const purchaseOrderListQuery = z.object({ search: z.string().optional() });

export function registerPurchaseOrderRoutes(app: Express) {
  const router = Router();
  const service = new PurchaseOrderService();

  router.get('/', requireActor, (req, res, next) => {
    try {
      const query = purchaseOrderListQuery.parse(req.query);
      res.json(service.list(query.search));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requireActor, validateBody(createPurchaseOrderSchema), (req, res, next) => {
    try {
      const draft = service.createDraft(req.body);
      res.status(201).json(draft);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:purchaseOrderId', requireActor, (req, res, next) => {
    try {
      purchaseOrderIdParams.parse(req.params);
      res.json(service.getById(req.params.purchaseOrderId));
    } catch (error) {
      next(error);
    }
  });

  router.post('/:purchaseOrderId/submit', requireActor, async (req, res, next) => {
    try {
      purchaseOrderIdParams.parse(req.params);
      const actorId = req.actor!.id;
      const updated = await service.submit(req.params.purchaseOrderId, actorId);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.use('/purchase-orders', router);
}

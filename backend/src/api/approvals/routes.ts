import type { Express } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { requireActor, requireRole } from '../middleware/authorization.js';
import { validateBody } from '../middleware/request-validator.js';
import {
  approvalDecisionSchema,
  ApprovalService
} from '../../services/approvals/ApprovalService.js';

const paramsSchema = z.object({ purchaseOrderId: z.string().uuid() });

export function registerApprovalRoutes(app: Express) {
  const router = Router();
  const service = new ApprovalService();

  router.post(
    '/:purchaseOrderId/approval-decision',
    requireActor,
    requireRole('approver'),
    validateBody(approvalDecisionSchema),
    (req, res, next) => {
      try {
        paramsSchema.parse(req.params);
        const result = service.decide(req.params.purchaseOrderId, req.body);
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

  app.use('/purchase-orders', router);
}

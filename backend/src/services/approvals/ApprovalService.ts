import { z } from 'zod';
import { HttpError } from '../../api/middleware/error-handler.js';
import { ApprovalDecisionRepository } from '../../repositories/approvals/ApprovalDecisionRepository.js';
import { PurchaseOrderRepository } from '../../repositories/purchase-orders/PurchaseOrderRepository.js';
import { PurchaseOrderStatusHistoryRepository } from '../../repositories/purchase-orders/PurchaseOrderStatusHistoryRepository.js';

export const approvalDecisionSchema = z.object({
  approverId: z.string().min(1),
  outcome: z.enum(['Approved', 'Rejected']),
  reason: z.string().min(1)
});

export class ApprovalService {
  constructor(
    private readonly approvals = new ApprovalDecisionRepository(),
    private readonly orders = new PurchaseOrderRepository(),
    private readonly history = new PurchaseOrderStatusHistoryRepository()
  ) {}

  decide(purchaseOrderId: string, input: z.infer<typeof approvalDecisionSchema>) {
    const order = this.orders.findById(purchaseOrderId);
    if (!order) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }
    if (order.status !== 'Submitted') {
      throw new HttpError(409, 'INVALID_STATE', 'Only submitted orders can be decided');
    }
    if (this.approvals.hasDecision(purchaseOrderId)) {
      throw new HttpError(409, 'DECISION_EXISTS', 'Only one approval decision is allowed');
    }

    this.approvals.saveDecision({ purchaseOrderId, ...input });

    const nextStatus = input.outcome === 'Approved' ? 'Approved' : 'Cancelled';
    const updated = this.orders.updateStatus(purchaseOrderId, nextStatus, input.reason);
    if (!updated) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }

    this.history.add({
      purchaseOrderId,
      fromStatus: 'Submitted',
      toStatus: nextStatus,
      actorId: input.approverId,
      reason: input.reason
    });

    return updated;
  }
}

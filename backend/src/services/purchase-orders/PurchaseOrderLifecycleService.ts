import { HttpError } from '../../api/middleware/error-handler.js';
import type { Role } from '../../api/middleware/authorization.js';
import { PurchaseOrderRepository } from '../../repositories/purchase-orders/PurchaseOrderRepository.js';
import { PurchaseOrderStatusHistoryRepository } from '../../repositories/purchase-orders/PurchaseOrderStatusHistoryRepository.js';

export class PurchaseOrderLifecycleService {
  constructor(
    private readonly orders = new PurchaseOrderRepository(),
    private readonly history = new PurchaseOrderStatusHistoryRepository()
  ) {}

  fulfill(orderId: string, actorId: string) {
    const order = this.orders.findById(orderId);
    if (!order) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }
    if (order.status !== 'Approved') {
      throw new HttpError(409, 'INVALID_STATE', 'Only approved orders can be fulfilled');
    }
    const updated = this.orders.updateStatus(orderId, 'Fulfilled');
    if (!updated) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }
    this.history.add({
      purchaseOrderId: orderId,
      fromStatus: 'Approved',
      toStatus: 'Fulfilled',
      actorId
    });
    return updated;
  }

  cancel(orderId: string, actorId: string, role: Role, reason: string) {
    const order = this.orders.findById(orderId);
    if (!order) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }
    if (order.status === 'Fulfilled' || order.status === 'Cancelled') {
      throw new HttpError(409, 'INVALID_STATE', 'Cannot cancel terminal status order');
    }

    const allowed =
      (role === 'buyer' && order.buyerId === actorId && (order.status === 'Draft' || order.status === 'Submitted')) ||
      (role === 'approver' && order.status === 'Approved');

    if (!allowed) {
      throw new HttpError(403, 'FORBIDDEN', 'Actor not authorized to cancel this order');
    }

    const updated = this.orders.updateStatus(orderId, 'Cancelled', reason);
    if (!updated) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }

    this.history.add({
      purchaseOrderId: orderId,
      fromStatus: order.status,
      toStatus: 'Cancelled',
      actorId,
      reason
    });

    return updated;
  }
}

import { z } from 'zod';
import { HttpError } from '../../api/middleware/error-handler.js';
import { PurchaseOrderRepository } from '../../repositories/purchase-orders/PurchaseOrderRepository.js';
import { PurchaseOrderStatusHistoryRepository } from '../../repositories/purchase-orders/PurchaseOrderStatusHistoryRepository.js';
import { SupplierNotificationService } from '../notifications/SupplierNotificationService.js';

export const createPurchaseOrderSchema = z.object({
  branchId: z.string().min(1),
  buyerId: z.string().min(1),
  supplierId: z.string().min(1),
  lineItems: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().positive(),
        expectedUnitPrice: z.number().min(0)
      })
    )
    .min(1)
});

export class PurchaseOrderService {
  constructor(
    private readonly orders = new PurchaseOrderRepository(),
    private readonly history = new PurchaseOrderStatusHistoryRepository(),
    private readonly notifications = new SupplierNotificationService()
  ) {}

  createDraft(input: z.infer<typeof createPurchaseOrderSchema>) {
    return this.orders.createDraft(input);
  }

  list(search?: string) {
    return this.orders.list(search);
  }

  getById(id: string) {
    const order = this.orders.findById(id);
    if (!order) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }
    return order;
  }

  async submit(id: string, actorId: string) {
    const order = this.getById(id);
    if (order.status !== 'Draft') {
      throw new HttpError(409, 'INVALID_STATE', 'Only draft orders can be submitted');
    }

    const target = order.totalExpectedAmount > 10000 ? 'Submitted' : 'Approved';
    const updated = this.orders.updateStatus(id, target);
    if (!updated) {
      throw new HttpError(404, 'NOT_FOUND', 'Purchase order not found');
    }

    this.history.add({
      purchaseOrderId: id,
      fromStatus: 'Draft',
      toStatus: target,
      actorId
    });

    await this.notifications.notifySubmission(id, updated.supplierId);
    return updated;
  }

  assertMutable(orderId: string) {
    const order = this.getById(orderId);
    if (order.status !== 'Draft') {
      throw new HttpError(
        409,
        'IMMUTABLE_AFTER_SUBMISSION',
        'Order content cannot be changed after leaving Draft state'
      );
    }
  }
}

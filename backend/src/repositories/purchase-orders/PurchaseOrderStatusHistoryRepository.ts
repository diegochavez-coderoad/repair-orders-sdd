import { randomUUID } from 'node:crypto';
import { getDb } from '../../db/sqlite/client.js';
import type { PurchaseOrderStatus } from '../../types/purchase-order.js';

export class PurchaseOrderStatusHistoryRepository {
  private readonly db = getDb();

  add(input: {
    purchaseOrderId: string;
    fromStatus: PurchaseOrderStatus | null;
    toStatus: PurchaseOrderStatus;
    actorId: string;
    reason?: string;
  }) {
    this.db
      .prepare(
        `INSERT INTO purchase_order_status_history (
          id, purchase_order_id, from_status, to_status, actor_id, reason, changed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        randomUUID(),
        input.purchaseOrderId,
        input.fromStatus,
        input.toStatus,
        input.actorId,
        input.reason ?? null,
        new Date().toISOString()
      );
  }
}

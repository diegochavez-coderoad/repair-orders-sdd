import { randomUUID } from 'node:crypto';
import { getDb } from '../../db/sqlite/client.js';

export class SupplierNotificationRepository {
  private readonly db = getDb();

  enqueueSubmission(purchaseOrderId: string, supplierId: string) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO supplier_notifications (
          id, purchase_order_id, supplier_id, channel, delivery_state,
          attempt_count, created_at, updated_at
        ) VALUES (?, ?, ?, 'Email', 'Pending', 0, ?, ?)`
      )
      .run(randomUUID(), purchaseOrderId, supplierId, now, now);
  }

  markSent(purchaseOrderId: string) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE supplier_notifications
            SET delivery_state='Sent', attempt_count=attempt_count+1,
                last_attempt_at=?, updated_at=?
          WHERE purchase_order_id=?`
      )
      .run(now, now, purchaseOrderId);
  }

  markFailed(purchaseOrderId: string, reason: string) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE supplier_notifications
            SET delivery_state='Failed', attempt_count=attempt_count+1,
                last_attempt_at=?, failure_reason=?, updated_at=?
          WHERE purchase_order_id=?`
      )
      .run(now, reason, now, purchaseOrderId);
  }
}

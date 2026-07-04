import { randomUUID } from 'node:crypto';
import { getDb } from '../../db/sqlite/client.js';
import type {
  PurchaseOrder,
  PurchaseOrderLineItem,
  PurchaseOrderLineItemInput,
  PurchaseOrderStatus
} from '../../types/purchase-order.js';

function rowToOrder(db: any, id: string): PurchaseOrder | null {
  const order = db
    .prepare(
      `SELECT id, branch_id, buyer_id, supplier_id, status, currency,
              total_expected_amount, created_at, updated_at
         FROM purchase_orders WHERE id = ?`
    )
    .get(id) as any;

  if (!order) {
    return null;
  }

  const lineItems = db
    .prepare(
      `SELECT id, product_id, quantity, expected_unit_price, line_subtotal
         FROM purchase_order_line_items WHERE purchase_order_id = ?`
    )
    .all(id) as any[];

  return {
    id: order.id,
    branchId: order.branch_id,
    buyerId: order.buyer_id,
    supplierId: order.supplier_id,
    status: order.status,
    currency: order.currency,
    totalExpectedAmount: order.total_expected_amount,
    lineItems: lineItems.map((li) => ({
      id: li.id,
      productId: li.product_id,
      quantity: li.quantity,
      expectedUnitPrice: li.expected_unit_price,
      lineSubtotal: li.line_subtotal
    })),
    createdAt: order.created_at,
    updatedAt: order.updated_at
  };
}

export class PurchaseOrderRepository {
  private readonly db = getDb();

  list(search?: string): PurchaseOrder[] {
    const rawDb = this.db as any;
    const orders = (rawDb.tables?.purchase_orders ?? []) as any[];
    const term = search?.trim().toLowerCase();

    return orders
      .slice()
      .sort((left, right) => String(right.created_at).localeCompare(String(left.created_at)))
      .filter((row) => {
        if (!term) {
          return true;
        }

        return [row.id, row.branch_id, row.buyer_id, row.supplier_id, row.status]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      })
      .map((row) => rowToOrder(this.db, row.id)!)
      .filter(Boolean);
  }

  createDraft(input: {
    branchId: string;
    buyerId: string;
    supplierId: string;
    lineItems: PurchaseOrderLineItemInput[];
  }): PurchaseOrder {
    const now = new Date().toISOString();
    const id = randomUUID();
    const lineItems: PurchaseOrderLineItem[] = input.lineItems.map((li) => ({
      id: randomUUID(),
      productId: li.productId,
      quantity: li.quantity,
      expectedUnitPrice: li.expectedUnitPrice,
      lineSubtotal: li.quantity * li.expectedUnitPrice
    }));
    const total = lineItems.reduce((sum, li) => sum + li.lineSubtotal, 0);

    const insertOrder = this.db.prepare(
      `INSERT INTO purchase_orders (
         id, branch_id, buyer_id, supplier_id, status, currency,
         total_expected_amount, created_at, updated_at
       ) VALUES (?, ?, ?, ?, 'Draft', 'USD', ?, ?, ?)`
    );

    const insertLine = this.db.prepare(
      `INSERT INTO purchase_order_line_items (
         id, purchase_order_id, product_id, quantity,
         expected_unit_price, line_subtotal, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    this.db.exec('BEGIN');
    try {
      insertOrder.run(id, input.branchId, input.buyerId, input.supplierId, total, now, now);
      lineItems.forEach((li) => {
        insertLine.run(
          li.id,
          id,
          li.productId,
          li.quantity,
          li.expectedUnitPrice,
          li.lineSubtotal,
          now,
          now
        );
      });
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }

    return rowToOrder(this.db, id)!;
  }

  findById(id: string): PurchaseOrder | null {
    return rowToOrder(this.db, id);
  }

  updateStatus(id: string, status: PurchaseOrderStatus, reason?: string): PurchaseOrder | null {
    const now = new Date().toISOString();
    const current = this.findById(id);
    if (!current) {
      return null;
    }

    this.db
      .prepare(
        `UPDATE purchase_orders
            SET status = ?, updated_at = ?,
                approved_at = CASE WHEN ? = 'Approved' THEN ? ELSE approved_at END,
                submitted_at = CASE WHEN ? = 'Submitted' THEN ? ELSE submitted_at END,
                fulfilled_at = CASE WHEN ? = 'Fulfilled' THEN ? ELSE fulfilled_at END,
                cancelled_at = CASE WHEN ? = 'Cancelled' THEN ? ELSE cancelled_at END,
                cancellation_reason = CASE WHEN ? = 'Cancelled' THEN ? ELSE cancellation_reason END
          WHERE id = ?`
      )
      .run(
        status,
        now,
        status,
        now,
        status,
        now,
        status,
        now,
        status,
        now,
        status,
        reason ?? null,
        id
      );

    return this.findById(id);
  }
}

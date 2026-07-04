import fs from 'node:fs';
import path from 'node:path';

type Row = Record<string, unknown>;

class Statement {
  constructor(private readonly db: MemoryDatabase, private readonly sql: string) {}

  run(...params: unknown[]) {
    return this.db.run(this.sql, params);
  }

  get(...params: unknown[]) {
    return this.db.get(this.sql, params);
  }

  all(...params: unknown[]) {
    return this.db.all(this.sql, params);
  }
}

class MemoryDatabase {
  private tables = {
    purchase_orders: [] as Row[],
    purchase_order_line_items: [] as Row[],
    approval_decisions: [] as Row[],
    purchase_order_status_history: [] as Row[],
    supplier_notifications: [] as Row[]
  };
  private ordersById = new Map<string, Row>();
  private lineItemsByOrderId = new Map<string, Row[]>();

  exec(sql: string) {
    if (sql.includes('CREATE TABLE') || sql.includes('PRAGMA') || sql.includes('BEGIN') || sql.includes('COMMIT') || sql.includes('ROLLBACK')) {
      return;
    }
    return;
  }

  prepare(sql: string) {
    return new Statement(this, sql);
  }

  close() {
    return;
  }

  reset() {
    this.tables = {
      purchase_orders: [],
      purchase_order_line_items: [],
      approval_decisions: [],
      purchase_order_status_history: [],
      supplier_notifications: []
    };
    this.ordersById.clear();
    this.lineItemsByOrderId.clear();
  }

  private clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value));
  }

  run(sql: string, params: unknown[]) {
    const normalized = sql.replace(/\s+/g, ' ').trim().toLowerCase();

    if (normalized.startsWith('insert into purchase_orders')) {
      const [id, branchId, buyerId, supplierId, total, now] = params as [string, string, string, string, number, string, string];
      this.tables.purchase_orders.push({
        id,
        branch_id: branchId,
        buyer_id: buyerId,
        supplier_id: supplierId,
        status: 'Draft',
        currency: 'USD',
        total_expected_amount: total,
        submitted_at: null,
        approved_at: null,
        fulfilled_at: null,
        cancelled_at: null,
        cancellation_reason: null,
        created_at: now,
        updated_at: now
      });
      this.ordersById.set(id, this.tables.purchase_orders[this.tables.purchase_orders.length - 1]);
      return;
    }

    if (normalized.startsWith('insert into purchase_order_line_items')) {
      const [id, purchaseOrderId, productId, quantity, expectedUnitPrice, lineSubtotal, now] = params as [string, string, string, number, number, number, string, string];
      const duplicate = this.tables.purchase_order_line_items.find(
        (row) => row.purchase_order_id === purchaseOrderId && row.product_id === productId
      );
      if (duplicate) {
        throw new Error('Duplicate product line item');
      }
      this.tables.purchase_order_line_items.push({
        id,
        purchase_order_id: purchaseOrderId,
        product_id: productId,
        quantity,
        expected_unit_price: expectedUnitPrice,
        line_subtotal: lineSubtotal,
        created_at: now,
        updated_at: now
      });
      const existing = this.lineItemsByOrderId.get(purchaseOrderId) ?? [];
      existing.push(this.tables.purchase_order_line_items[this.tables.purchase_order_line_items.length - 1]);
      this.lineItemsByOrderId.set(purchaseOrderId, existing);
      return;
    }

    if (normalized.startsWith('update purchase_orders set status')) {
      const [status, now, s1, a1, s2, a2, s3, a3, s4, a4, s5, reason, id] = params as [string, string, string, string, string, string, string, string, string, string, string, string | null, string];
      const order = this.tables.purchase_orders.find((row) => row.id === id);
      if (!order) {
        return;
      }
      order.status = status;
      order.updated_at = now;
      if (s1 === 'Approved') order.approved_at = a1;
      if (s2 === 'Submitted') order.submitted_at = a2;
      if (s3 === 'Fulfilled') order.fulfilled_at = a3;
      if (s4 === 'Cancelled') order.cancelled_at = a4;
      if (s5 === 'Cancelled') order.cancellation_reason = reason;
      this.ordersById.set(id, order);
      return;
    }

    if (normalized.startsWith('insert into supplier_notifications')) {
      const [id, purchaseOrderId, supplierId, now, now2] = params as [string, string, string, string, string];
      this.tables.supplier_notifications.push({
        id,
        purchase_order_id: purchaseOrderId,
        supplier_id: supplierId,
        channel: 'Email',
        delivery_state: 'Pending',
        attempt_count: 0,
        last_attempt_at: null,
        failure_reason: null,
        created_at: now,
        updated_at: now2
      });
      return;
    }

    if (normalized.startsWith('update supplier_notifications set delivery_state')) {
      const [now, now2, purchaseOrderId] = params as [string, string, string];
      const row = this.tables.supplier_notifications.find((item) => item.purchase_order_id === purchaseOrderId);
      if (row) {
        row.delivery_state = 'Sent';
        row.attempt_count = Number(row.attempt_count) + 1;
        row.last_attempt_at = now;
        row.updated_at = now2;
      }
      return;
    }

    if (normalized.startsWith('update supplier_notifications set delivery_state') && normalized.includes('failed')) {
      return;
    }

    if (normalized.startsWith('insert into approval_decisions')) {
      const [id, purchaseOrderId, approverId, outcome, reason, decidedAt] = params as [string, string, string, string, string, string];
      if (this.tables.approval_decisions.some((row) => row.purchase_order_id === purchaseOrderId)) {
        throw new Error('Unique constraint failed');
      }
      this.tables.approval_decisions.push({
        id,
        purchase_order_id: purchaseOrderId,
        approver_id: approverId,
        outcome,
        reason,
        decided_at: decidedAt
      });
      return;
    }

    if (normalized.startsWith('insert into purchase_order_status_history')) {
      const [id, purchaseOrderId, fromStatus, toStatus, actorId, reason, changedAt] = params as [string, string, string | null, string, string, string | null, string];
      this.tables.purchase_order_status_history.push({
        id,
        purchase_order_id: purchaseOrderId,
        from_status: fromStatus,
        to_status: toStatus,
        actor_id: actorId,
        reason,
        changed_at: changedAt
      });
      return;
    }

    if (normalized.startsWith('begin') || normalized.startsWith('commit') || normalized.startsWith('rollback')) {
      return;
    }

    throw new Error(`Unsupported SQL in run(): ${sql}`);
  }

  get(sql: string, params: unknown[]) {
    const normalized = sql.replace(/\s+/g, ' ').trim().toLowerCase();

    if (normalized.startsWith('select id from approval_decisions')) {
      const [purchaseOrderId] = params as [string];
      return this.tables.approval_decisions.find((row) => row.purchase_order_id === purchaseOrderId) ?? undefined;
    }

    if (normalized.startsWith('select id, branch_id, buyer_id, supplier_id, status, currency, total_expected_amount, created_at, updated_at from purchase_orders where id = ?')) {
      const [id] = params as [string];
      const row = this.ordersById.get(id);
      return row ? this.clone(row) : undefined;
    }

    throw new Error(`Unsupported SQL in get(): ${sql}`);
  }

  all(sql: string, params: unknown[]) {
    const normalized = sql.replace(/\s+/g, ' ').trim().toLowerCase();

    if (normalized.startsWith('select id, product_id, quantity, expected_unit_price, line_subtotal from purchase_order_line_items where purchase_order_id = ?')) {
      const [purchaseOrderId] = params as [string];
      return (this.lineItemsByOrderId.get(purchaseOrderId) ?? []).map((row) => this.clone(row));
    }

    if (normalized.startsWith('select id, branch_id, buyer_id, supplier_id, status, currency, total_expected_amount, created_at, updated_at from purchase_orders')) {
      const search = String(params[0] ?? '').trim().toLowerCase();
      const rows = [...this.tables.purchase_orders]
        .filter((row) => {
          if (!search) {
            return true;
          }

          return [row.id, row.branch_id, row.buyer_id, row.supplier_id, row.status]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(search));
        })
        .sort((left, right) => String(right.created_at).localeCompare(String(left.created_at)));

      return rows.map((row) => this.clone(row));
    }

    throw new Error(`Unsupported SQL in all(): ${sql}`);
  }
}

const dbByPath = new Map<string, MemoryDatabase>();

export function getDb() {
  const dbPath = process.env.SQLITE_PATH ?? path.resolve(process.cwd(), 'data/app.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  if (!dbByPath.has(dbPath)) {
    dbByPath.set(dbPath, new MemoryDatabase());
  }
  return dbByPath.get(dbPath)!;
}

export function resetDb(dbPath?: string) {
  if (dbPath) {
    dbByPath.get(dbPath)?.reset();
    return;
  }
  dbByPath.forEach((db) => db.reset());
}

export function withTransaction<T>(fn: (db: ReturnType<typeof getDb>) => T): T {
  return fn(getDb());
}

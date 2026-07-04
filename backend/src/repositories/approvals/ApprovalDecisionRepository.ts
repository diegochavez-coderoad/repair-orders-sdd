import { randomUUID } from 'node:crypto';
import { getDb } from '../../db/sqlite/client.js';

export class ApprovalDecisionRepository {
  private readonly db = getDb();

  hasDecision(purchaseOrderId: string): boolean {
    const row = this.db
      .prepare('SELECT id FROM approval_decisions WHERE purchase_order_id = ?')
      .get(purchaseOrderId);
    return Boolean(row);
  }

  saveDecision(input: {
    purchaseOrderId: string;
    approverId: string;
    outcome: 'Approved' | 'Rejected';
    reason: string;
  }) {
    this.db
      .prepare(
        `INSERT INTO approval_decisions (
          id, purchase_order_id, approver_id, outcome, reason, decided_at
        ) VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        randomUUID(),
        input.purchaseOrderId,
        input.approverId,
        input.outcome,
        input.reason,
        new Date().toISOString()
      );
  }
}
